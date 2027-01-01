// priority: 3
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Cơ chế Cấp Độ (Level) cho Quái Thường theo khoảng cách từ điểm Spawn
// Càng đi xa khỏi spawn: quái càng mạnh (HP, sát thương), giáp càng trâu, rơi thêm 1 ít XP.
// Chạy 100% phía Server (server_scripts) -> bạn bè KHÔNG cần cập nhật client!
//
// Quy tắc mặc định (mỗi 100 block = +1 cấp; qua 5,000 block giảm mạnh tốc độ tăng chỉ số):
//   - Cấp 1 -> 50 (0 - 4,900 block): +10% HP | +6% Dame | +1.2 Giáp | +0.3 Tough | +4% XP mỗi cấp
//   - Cấp 51 -> 100 (5,000 - 9,900+ block, soft-cap): chỉ còn +2% HP | +1% Dame | +0.2 Giáp | +0.05 Tough | +1% XP mỗi cấp
//   - Overworld tính từ SharedSpawnPos; chiều khác tính từ (0,0), riêng Nether x2 khoảng cách.
//   - Cấp sàn theo số ngày Overworld (DayTime): tăng từ Lv.1 -> Lv.15 (mặc định 4 ngày = +1 cấp sàn, ngày 56 đạt Lv.15).
//   - Tỉ lệ quái vọt cấp (trong khu vực <= 1000 block từ spawn): 6% tinh anh (+5~+12 cấp) và 1.5% ác mộng (+20~+35 cấp), gắn dấu ★ / ☠.
//   - Loại trừ toàn bộ Boss, Macabre, Azazel, quái đã đặt tên (Apotheosis/nametag), pet/maid/dân làng.
//
// Lệnh OP (lưu vĩnh viễn): /moblv status | on | off | step <block> | max <lv> | minday <ngày/cấp> | hp <%> | dmg <%> | xp <%> | chance <%> | reset

var DD_ML_DATA_KEY = "doomsday_mob_level";
var DD_ML_CFG_VER = 8;

var DD_ML_HP_UUID_STR    = "e91f2a30-4455-4b77-8c01-00000000c001";
var DD_ML_ATK_UUID_STR   = "e91f2a30-4455-4b77-8c01-00000000c002";
var DD_ML_ARM_UUID_STR   = "e91f2a30-4455-4b77-8c01-00000000c003";
var DD_ML_TOUGH_UUID_STR = "e91f2a30-4455-4b77-8c01-00000000c004";

var DD_ML_DEFAULTS = {
    enabled: true,
    stepBlocks: 100,       // 100 block / 1 cấp -> ~4,900-5,000 block đạt Lv.50
    softCapLevel: 50,      // Mốc 5,000 block: sau Lv.50 sức mạnh tăng rất nhẹ
    maxLevel: 100,         // Trần hiển thị Lv.100 (~9,900+ block)
    daysPerMinLv: 4,       // 4 ngày Overworld = +1 cấp sàn (ngày 52 = Lv.14, ngày 56 đạt Lv.15; 0 = tắt)
    minLvCap: 15,          // Trần cấp sàn theo ngày = Lv.15
    hpPctPerLv: 0.10,      // +10% máu gốc / cấp (Lv.1 -> 50)
    dmgPctPerLv: 0.06,     // +6% dame gốc / cấp (Lv.1 -> 50)
    armorPerLv: 1.2,       // +1.2 giáp / cấp (Lv.1 -> 50)
    toughPerLv: 0.3,       // +0.3 toughness / cấp (Lv.1 -> 50)
    xpPctPerLv: 0.04,      // +4% XP / cấp (Lv.1 -> 50)
    // Tốc độ tăng nhẹ sau Lv.50 (vượt 5,000 block)
    softHpPctPerLv: 0.02,  // +2% máu gốc / cấp (Lv.51 -> 100)
    softDmgPctPerLv: 0.01, // +1% dame gốc / cấp (Lv.51 -> 100)
    softArmorPerLv: 0.2,   // +0.2 giáp / cấp (Lv.51 -> 100)
    softToughPerLv: 0.05,  // +0.05 toughness / cấp (Lv.51 -> 100)
    softXpPctPerLv: 0.01,  // +1% XP / cấp (Lv.51 -> 100)
    surgeChance: 0.075,    // 7.5% tổng tỉ lệ vọt cấp (6% tinh anh +5~+12, 1.5% ác mộng +20~+35)
    surgeMaxDist: 1000,    // Chỉ áp dụng tỉ lệ vọt cấp trong khu vực <= 1000 block
    nightmareShare: 0.20,  // 20% trong số vọt cấp là ác mộng (0.075 * 0.20 = 1.5%)
    netherDistMult: 2.0    // Khoảng cách Nether x2
};

var DD_ML_CFG = {
    enabled: DD_ML_DEFAULTS.enabled,
    stepBlocks: DD_ML_DEFAULTS.stepBlocks,
    maxLevel: DD_ML_DEFAULTS.maxLevel,
    daysPerMinLv: DD_ML_DEFAULTS.daysPerMinLv,
    hpPctPerLv: DD_ML_DEFAULTS.hpPctPerLv,
    dmgPctPerLv: DD_ML_DEFAULTS.dmgPctPerLv,
    armorPerLv: DD_ML_DEFAULTS.armorPerLv,
    toughPerLv: DD_ML_DEFAULTS.toughPerLv,
    xpPctPerLv: DD_ML_DEFAULTS.xpPctPerLv,
    surgeChance: DD_ML_DEFAULTS.surgeChance
};

var DD_ML_EXCLUDED = {
    // Vanilla & utility
    "minecraft:wither": true, "minecraft:ender_dragon": true,
    "minecraft:iron_golem": true, "minecraft:snow_golem": true,
    "minecraft:villager": true, "minecraft:wandering_trader": true,
    "minecraft:allay": true, "minecraft:armor_stand": true,
    "dummmmmmy:target_dummy": true,
    // Bosses
    "meetyourfight:bellringer": true, "meetyourfight:swampjaw": true,
    "meetyourfight:dame_fortuna": true, "meetyourfight:rosalyne": true,
    "dungeonnowloading:chaos_spawner": true, "dungeonnowloading:fairkeeper_boros": true,
    "dungeonnowloading:fairkeeper_ouros": true, "dungeonnowloading:fairkeeper_boros_part": true,
    "dungeonnowloading:fairkeeper_ouros_part": true,
    "irons_spellbooks:dead_king": true, "irons_spellbooks:fire_boss": true,
    "graveyard:lich": true,
    "illageandspillage:magispeller": true, "illageandspillage:spiritcaller": true,
    "illageandspillage:freakager": true, "illageandspillage:ragno": true,
    "minecells:concierge": true, "minecells:conjunctivius": true,
    "minecells:spawner_rune": true, "minecells:concierge_obelisk": true,
    "minecells:conjunctivius_obelisk": true, "minecells:elite_obelisk": true,
    "minecells:elevator": true,
    "terramity:gob": true, "terramity:super_sniffer": true, "terramity:trial_guardian": true,
    "terramity:tg_hand": true, "terramity:enchanter_merlin": true, "terramity:sorceress_circe": true,
    "terramity:gundalf": true, "terramity:virtue": true, "terramity:ultra_sniffer": true,
    "stalwart_dungeons:awful_ghast": true, "stalwart_dungeons:nether_keeper": true,
    "stalwart_dungeons:shelterer": true, "stalwart_dungeons:shelterer_without_armor": true,
    "stalwart_dungeons:nether_wart_cocoon": true,
    "aether:slider": true, "aether:valkyrie_queen": true, "aether:sun_spirit": true,
    "lost_aether_content:aerwhale_king": true, "ancient_aether:mutated_aechor_plant": true,
    "deep_aether:eots_controller": true, "deep_aether:eots_segment": true,
    "aether_dragon:aetherdragon": true,
    "dungeons_and_combat:sunleia": true, "dungeons_and_combat:kamath": true,
    "dungeons_and_combat:weakness": true, "dungeons_and_combat:weakness_despawn": true,
    "soulsweapons:forlorn": true, "soulsweapons:warmth_entity": true, "soulsweapons:soulmass": true,
    "soulsweapons:draugr_boss": true, "soulsweapons:returning_knight": true,
    "soulsweapons:accursed_lord_boss": true, "soulsweapons:moonknight": true,
    "soulsweapons:moonknight_phase_2": true, "soulsweapons:day_stalker": true, "soulsweapons:night_prowler": true,
    "soulsweapons:night_shade": true, "soulsweapons:chaos_monarch": true,
    "legendary_monsters:posessed_paladin": true, "legendary_monsters:cloud_golem": true, "legendary_monsters:the_obliterator": true,
    "netherman:azazel": true, "netherman:azazel_human": true,
    "netherman:believer_villager": true, "netherman:azazel_guide_book": true,
    // Boss mới bổ sung (có thanh máu Boss)
    "darkdoppelganger:dark_doppelganger": true,
    "endergetic:brood_eetle": true,
    "ec_ad:sculksaur": true,
    "illageandspillage:old_magispeller": true,
    "illageandspillage:old_freakager": true,
    "illageandspillage:old_ragno": true
};

// Quái thù địch không kế thừa Monster/Enemy hoặc không thuộc MobCategory.MONSTER (vd: Aether, Cult of Azazel, Iron's Spells, Friends & Foes)
var DD_ML_HOSTILE_WHITELIST = {
    "aether:aechor_plant": true,
    "aether:evil_whirlwind": true,
    "aether_dragon:aether_naga": true,
    "illageandspillage:spirit_hand": true,
    "illageandspillage:imp": true,
    "netherman:gilded_golem": true,
    "netherman:believer": true,
    "irons_spellbooks:cultist": true,
    "irons_spellbooks:cursed_armor_stand": true,
    "friendsandfoes:mauler": true
};

var ddMlClsTried = false;
var ddMlRegTried = false;
var ddMlEntityReg = null;
var ddMlBirTried = false;
var ddMlBirEntityType = null;
var ddMlAttrModCls = null;
var ddMlAttrOpCls = null;
var ddMlEnemyCls = null;
var ddMlMobCatCls = null;
var ddMlTamableCls = null;
var ddMlHpUuid = null;
var ddMlAtkUuid = null;
var ddMlArmUuid = null;
var ddMlToughUuid = null;
var ddMlErrOnce = {};

function ddMlLogOnce(tag, err) {
    if (ddMlErrOnce[tag]) return;
    ddMlErrOnce[tag] = true;
    try { console.error("[LUCGIOI-MOBLV] Error (" + tag + "): " + err); } catch (e) {}
}

function ddMlEnsureClasses() {
    if (ddMlClsTried) return (ddMlAttrModCls != null && ddMlAttrOpCls != null && ddMlHpUuid != null);
    ddMlClsTried = true;
    try {
        var UUID = Java.loadClass("java.util.UUID");
        ddMlAttrModCls = Java.loadClass("net.minecraft.world.entity.ai.attributes.AttributeModifier");
        ddMlAttrOpCls = Java.loadClass("net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation");
        try { ddMlEnemyCls = Java.loadClass("net.minecraft.world.entity.monster.Enemy"); } catch (e1) { ddMlEnemyCls = null; }
        try { ddMlMobCatCls = Java.loadClass("net.minecraft.world.entity.MobCategory"); } catch (e2) { ddMlMobCatCls = null; }
        try { ddMlTamableCls = Java.loadClass("net.minecraft.world.entity.TamableAnimal"); } catch (e3) { ddMlTamableCls = null; }
        ddMlHpUuid = UUID.fromString(DD_ML_HP_UUID_STR);
        ddMlAtkUuid = UUID.fromString(DD_ML_ATK_UUID_STR);
        ddMlArmUuid = UUID.fromString(DD_ML_ARM_UUID_STR);
        ddMlToughUuid = UUID.fromString(DD_ML_TOUGH_UUID_STR);
        console.info("[LUCGIOI-MOBLV] Loaded OK (step=" + DD_ML_CFG.stepBlocks + "m, maxLv=" + DD_ML_CFG.maxLevel + ").");
        return true;
    } catch (e) {
        ddMlLogOnce("cls_init", e);
        return false;
    }
}

function ddMlLoadConfig(srv) {
    if (!srv || !srv.persistentData) return;
    try {
        if (!srv.persistentData.contains(DD_ML_DATA_KEY)) return;
        var tag = srv.persistentData.getCompound(DD_ML_DATA_KEY);
        var ver = tag.contains("cfgVer") ? Number(tag.getInt("cfgVer")) : 0;
        if (ver < DD_ML_CFG_VER) { ddMlSaveConfig(srv); return; }
        if (tag.contains("enabled")) DD_ML_CFG.enabled = Boolean(tag.getBoolean("enabled"));
        if (tag.contains("stepBlocks")) {
            var st = Number(tag.getInt("stepBlocks"));
            if (!isNaN(st) && st >= 25 && st <= 5000) DD_ML_CFG.stepBlocks = st;
        }
        if (tag.contains("maxLevel")) {
            var ml = Number(tag.getInt("maxLevel"));
            if (!isNaN(ml) && ml >= 1 && ml <= 200) DD_ML_CFG.maxLevel = ml;
        }
        if (tag.contains("daysPerMinLv")) {
            var dmDays = Number(tag.getDouble("daysPerMinLv"));
            if (!isNaN(dmDays) && dmDays >= 0 && dmDays <= 100) DD_ML_CFG.daysPerMinLv = dmDays;
        }
        if (tag.contains("hpPctPerLv")) {
            var hp = Number(tag.getDouble("hpPctPerLv"));
            if (!isNaN(hp) && hp >= 0 && hp <= 2.0) DD_ML_CFG.hpPctPerLv = hp;
        }
        if (tag.contains("dmgPctPerLv")) {
            var dm = Number(tag.getDouble("dmgPctPerLv"));
            if (!isNaN(dm) && dm >= 0 && dm <= 2.0) DD_ML_CFG.dmgPctPerLv = dm;
        }
        if (tag.contains("xpPctPerLv")) {
            var xp = Number(tag.getDouble("xpPctPerLv"));
            if (!isNaN(xp) && xp >= 0 && xp <= 1.0) DD_ML_CFG.xpPctPerLv = xp;
        }
        if (tag.contains("surgeChance")) {
            var sc = Number(tag.getDouble("surgeChance"));
            if (!isNaN(sc) && sc >= 0 && sc <= 1.0) DD_ML_CFG.surgeChance = sc;
        }
    } catch (e) {}
}

function ddMlSaveConfig(srv) {
    if (!srv || !srv.persistentData) return;
    try {
        var tag = srv.persistentData.getCompound(DD_ML_DATA_KEY);
        tag.putInt("cfgVer", DD_ML_CFG_VER);
        tag.putBoolean("enabled", Boolean(DD_ML_CFG.enabled));
        tag.putInt("stepBlocks", Math.round(DD_ML_CFG.stepBlocks));
        tag.putInt("maxLevel", Math.round(DD_ML_CFG.maxLevel));
        tag.putDouble("daysPerMinLv", Number(DD_ML_CFG.daysPerMinLv));
        tag.putDouble("hpPctPerLv", Number(DD_ML_CFG.hpPctPerLv));
        tag.putDouble("dmgPctPerLv", Number(DD_ML_CFG.dmgPctPerLv));
        tag.putDouble("xpPctPerLv", Number(DD_ML_CFG.xpPctPerLv));
        tag.putDouble("surgeChance", Number(DD_ML_CFG.surgeChance));
        srv.persistentData.put(DD_ML_DATA_KEY, tag);
    } catch (e) {}
}

function ddMlNormalizeEntityId(raw) {
    var s = String(raw || "");
    if (!s) return "";
    if (s.indexOf(":") !== -1) return s;
    if (s.indexOf("entity.") === 0) {
        var rest = s.substring(7);
        var dot = rest.indexOf(".");
        if (dot > 0) return rest.substring(0, dot) + ":" + rest.substring(dot + 1);
    }
    return s;
}

function ddMlGetEntityReg() {
    if (ddMlRegTried) return ddMlEntityReg;
    ddMlRegTried = true;
    try {
        var regCls = (typeof Java.tryLoadClass === "function")
            ? Java.tryLoadClass("dev.latvian.mods.kubejs.registry.RegistryInfo")
            : Java.loadClass("dev.latvian.mods.kubejs.registry.RegistryInfo");
        if (regCls != null) ddMlEntityReg = regCls.ENTITY_TYPE;
    } catch (e) {
        ddMlEntityReg = null;
    }
    return ddMlEntityReg;
}

function ddMlGetBirEntityType() {
    if (ddMlBirTried) return ddMlBirEntityType;
    ddMlBirTried = true;
    try {
        var birCls = (typeof Java.tryLoadClass === "function")
            ? Java.tryLoadClass("net.minecraft.core.registries.BuiltInRegistries")
            : Java.loadClass("net.minecraft.core.registries.BuiltInRegistries");
        if (birCls != null) ddMlBirEntityType = birCls.f_256780_ || birCls.ENTITY_TYPE || null;
    } catch (e) {
        ddMlBirEntityType = null;
    }
    return ddMlBirEntityType;
}

function ddMlGetEntityId(ent) {
    if (!ent) return "";
    try {
        if (typeof ent.getType === "function") {
            var gt = ent.getType();
            if (gt != null) {
                var gts = String(gt);
                if (gts.indexOf(":") !== -1 && gts.indexOf(" ") === -1) return gts;
            }
        }
    } catch (e0) {}
    try {
        if (typeof ent.kjs$getType === "function") {
            var kt = String(ent.kjs$getType() || "");
            if (kt && kt.indexOf(":") !== -1 && kt.indexOf(" ") === -1) return kt;
        }
    } catch (e1) {}
    try {
        if (ent.type != null) {
            var ts = String(ent.type);
            if (ts.indexOf(":") !== -1 && ts.indexOf(" ") === -1) return ts;
        }
    } catch (e1b) {}
    try {
        var enc = (typeof ent.getEncodeId === "function") ? ent.getEncodeId()
            : ((typeof ent.m_20078_ === "function") ? ent.m_20078_() : null);
        if (enc != null) {
            var es = String(enc);
            if (es.indexOf(":") !== -1) return es;
        }
    } catch (e2) {}
    var et = null;
    try {
        if (typeof ent.getEntityType === "function") et = ent.getEntityType();
        else if (typeof ent.m_6095_ === "function") et = ent.m_6095_();
        else if (ent.entityType != null) et = ent.entityType;
    } catch (e3) {}
    if (et != null && typeof et !== "string") {
        var rawEt = String(et);
        var regInfo = ddMlGetEntityReg();
        if (regInfo != null) {
            try {
                var rl = regInfo.getId(et);
                if (rl != null) {
                    var rs = String(rl);
                    if (rs && rs.indexOf(":") !== -1 && (rs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return rs;
                }
            } catch (e4) {}
        }
        var bir = ddMlGetBirEntityType();
        if (bir != null) {
            try {
                var brl = (typeof bir.m_7981_ === "function") ? bir.m_7981_(et) : bir.getKey(et);
                if (brl != null) {
                    var bs = String(brl);
                    if (bs && bs.indexOf(":") !== -1 && (bs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return bs;
                }
            } catch (e5) {}
        }
        var ets = ddMlNormalizeEntityId(rawEt);
        if (ets && ets.indexOf(":") !== -1) return ets;
    }
    try {
        var norm = ddMlNormalizeEntityId(ent.type);
        if (norm && norm.indexOf(":") !== -1) return norm;
    } catch (e6) {}
    return "";
}

function ddMlIsHostile(ent, typeId) {
    try {
        if (ddMlTamableCls != null && ent instanceof ddMlTamableCls) {
            if ((typeof ent.isTame === "function" && ent.isTame()) || (typeof ent.m_21824_ === "function" && ent.m_21824_())) {
                return false;
            }
        }
    } catch (e0) {}
    if (typeId && DD_ML_HOSTILE_WHITELIST[typeId]) {
        if (typeId === "illageandspillage:imp") {
            try {
                if (typeof ent.isPlayerOwned === "function" && ent.isPlayerOwned()) return false;
            } catch (eImp) {}
        }
        return true;
    }
    try { if (typeof ent.isMonster === "function" && ent.isMonster()) return true; } catch (e1) {}
    try { if (ddMlEnemyCls != null && ent instanceof ddMlEnemyCls) return true; } catch (e2) {}
    try {
        if (ddMlMobCatCls != null) {
            var et = (typeof ent.getEntityType === "function") ? ent.getEntityType()
                : ((typeof ent.m_6095_ === "function") ? ent.m_6095_() : null);
            if (et != null && typeof et !== "string") {
                var cat = (typeof et.getCategory === "function") ? et.getCategory()
                    : ((typeof et.m_20674_ === "function") ? et.m_20674_() : null);
                if (cat === ddMlMobCatCls.MONSTER) return true;
            }
        }
    } catch (e3) {}
    return false;
}

function ddMlGetDimensionId(ent) {
    try {
        var lvl = ent.level;
        if (!lvl) return "";
        if (typeof lvl.dimension === "function") {
            var d = lvl.dimension();
            if (d && typeof d.location === "function") return String(d.location());
            if (d && typeof d.m_135782_ === "function") return String(d.m_135782_());
        }
        if (typeof lvl.m_46472_ === "function") {
            var d2 = lvl.m_46472_();
            if (d2 && typeof d2.m_135782_ === "function") return String(d2.m_135782_());
            if (d2 && typeof d2.location === "function") return String(d2.location());
        }
    } catch (e) {}
    return "minecraft:overworld";
}

function ddMlGetOverworldDay(srv) {
    if (!srv) return 0;
    try {
        var ow = (typeof srv.m_129783_ === "function") ? srv.m_129783_()
            : ((typeof srv.overworld === "function") ? srv.overworld() : null);
        if (!ow) return 0;
        var dt = (typeof ow.m_46468_ === "function") ? Number(ow.m_46468_())
            : ((typeof ow.getDayTime === "function") ? Number(ow.getDayTime()) : 0);
        if (isNaN(dt) || dt < 0) return 0;
        return Math.floor(dt / 24000);
    } catch (e) {}
    return 0;
}

function ddMlComputeMinLevelByDay(srv) {
    var dpl = Number(DD_ML_CFG.daysPerMinLv);
    if (isNaN(dpl) || dpl <= 0) return 1;
    var day = ddMlGetOverworldDay(srv);
    var minLv = 1 + Math.floor(day / dpl);
    if (minLv > DD_ML_DEFAULTS.minLvCap) minLv = DD_ML_DEFAULTS.minLvCap;
    if (minLv > DD_ML_CFG.maxLevel) minLv = DD_ML_CFG.maxLevel;
    return Math.max(1, minLv);
}

function ddMlComputeLevel(ent, srv) {
    var dimId = ddMlGetDimensionId(ent);
    var ox = 0;
    var oz = 0;
    if (dimId === "minecraft:overworld") {
        try {
            var lvl = ent.level;
            var sp = (typeof lvl.m_220360_ === "function") ? lvl.m_220360_()
                : ((typeof lvl.getSharedSpawnPos === "function") ? lvl.getSharedSpawnPos() : null);
            if (sp) {
                ox = Number((typeof sp.m_123341_ === "function") ? sp.m_123341_() : sp.getX());
                oz = Number((typeof sp.m_123343_ === "function") ? sp.m_123343_() : sp.getZ());
                if (isNaN(ox) || isNaN(oz)) { ox = 0; oz = 0; }
            }
        } catch (e) { ox = 0; oz = 0; }
    }
    var dx = Number(ent.getX()) - ox;
    var dz = Number(ent.getZ()) - oz;
    var dist = Math.sqrt(dx * dx + dz * dz);
    if (dimId === "minecraft:the_nether") {
        dist = dist * DD_ML_DEFAULTS.netherDistMult;
    }
    var step = Math.max(25, Number(DD_ML_CFG.stepBlocks));
    var distLv = 1 + Math.floor(dist / step);
    var dayMinLv = ddMlComputeMinLevelByDay(srv);
    var lv = Math.max(distLv, dayMinLv);
    if (lv < 1) lv = 1;
    if (lv > DD_ML_CFG.maxLevel) lv = DD_ML_CFG.maxLevel;

    // Chỉ áp tỉ lệ quái vọt cấp trong khu vực <= 1000 block: 6% tinh anh (+5..+12), 1.5% ác mộng (+20..+35) — kẹp tối đa softCap Lv.50
    var surge = 0; // 0 = thường, 1 = tinh anh, 2 = ác mộng
    var chance = Number(DD_ML_CFG.surgeChance);
    var surgeCap = Math.min(DD_ML_CFG.maxLevel, DD_ML_DEFAULTS.softCapLevel);
    if (dist <= DD_ML_DEFAULTS.surgeMaxDist && lv < surgeCap && chance > 0) {
        var r = Math.random();
        if (r < chance * DD_ML_DEFAULTS.nightmareShare) {
            lv = Math.min(surgeCap, lv + 20 + Math.floor(Math.random() * 16));
            surge = 2;
        } else if (r < chance) {
            lv = Math.min(surgeCap, lv + 5 + Math.floor(Math.random() * 8));
            surge = 1;
        }
    }
    return { lv: lv, surge: surge };
}

function ddMlComputeBonuses(lv) {
    var baseSteps = Math.max(0, Math.min(lv, DD_ML_DEFAULTS.softCapLevel) - 1);
    var overSteps = Math.max(0, lv - DD_ML_DEFAULTS.softCapLevel);
    return {
        hp: baseSteps * DD_ML_CFG.hpPctPerLv + overSteps * DD_ML_DEFAULTS.softHpPctPerLv,
        dmg: baseSteps * DD_ML_CFG.dmgPctPerLv + overSteps * DD_ML_DEFAULTS.softDmgPctPerLv,
        armor: Math.round((baseSteps * DD_ML_CFG.armorPerLv + overSteps * DD_ML_DEFAULTS.softArmorPerLv) * 10) / 10,
        tough: Math.round((baseSteps * DD_ML_CFG.toughPerLv + overSteps * DD_ML_DEFAULTS.softToughPerLv) * 100) / 100,
        xpMult: 1.0 + baseSteps * DD_ML_CFG.xpPctPerLv + overSteps * DD_ML_DEFAULTS.softXpPctPerLv
    };
}

function ddMlHasMod(attr, uuid) {
    try { if (typeof attr.getModifier === "function") return attr.getModifier(uuid) != null; } catch (e1) {}
    try { if (typeof attr.m_22111_ === "function") return attr.m_22111_(uuid) != null; } catch (e2) {}
    return false;
}

function ddMlAddPermMod(attr, uuid, name, amount, op) {
    if (!attr || amount <= 0 || ddMlHasMod(attr, uuid)) return false;
    var mod = new ddMlAttrModCls(uuid, name, Number(amount), op);
    try {
        if (typeof attr.addPermanentModifier === "function") { attr.addPermanentModifier(mod); return true; }
    } catch (e1) {}
    try {
        if (typeof attr.m_22125_ === "function") { attr.m_22125_(mod); return true; }
    } catch (e2) {}
    return false;
}

function ddMlSetLevelName(ent, lv, surge) {
    // Không ghi đè tên của Apotheosis Boss hoặc quái đã có nametag riêng
    try {
        if (typeof ent.hasCustomName === "function" && ent.hasCustomName()) return;
        if (typeof ent.m_8077_ === "function" && ent.m_8077_()) return;
    } catch (e0) {}
    try {
        var baseName = null;
        try {
            var et = (typeof ent.getEntityType === "function") ? ent.getEntityType()
                : ((typeof ent.m_6095_ === "function") ? ent.m_6095_() : null);
            if (et && typeof et.getDescription === "function") baseName = et.getDescription();
            else if (et && typeof et.m_20676_ === "function") baseName = et.m_20676_();
        } catch (en1) {}
        var star = (surge >= 2) ? "☠ " : ((surge === 1) ? "★ " : "");
        var prefix = (surge >= 2) ? Text.darkRed(star + "[Lv." + lv + "] ")
            : (surge === 1) ? Text.lightPurple(star + "[Lv." + lv + "] ")
            : (lv >= 35) ? Text.red("[Lv." + lv + "] ")
            : (lv >= 20) ? Text.gold("[Lv." + lv + "] ")
            : (lv >= 10) ? Text.yellow("[Lv." + lv + "] ")
            : Text.gray("[Lv." + lv + "] ");
        var fullName = null;
        if (baseName) {
            try {
                var ChatFmt = Java.loadClass("net.minecraft.ChatFormatting");
                var copy = (typeof baseName.copy === "function") ? baseName.copy()
                    : ((typeof baseName.m_6881_ === "function") ? baseName.m_6881_() : null);
                if (copy) {
                    if (typeof copy.withStyle === "function") fullName = prefix.append(copy.withStyle(ChatFmt.WHITE));
                    else if (typeof copy.m_130940_ === "function") fullName = prefix.append(copy.m_130940_(ChatFmt.WHITE));
                }
            } catch (ec1) {}
            if (!fullName) fullName = prefix.append(baseName);
        } else {
            fullName = prefix.append(Text.white(String(ent.name || "Quái")));
        }
        if (typeof ent.setCustomName === "function") ent.setCustomName(fullName);
        else if (typeof ent.m_6593_ === "function") ent.m_6593_(fullName);
        if (typeof ent.setCustomNameVisible === "function") ent.setCustomNameVisible(false);
        else if (typeof ent.m_20340_ === "function") ent.m_20340_(false);
    } catch (e) {
        ddMlLogOnce("set_name", e);
    }
}

ServerEvents.loaded(function (event) {
    ddMlLoadConfig(event.server);
    ddMlEnsureClasses();
    console.info("[LUCGIOI-MOBLV] Config: enabled=" + DD_ML_CFG.enabled
        + " | step=" + DD_ML_CFG.stepBlocks + "m | maxLv=" + DD_ML_CFG.maxLevel
        + " | +HP=" + Math.round(DD_ML_CFG.hpPctPerLv * 100) + "%/lv"
        + " | +DMG=" + Math.round(DD_ML_CFG.dmgPctPerLv * 100) + "%/lv"
        + " | +ARM=" + DD_ML_CFG.armorPerLv + "/lv"
        + " | +XP=" + Math.round(DD_ML_CFG.xpPctPerLv * 100) + "%/lv");
});

EntityEvents.spawned(function (event) {
    if (!DD_ML_CFG.enabled) return;
    try {
        var entity = event.entity;
        if (!entity || !entity.level || entity.level.isClientSide()) return;
        if (!entity.isLiving() || entity.isPlayer()) return;

        var typeId = ddMlGetEntityId(entity);
        if (!typeId || DD_ML_EXCLUDED[typeId]) return;
        if (typeId.indexOf("macabre:") === 0) return;
        if (typeId.indexOf("touhou_little_maid:") === 0 || typeId.indexOf("dummmmmmy:") === 0) return;
        if (typeId.indexOf("summon") !== -1) return;
        if ((typeId !== "dungeonnowloading:spawner_carrier" && typeId.indexOf("spawner") !== -1) || typeId.indexOf("_projectile") !== -1) return;
        if (entity.persistentData && entity.persistentData.getBoolean("dd_mob_lv_done")) return;
        if (!ddMlIsHostile(entity, typeId)) return;

        if (!ddMlEnsureClasses()) return;
        var server = event.server;
        if (!server) return;

        var roll = ddMlComputeLevel(entity, server);
        var lv = roll.lv;
        var surge = roll.surge;
        if (entity.persistentData) {
            entity.persistentData.putBoolean("dd_mob_lv_done", true);
            entity.persistentData.putInt("dd_mob_lv", lv);
            entity.persistentData.putInt("dd_mob_surge", surge);
        }

        // Chờ 3 tick để InControl / Majrusz / mob_hp_2x / mob_armor chạy xong trước
        server.scheduleInTicks(3, function () {
            try {
                if (!entity || !entity.isAlive()) return;
                if (lv <= 1) {
                    ddMlSetLevelName(entity, lv, surge);
                    return;
                }

                var b = ddMlComputeBonuses(lv);
                var hpAttr = entity.getAttribute("minecraft:generic.max_health");
                if (hpAttr && !ddMlHasMod(hpAttr, ddMlHpUuid)) {
                    var oldMax = Number(entity.getMaxHealth());
                    var oldHp = Number(entity.getHealth());
                    var ratio = (oldMax > 0 && !isNaN(oldHp)) ? Math.min(1.0, Math.max(0.0, oldHp / oldMax)) : 1.0;
                    if (ddMlAddPermMod(hpAttr, ddMlHpUuid, "ashfall_mob_lv_hp", b.hp, ddMlAttrOpCls.MULTIPLY_BASE)) {
                        var newMax = Number(entity.getMaxHealth());
                        if (newMax > 0 && !isNaN(newMax)) {
                            entity.setHealth(ratio >= 0.99 ? newMax : Math.max(1.0, newMax * ratio));
                        }
                    }
                }

                var atkAttr = entity.getAttribute("minecraft:generic.attack_damage");
                ddMlAddPermMod(atkAttr, ddMlAtkUuid, "ashfall_mob_lv_atk", b.dmg, ddMlAttrOpCls.MULTIPLY_BASE);

                var armAttr = entity.getAttribute("minecraft:generic.armor");
                ddMlAddPermMod(armAttr, ddMlArmUuid, "ashfall_mob_lv_arm", b.armor, ddMlAttrOpCls.ADDITION);

                var tghAttr = entity.getAttribute("minecraft:generic.armor_toughness");
                ddMlAddPermMod(tghAttr, ddMlToughUuid, "ashfall_mob_lv_tough", b.tough, ddMlAttrOpCls.ADDITION);

                ddMlSetLevelName(entity, lv, surge);
            } catch (ie) {
                ddMlLogOnce("apply_" + typeId, ie);
            }
        });
    } catch (e) {
        ddMlLogOnce("spawn", e);
    }
});

// Hook từ doomsday_keep_xp.js (dùng chung LivingExperienceDropEvent ở doomsday_boss_combat_hook.js)
global.doomsdayOnMobLevelXpDrop = function (event) {
    if (!DD_ML_CFG.enabled || !event || DD_ML_CFG.xpPctPerLv <= 0) return;
    try {
        var ent = (typeof event.getEntity === "function") ? event.getEntity() : event.entity;
        if (!ent || !ent.persistentData) return;
        var lv = Number(ent.persistentData.getInt("dd_mob_lv") || 0);
        if (lv <= 1) return;
        var origXp = Number((typeof event.getDroppedExperience === "function") ? event.getDroppedExperience() : event.droppedExperience);
        if (isNaN(origXp) || origXp <= 0) return;
        var mult = ddMlComputeBonuses(lv).xpMult;
        var newXp = Math.max(origXp + 1, Math.round(origXp * mult));
        if (typeof event.setDroppedExperience === "function") {
            event.setDroppedExperience(newXp);
        }
    } catch (e) {
        ddMlLogOnce("xp_drop", e);
    }
};

ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    var Arguments = event.arguments;

    function showStatus(ctx) {
        var bSoft = ddMlComputeBonuses(Math.min(DD_ML_CFG.maxLevel, DD_ML_DEFAULTS.softCapLevel));
        var bMax = ddMlComputeBonuses(DD_ML_CFG.maxLevel);
        var curDay = ddMlGetOverworldDay(ctx.source.server);
        var curMinLv = ddMlComputeMinLevelByDay(ctx.source.server);
        var msg = (DD_ML_CFG.enabled ? "ĐANG BẬT" : "ĐANG TẮT")
            + " | Mỗi " + DD_ML_CFG.stepBlocks + " block = +1 cấp | Soft-cap Lv." + DD_ML_DEFAULTS.softCapLevel + " | Max Lv." + DD_ML_CFG.maxLevel
            + " | Cấp sàn ngày " + curDay + ": Lv." + curMinLv + "/" + DD_ML_DEFAULTS.minLvCap
            + " (" + (DD_ML_CFG.daysPerMinLv > 0 ? (DD_ML_CFG.daysPerMinLv + " ngày/cấp") : "tắt") + ")"
            + " | Lv.1-50: +" + Math.round(DD_ML_CFG.hpPctPerLv * 100) + "% HP, +" + Math.round(DD_ML_CFG.dmgPctPerLv * 100) + "% Dame, +" + DD_ML_CFG.armorPerLv + " Giáp"
            + " | Sau Lv.50: +2% HP, +1% Dame, +0.2 Giáp/cấp"
            + " | Tỉ lệ vọt cấp (<= " + DD_ML_DEFAULTS.surgeMaxDist + " block): " + (Math.round(DD_ML_CFG.surgeChance * 1000) / 10) + "%"
            + " | Lv.50: +" + Math.round(bSoft.hp * 100) + "% HP, +" + bSoft.armor + " Giáp | Lv." + DD_ML_CFG.maxLevel + ": +" + Math.round(bMax.hp * 100) + "% HP, +" + bMax.armor + " Giáp, x" + bMax.xpMult.toFixed(2) + " XP";
        ctx.source.sendSuccess(Text.gold("⚡ Cấp Độ Quái: ").append(Text.white(msg)), false);
        return 1;
    }

    event.register(
        Commands.literal("moblv")
            .requires(function (src) { return src.hasPermission(2); })
            .executes(showStatus)
            .then(Commands.literal("status").executes(showStatus))
            .then(Commands.literal("on").executes(function (ctx) {
                DD_ML_CFG.enabled = true;
                ddMlSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.green("⚡ ĐÃ BẬT cơ chế cấp độ quái theo khoảng cách spawn."), false);
                return 1;
            }))
            .then(Commands.literal("off").executes(function (ctx) {
                DD_ML_CFG.enabled = false;
                ddMlSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.yellow("⚡ ĐÃ TẮT cơ chế cấp độ quái (chỉ áp cho quái spawn mới)."), false);
                return 1;
            }))
            .then(Commands.literal("reset").executes(function (ctx) {
                DD_ML_CFG.enabled = DD_ML_DEFAULTS.enabled;
                DD_ML_CFG.stepBlocks = DD_ML_DEFAULTS.stepBlocks;
                DD_ML_CFG.maxLevel = DD_ML_DEFAULTS.maxLevel;
                DD_ML_CFG.daysPerMinLv = DD_ML_DEFAULTS.daysPerMinLv;
                DD_ML_CFG.hpPctPerLv = DD_ML_DEFAULTS.hpPctPerLv;
                DD_ML_CFG.dmgPctPerLv = DD_ML_DEFAULTS.dmgPctPerLv;
                DD_ML_CFG.xpPctPerLv = DD_ML_DEFAULTS.xpPctPerLv;
                DD_ML_CFG.surgeChance = DD_ML_DEFAULTS.surgeChance;
                ddMlSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.green("⚡ Đã khôi phục mặc định: 100 block/cấp, Soft-cap Lv.50, Max Lv.100, sàn 1->15 (4 ngày/cấp), 7.5% vọt cấp."), false);
                return 1;
            }))
            .then(Commands.literal("minday").then(
                Commands.argument("days", Arguments.STRING.create(event)).executes(function (ctx) {
                    var val = parseFloat(String(Arguments.STRING.getResult(ctx, "days") || "").trim());
                    if (isNaN(val) || val < 0 || val > 100) {
                        ctx.source.sendFailure(Text.red("Nhập số ngày mỗi cấp sàn từ 0 (tắt) đến 100 (VD: /moblv minday 4)"));
                        return 0;
                    }
                    DD_ML_CFG.daysPerMinLv = val;
                    ddMlSaveConfig(ctx.source.server);
                    ctx.source.sendSuccess(Text.green(val > 0
                        ? ("⚡ Đã đặt cấp sàn theo ngày = " + val + " ngày/+1 cấp (trần Lv.15).")
                        : "⚡ Đã TẮT cấp sàn theo ngày."), false);
                    return 1;
                })
            ))
            .then(Commands.literal("chance").then(
                Commands.argument("pct", Arguments.STRING.create(event)).executes(function (ctx) {
                    var val = parseFloat(String(Arguments.STRING.getResult(ctx, "pct") || "").trim().replace("%", ""));
                    if (isNaN(val) || val < 0 || val > 100) {
                        ctx.source.sendFailure(Text.red("Nhập % tỉ lệ vọt cấp từ 0 đến 100 (VD: /moblv chance 7.5)"));
                        return 0;
                    }
                    DD_ML_CFG.surgeChance = val / 100.0;
                    ddMlSaveConfig(ctx.source.server);
                    ctx.source.sendSuccess(Text.green("⚡ Đã đặt tỉ lệ quái vọt cấp = " + val + "% (áp cho quái spawn mới)."), false);
                    return 1;
                })
            ))
            .then(Commands.literal("hp").then(
                Commands.argument("pct", Arguments.STRING.create(event)).executes(function (ctx) {
                    var val = parseFloat(String(Arguments.STRING.getResult(ctx, "pct") || "").trim().replace("%", ""));
                    if (isNaN(val) || val < 0 || val > 200) {
                        ctx.source.sendFailure(Text.red("Nhập % HP mỗi cấp từ 0 đến 200 (VD: /moblv hp 10)"));
                        return 0;
                    }
                    DD_ML_CFG.hpPctPerLv = val / 100.0;
                    ddMlSaveConfig(ctx.source.server);
                    ctx.source.sendSuccess(Text.green("⚡ Đã đặt tăng máu = +" + val + "% mỗi cấp (áp cho quái spawn mới)."), false);
                    return 1;
                })
            ))
            .then(Commands.literal("dmg").then(
                Commands.argument("pct", Arguments.STRING.create(event)).executes(function (ctx) {
                    var val = parseFloat(String(Arguments.STRING.getResult(ctx, "pct") || "").trim().replace("%", ""));
                    if (isNaN(val) || val < 0 || val > 200) {
                        ctx.source.sendFailure(Text.red("Nhập % Dame mỗi cấp từ 0 đến 200 (VD: /moblv dmg 6)"));
                        return 0;
                    }
                    DD_ML_CFG.dmgPctPerLv = val / 100.0;
                    ddMlSaveConfig(ctx.source.server);
                    ctx.source.sendSuccess(Text.green("⚡ Đã đặt tăng dame = +" + val + "% mỗi cấp (áp cho quái spawn mới)."), false);
                    return 1;
                })
            ))
            .then(Commands.literal("step").then(
                Commands.argument("blocks", Arguments.STRING.create(event)).executes(function (ctx) {
                    var val = parseInt(String(Arguments.STRING.getResult(ctx, "blocks") || "").trim(), 10);
                    if (isNaN(val) || val < 25 || val > 5000) {
                        ctx.source.sendFailure(Text.red("Nhập số block từ 25 đến 5000 (VD: /moblv step 100)"));
                        return 0;
                    }
                    DD_ML_CFG.stepBlocks = val;
                    ddMlSaveConfig(ctx.source.server);
                    ctx.source.sendSuccess(Text.green("⚡ Đã đặt bước tăng cấp = " + val + " block/cấp."), false);
                    return 1;
                })
            ))
            .then(Commands.literal("max").then(
                Commands.argument("lv", Arguments.STRING.create(event)).executes(function (ctx) {
                    var val = parseInt(String(Arguments.STRING.getResult(ctx, "lv") || "").trim(), 10);
                    if (isNaN(val) || val < 1 || val > 200) {
                        ctx.source.sendFailure(Text.red("Nhập cấp tối đa từ 1 đến 200 (VD: /moblv max 50)"));
                        return 0;
                    }
                    DD_ML_CFG.maxLevel = val;
                    ddMlSaveConfig(ctx.source.server);
                    ctx.source.sendSuccess(Text.green("⚡ Đã đặt cấp tối đa = Lv." + val + "."), false);
                    return 1;
                })
            ))
            .then(Commands.literal("xp").then(
                Commands.argument("pct", Arguments.STRING.create(event)).executes(function (ctx) {
                    var val = parseFloat(String(Arguments.STRING.getResult(ctx, "pct") || "").trim().replace("%", ""));
                    if (isNaN(val) || val < 0 || val > 100) {
                        ctx.source.sendFailure(Text.red("Nhập % XP mỗi cấp từ 0 đến 100 (VD: /moblv xp 4)"));
                        return 0;
                    }
                    DD_ML_CFG.xpPctPerLv = val / 100.0;
                    ddMlSaveConfig(ctx.source.server);
                    ctx.source.sendSuccess(Text.green("⚡ Đã đặt thưởng XP thêm = +" + val + "% mỗi cấp."), false);
                    return 1;
                })
            ))
    );
});
