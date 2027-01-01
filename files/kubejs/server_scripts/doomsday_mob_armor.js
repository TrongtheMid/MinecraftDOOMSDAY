// priority: 4
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Tăng giáp cho Quái thường trong Dungeon & bổ sung giáp cho các Boss đang có 0 / rất ít giáp
// Chạy 100% phía Server (server_scripts) -> bạn bè KHÔNG cần cập nhật client!
//
// 1. Bổ sung giáp + Armor Toughness (ADDITION vĩnh viễn) cho 24 boss đang có 0 giáp hoặc < 5 giáp gốc
//    (vì incontrol armormultiply nhân 0 * 2 = 0 nên trước đó các boss này vẫn hoàn toàn không có giáp!).
//    Mốc giáp mới: 40-80 Armor theo từng chặng để vẫn cứng cáp trước sát thương cao (theo công thức ApothicAttributes).
//    Giữ nguyên stalwart_dungeons:shelterer_without_armor = 0 (dạng đã vỡ giáp theo thiết kế mod).
// 2. Cộng giáp cao (+40 Armor, +10 Toughness) cho quái thù địch thường:
//    - Spawn trong vùng piece 3D của cấu trúc hầm ngục (dungeon, catacomb, labyrinth, crypt, stronghold,
//      fortress, citadel, temple, ruin, graveyard, tower, castle, mineshaft, ancient_city, monument, bastion...)
//    - HOẶC thuộc mod thuần hầm ngục/chiến đấu (minecells, dungeonnowloading, dungeons_and_combat,
//      stalwart_dungeons, bygonenether, graveyard, legendary_monsters - trừ boss).
//    Loại trừ toàn bộ Boss, Macabre, Cult of Azazel (đã buff riêng), pet/maid/villager, thực thể vô tri.
//
// Lệnh OP (lưu vĩnh viễn): /mobarmor status | on | off | dungeon <giáp> [tough] | reset

var DD_MA_DATA_KEY = "doomsday_mob_armor";
var DD_MA_CFG_VER = 2;

var DD_MA_BOSS_ARMOR_UUID_STR = "c7a1f3e0-1122-4a88-9d01-00000000a001";
var DD_MA_BOSS_TOUGH_UUID_STR = "c7a1f3e0-1122-4a88-9d01-00000000a002";
var DD_MA_DUNG_ARMOR_UUID_STR = "c7a1f3e0-1122-4a88-9d01-00000000b001";
var DD_MA_DUNG_TOUGH_UUID_STR = "c7a1f3e0-1122-4a88-9d01-00000000b002";

var DD_MA_CFG = {
    enabled: true,
    dungeonArmor: 40.0,
    dungeonToughness: 10.0
};

// Boss đang có 0 giáp gốc (hoặc rất thấp <= 4) trong JAR/config — nâng lên dải 40-80 Armor
var DD_MA_BOSS_ARMOR_TABLE = {
    // Chặng 1 (40-55)
    "meetyourfight:bellringer":            { armor: 40.0, tough: 10.0 },
    "meetyourfight:swampjaw":              { armor: 45.0, tough: 10.0 },
    "dungeonnowloading:chaos_spawner":     { armor: 50.0, tough: 12.0 },
    "dungeonnowloading:fairkeeper_boros":  { armor: 55.0, tough: 14.0 },
    "dungeonnowloading:fairkeeper_ouros":  { armor: 55.0, tough: 14.0 },
    // Chặng 2 (50-55)
    "minecells:concierge":                 { armor: 50.0, tough: 12.0 },
    "minecells:conjunctivius":             { armor: 55.0, tough: 14.0 },
    "terramity:gob":                       { armor: 46.0, tough: 12.0 }, // 4 gốc -> 50
    "terramity:super_sniffer":             { armor: 51.0, tough: 14.0 }, // 4 gốc -> 55
    // Chặng 3-4 & Phụ (45-80)
    "minecraft:ender_dragon":              { armor: 60.0, tough: 16.0 }, // 0 gốc -> 60
    "stalwart_dungeons:awful_ghast":       { armor: 55.0, tough: 14.0 }, // 0 gốc -> 55
    "stalwart_dungeons:shelterer":         { armor: 75.0, tough: 20.0 }, // 0 gốc -> 75 (giữ without_armor = 0)
    "aether:slider":                       { armor: 60.0, tough: 16.0 },
    "aether:valkyrie_queen":               { armor: 60.0, tough: 16.0 },
    "aether:sun_spirit":                   { armor: 60.0, tough: 16.0 },
    "lost_aether_content:aerwhale_king":   { armor: 55.0, tough: 14.0 },
    "ancient_aether:mutated_aechor_plant": { armor: 45.0, tough: 10.0 },
    "deep_aether:eots_controller":         { armor: 55.0, tough: 14.0 },
    "aether_dragon:aetherdragon":          { armor: 80.0, tough: 20.0 }, // 0 gốc -> 80
    // Chặng 5 (65-70)
    "terramity:virtue":                    { armor: 65.0, tough: 16.0 }, // 0 gốc -> 65
    "soulsweapons:night_shade":            { armor: 63.0, tough: 16.0 }, // 2 gốc -> 65
    "soulsweapons:chaos_monarch":          { armor: 66.0, tough: 18.0 }, // 4 gốc -> 70
    // Archie's Dinosaurs
    "ec_ad:sculksaur":                     { armor: 45.0, tough: 10.0 }  // 10 gốc -> 55, tough 20
};

// Mod thuần hầm ngục/chiến đấu -> mob thường luôn nhận giáp dungeon (tránh lọt ngoài rìa cổng hoặc spawner)
var DD_MA_DUNGEON_MOD_PREFIXES = [
    "minecells:",
    "dungeonnowloading:",
    "dungeons_and_combat:",
    "stalwart_dungeons:",
    "bygonenether:",
    "graveyard:",
    "legendary_monsters:"
];

// Từ khóa cấu trúc hầm ngục (so khớp theo Registry ID của Structure tại đúng 3D piece box)
var DD_MA_DUNGEON_STRUCT_KEYWORDS = [
    "dungeon", "catacomb", "labyrinth", "crypt", "prison", "promenade", "ramparts",
    "sewers", "stronghold", "fortress", "citadel", "temple", "ruin", "graveyard",
    "tower", "castle", "mineshaft", "ancient_city", "monument", "sanctum", "barrow",
    "tomb", "bastion", "mansion", "trial", "arena", "keep", "vault", "chthonic",
    "decaying_kingdom", "cathedral", "evoker_fort", "ice_spider_den", "blazing_fortress",
    "corrupt_altar", "deep_spawner_room", "champions_graves", "witch_hut", "outpost",
    "ancient_battleground", "blighted", "shrine", "underground", "cave", "palace"
];

// Thực thể loại trừ khỏi giáp quái thường
var DD_MA_EXCLUDED_REGULAR = {
    "minecraft:wither": true,
    "minecraft:ender_dragon": true,
    "minecraft:iron_golem": true,
    "minecraft:snow_golem": true,
    "minecraft:villager": true,
    "minecraft:wandering_trader": true,
    "minecraft:allay": true,
    "minecraft:armor_stand": true,
    "dummmmmmy:target_dummy": true,
    "stalwart_dungeons:shelterer_without_armor": true,
    "stalwart_dungeons:nether_wart_cocoon": true,
    "dungeons_and_combat:weakness": true,
    "dungeons_and_combat:weakness_despawn": true,
    "minecells:spawner_rune": true,
    "minecells:concierge_obelisk": true,
    "minecells:conjunctivius_obelisk": true,
    "minecells:elite_obelisk": true,
    "minecells:elevator": true,
    "soulsweapons:forlorn": true,
    "soulsweapons:warmth_entity": true,
    "soulsweapons:soulmass": true
};

// Danh sách toàn bộ Boss (không nhận rule giáp quái thường)
var DD_MA_ALL_BOSSES = {
    "minecraft:wither": true, "minecraft:ender_dragon": true,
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
    "terramity:gob": true, "terramity:super_sniffer": true, "terramity:trial_guardian": true,
    "terramity:tg_hand": true, "terramity:enchanter_merlin": true, "terramity:sorceress_circe": true,
    "terramity:gundalf": true, "terramity:virtue": true, "terramity:ultra_sniffer": true,
    "stalwart_dungeons:awful_ghast": true, "stalwart_dungeons:nether_keeper": true,
    "stalwart_dungeons:shelterer": true, "stalwart_dungeons:shelterer_without_armor": true,
    "aether:slider": true, "aether:valkyrie_queen": true, "aether:sun_spirit": true,
    "lost_aether_content:aerwhale_king": true, "ancient_aether:mutated_aechor_plant": true,
    "deep_aether:eots_controller": true, "deep_aether:eots_segment": true,
    "aether_dragon:aetherdragon": true,
    "dungeons_and_combat:sunleia": true, "dungeons_and_combat:kamath": true,
    "soulsweapons:draugr_boss": true, "soulsweapons:returning_knight": true,
    "soulsweapons:accursed_lord_boss": true, "soulsweapons:moonknight": true,
    "soulsweapons:moonknight_phase_2": true, "soulsweapons:day_stalker": true, "soulsweapons:night_prowler": true,
    "soulsweapons:night_shade": true, "soulsweapons:chaos_monarch": true,
    "legendary_monsters:posessed_paladin": true, "legendary_monsters:cloud_golem": true, "legendary_monsters:the_obliterator": true,
    "netherman:azazel": true, "netherman:azazel_human": true,
    // Boss mới bổ sung (có thanh máu Boss)
    "darkdoppelganger:dark_doppelganger": true,
    "endergetic:brood_eetle": true,
    "ec_ad:sculksaur": true,
    "illageandspillage:old_magispeller": true,
    "illageandspillage:old_freakager": true,
    "illageandspillage:old_ragno": true
};

var ddMaClsTried = false;
var ddMaAttrModCls = null;
var ddMaAttrOpCls = null;
var ddMaEnemyCls = null;
var ddMaMobCatCls = null;
var ddMaTamableCls = null;
var ddMaBlockPosCls = null;
var ddMaStructRegKey = null;
var ddMaBossArmorUuid = null;
var ddMaBossToughUuid = null;
var ddMaDungArmorUuid = null;
var ddMaDungToughUuid = null;
var ddMaErrOnce = {};

function ddMaLogOnce(tag, err) {
    if (ddMaErrOnce[tag]) return;
    ddMaErrOnce[tag] = true;
    try { console.error("[LUCGIOI-MOBARMOR] Error (" + tag + "): " + err); } catch (e) {}
}

function ddMaEnsureClasses() {
    if (ddMaClsTried) return (ddMaAttrModCls != null && ddMaAttrOpCls != null && ddMaBossArmorUuid != null);
    ddMaClsTried = true;
    try {
        var UUID = Java.loadClass("java.util.UUID");
        ddMaAttrModCls = Java.loadClass("net.minecraft.world.entity.ai.attributes.AttributeModifier");
        ddMaAttrOpCls = Java.loadClass("net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation");
        try { ddMaEnemyCls = Java.loadClass("net.minecraft.world.entity.monster.Enemy"); } catch (e1) { ddMaEnemyCls = null; }
        try { ddMaMobCatCls = Java.loadClass("net.minecraft.world.entity.MobCategory"); } catch (e2) { ddMaMobCatCls = null; }
        try { ddMaTamableCls = Java.loadClass("net.minecraft.world.entity.TamableAnimal"); } catch (e3) { ddMaTamableCls = null; }
        try { ddMaBlockPosCls = Java.loadClass("net.minecraft.core.BlockPos"); } catch (e4) { ddMaBlockPosCls = null; }
        try {
            var Registries = Java.loadClass("net.minecraft.core.registries.Registries");
            ddMaStructRegKey = Registries.f_256944_ || Registries.STRUCTURE || null;
        } catch (e5) { ddMaStructRegKey = null; }
        ddMaBossArmorUuid = UUID.fromString(DD_MA_BOSS_ARMOR_UUID_STR);
        ddMaBossToughUuid = UUID.fromString(DD_MA_BOSS_TOUGH_UUID_STR);
        ddMaDungArmorUuid = UUID.fromString(DD_MA_DUNG_ARMOR_UUID_STR);
        ddMaDungToughUuid = UUID.fromString(DD_MA_DUNG_TOUGH_UUID_STR);
        console.info("[LUCGIOI-MOBARMOR] Loaded OK (24 low/0-armor bosses + dungeon mob armor +" + DD_MA_CFG.dungeonArmor + "/+" + DD_MA_CFG.dungeonToughness + ").");
        return true;
    } catch (e) {
        ddMaLogOnce("cls_init", e);
        return false;
    }
}

function ddMaLoadConfig(srv) {
    if (!srv || !srv.persistentData) return;
    try {
        if (!srv.persistentData.contains(DD_MA_DATA_KEY)) return;
        var tag = srv.persistentData.getCompound(DD_MA_DATA_KEY);
        var ver = tag.contains("cfgVer") ? Number(tag.getInt("cfgVer")) : 0;
        if (ver >= DD_MA_CFG_VER) {
            if (tag.contains("enabled")) DD_MA_CFG.enabled = Boolean(tag.getBoolean("enabled"));
            if (tag.contains("dungeonArmor")) {
                var a = Number(tag.getDouble("dungeonArmor"));
                if (!isNaN(a) && a >= 0 && a <= 200) DD_MA_CFG.dungeonArmor = a;
            }
            if (tag.contains("dungeonToughness")) {
                var t = Number(tag.getDouble("dungeonToughness"));
                if (!isNaN(t) && t >= 0 && t <= 100) DD_MA_CFG.dungeonToughness = t;
            }
        } else {
            ddMaSaveConfig(srv);
        }
    } catch (e) {}
}

function ddMaSaveConfig(srv) {
    if (!srv || !srv.persistentData) return;
    try {
        var tag = srv.persistentData.getCompound(DD_MA_DATA_KEY);
        tag.putInt("cfgVer", DD_MA_CFG_VER);
        tag.putBoolean("enabled", Boolean(DD_MA_CFG.enabled));
        tag.putDouble("dungeonArmor", Number(DD_MA_CFG.dungeonArmor));
        tag.putDouble("dungeonToughness", Number(DD_MA_CFG.dungeonToughness));
        srv.persistentData.put(DD_MA_DATA_KEY, tag);
    } catch (e) {}
}

function ddMaGetEntityId(ent) {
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
        var enc = (typeof ent.getEncodeId === "function") ? ent.getEncodeId()
            : ((typeof ent.m_20078_ === "function") ? ent.m_20078_() : null);
        if (enc != null) {
            var es = String(enc);
            if (es.indexOf(":") !== -1) return es;
        }
    } catch (e2) {}
    return "";
}

function ddMaIsHostile(ent) {
    try {
        if (ddMaTamableCls != null && ent instanceof ddMaTamableCls) {
            if ((typeof ent.isTame === "function" && ent.isTame()) || (typeof ent.m_21824_ === "function" && ent.m_21824_())) {
                return false;
            }
        }
    } catch (e0) {}
    try { if (typeof ent.isMonster === "function" && ent.isMonster()) return true; } catch (e1) {}
    try { if (ddMaEnemyCls != null && ent instanceof ddMaEnemyCls) return true; } catch (e2) {}
    try {
        if (ddMaMobCatCls != null) {
            var et = (typeof ent.getEntityType === "function") ? ent.getEntityType()
                : ((typeof ent.m_6095_ === "function") ? ent.m_6095_() : null);
            if (et != null && typeof et !== "string") {
                var cat = (typeof et.getCategory === "function") ? et.getCategory()
                    : ((typeof et.m_20674_ === "function") ? et.m_20674_() : null);
                if (cat === ddMaMobCatCls.MONSTER) return true;
            }
        }
    } catch (e3) {}
    return false;
}

function ddMaIsDungeonMod(typeId) {
    for (var i = 0; i < DD_MA_DUNGEON_MOD_PREFIXES.length; i++) {
        if (typeId.indexOf(DD_MA_DUNGEON_MOD_PREFIXES[i]) === 0) return true;
    }
    return false;
}

function ddMaMatchesDungeonStructId(structIdStr) {
    var s = String(structIdStr || "").toLowerCase();
    if (!s) return false;
    if (s.indexOf("village") !== -1) return false;
    for (var i = 0; i < DD_MA_DUNGEON_STRUCT_KEYWORDS.length; i++) {
        if (s.indexOf(DD_MA_DUNGEON_STRUCT_KEYWORDS[i]) !== -1) return true;
    }
    return false;
}

function ddMaIsInsideDungeonStructure(ent) {
    if (!ent || !ddMaBlockPosCls || !ddMaStructRegKey) return false;
    try {
        var lvl = ent.level;
        if (!lvl) return false;
        var sm = (typeof lvl.m_215010_ === "function") ? lvl.m_215010_()
            : ((typeof lvl.structureManager === "function") ? lvl.structureManager() : null);
        if (!sm) return false;
        var bx = Math.floor(Number(ent.getX()));
        var by = Math.floor(Number(ent.getY()));
        var bz = Math.floor(Number(ent.getZ()));
        var pos = new ddMaBlockPosCls(bx, by, bz);

        var structMap = (typeof sm.m_220522_ === "function") ? sm.m_220522_(pos)
            : ((typeof sm.getAllStructuresAt === "function") ? sm.getAllStructuresAt(pos) : null);
        if (!structMap || structMap.isEmpty()) return false;

        var regAccess = (typeof sm.m_220521_ === "function") ? sm.m_220521_()
            : ((typeof sm.registryAccess === "function") ? sm.registryAccess() : null);
        if (!regAccess) return false;
        var structReg = (typeof regAccess.m_175515_ === "function") ? regAccess.m_175515_(ddMaStructRegKey)
            : ((typeof regAccess.registryOrThrow === "function") ? regAccess.registryOrThrow(ddMaStructRegKey) : null);
        if (!structReg) return false;

        var it = structMap.keySet().iterator();
        while (it.hasNext()) {
            var st = it.next();
            if (!st) continue;
            var key = (typeof structReg.m_7981_ === "function") ? structReg.m_7981_(st)
                : ((typeof structReg.getKey === "function") ? structReg.getKey(st) : null);
            if (!key || !ddMaMatchesDungeonStructId(key)) continue;

            // Kiểm tra chính xác 3D piece box (tránh buff nhầm zombie mặt đất đứng trên mái Mineshaft)
            var checkedPiece = false;
            try {
                if (typeof sm.m_220524_ === "function") {
                    var start = sm.m_220524_(pos, st);
                    checkedPiece = true;
                    if (start && typeof start.m_73603_ === "function" && start.m_73603_()) {
                        return true;
                    }
                } else if (typeof sm.getStructureWithPieceAt === "function") {
                    var start2 = sm.getStructureWithPieceAt(pos, st);
                    checkedPiece = true;
                    if (start2 && typeof start2.isValid === "function" && start2.isValid()) {
                        return true;
                    }
                }
            } catch (pe) {
                checkedPiece = false;
            }
            if (!checkedPiece) {
                // Fallback an toàn: với mineshaft/stronghold/ancient_city chỉ tính dưới lòng đất
                var ks = String(key).toLowerCase();
                if ((ks.indexOf("mineshaft") !== -1 || ks.indexOf("stronghold") !== -1 || ks.indexOf("ancient_city") !== -1) && by > 50) {
                    continue;
                }
                return true;
            }
        }
    } catch (e) {
        ddMaLogOnce("struct_check", e);
    }
    return false;
}

function ddMaHasMod(attr, uuid) {
    try { if (typeof attr.getModifier === "function") return attr.getModifier(uuid) != null; } catch (e1) {}
    try { if (typeof attr.m_22111_ === "function") return attr.m_22111_(uuid) != null; } catch (e2) {}
    return false;
}

function ddMaAddPermMod(attr, uuid, name, amount) {
    if (!attr || amount <= 0 || ddMaHasMod(attr, uuid)) return false;
    var mod = new ddMaAttrModCls(uuid, name, Number(amount), ddMaAttrOpCls.ADDITION);
    try {
        if (typeof attr.addPermanentModifier === "function") { attr.addPermanentModifier(mod); return true; }
    } catch (e1) {}
    try {
        if (typeof attr.m_22125_ === "function") { attr.m_22125_(mod); return true; }
    } catch (e2) {}
    return false;
}

ServerEvents.loaded(function (event) {
    ddMaLoadConfig(event.server);
    ddMaEnsureClasses();
    console.info("[LUCGIOI-MOBARMOR] Config: enabled=" + DD_MA_CFG.enabled
        + " | dungeonArmor=+" + DD_MA_CFG.dungeonArmor
        + " | dungeonToughness=+" + DD_MA_CFG.dungeonToughness);
});

EntityEvents.spawned(function (event) {
    if (!DD_MA_CFG.enabled) return;
    try {
        var entity = event.entity;
        if (!entity || !entity.level || entity.level.isClientSide()) return;
        if (!entity.isLiving() || entity.isPlayer()) return;

        var typeId = ddMaGetEntityId(entity);
        if (!typeId) return;
        if (entity.persistentData && entity.persistentData.getBoolean("dd_mob_armor_done")) return;

        var bossSpec = DD_MA_BOSS_ARMOR_TABLE[typeId];
        var isRegularCandidate = false;
        if (!bossSpec) {
            if (DD_MA_ALL_BOSSES[typeId] || DD_MA_EXCLUDED_REGULAR[typeId]) return;
            if (typeId.indexOf("macabre:") === 0 || typeId.indexOf("netherman:") === 0) return;
            if (typeId.indexOf("touhou_little_maid:") === 0 || typeId.indexOf("dummmmmmy:") === 0) return;
            if (typeId.indexOf("summon") !== -1) return;
            if ((typeId !== "dungeonnowloading:spawner_carrier" && typeId.indexOf("spawner") !== -1) || typeId.indexOf("_projectile") !== -1) return;
            if (!ddMaIsHostile(entity)) return;
            isRegularCandidate = true;
        }

        if (!ddMaEnsureClasses()) return;
        var server = event.server;
        if (!server) return;

        if (entity.persistentData) {
            entity.persistentData.putBoolean("dd_mob_armor_done", true);
        }

        server.scheduleInTicks(2, function () {
            try {
                if (!entity || !entity.isAlive()) return;
                if (bossSpec) {
                    var bArmorAttr = entity.getAttribute("minecraft:generic.armor");
                    var bToughAttr = entity.getAttribute("minecraft:generic.armor_toughness");
                    ddMaAddPermMod(bArmorAttr, ddMaBossArmorUuid, "ashfall_boss_armor_fix", bossSpec.armor);
                    ddMaAddPermMod(bToughAttr, ddMaBossToughUuid, "ashfall_boss_tough_fix", bossSpec.tough);
                    return;
                }
                if (!isRegularCandidate) return;
                if (DD_MA_CFG.dungeonArmor <= 0 && DD_MA_CFG.dungeonToughness <= 0) return;

                var isDungeonMob = ddMaIsDungeonMod(typeId) || ddMaIsInsideDungeonStructure(entity);
                if (!isDungeonMob) return;

                var dArmorAttr = entity.getAttribute("minecraft:generic.armor");
                var dToughAttr = entity.getAttribute("minecraft:generic.armor_toughness");
                ddMaAddPermMod(dArmorAttr, ddMaDungArmorUuid, "ashfall_dungeon_mob_armor", DD_MA_CFG.dungeonArmor);
                ddMaAddPermMod(dToughAttr, ddMaDungToughUuid, "ashfall_dungeon_mob_tough", DD_MA_CFG.dungeonToughness);
            } catch (ie) {
                ddMaLogOnce("apply_" + typeId, ie);
            }
        });
    } catch (e) {
        ddMaLogOnce("spawn", e);
    }
});

ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    var Arguments = event.arguments;

    function showStatus(ctx) {
        ctx.source.sendSuccess(
            Text.gold("🛡 Giáp Quái & Boss: ").append(
                Text.white((DD_MA_CFG.enabled ? "ĐANG BẬT" : "ĐANG TẮT")
                    + " | Quái Dungeon: +" + DD_MA_CFG.dungeonArmor + " Armor, +" + DD_MA_CFG.dungeonToughness + " Toughness"
                    + " | Boss thiếu giáp: 24 boss (+40 đến +80 Armor)")
            ), false
        );
        return 1;
    }

    event.register(
        Commands.literal("mobarmor")
            .requires(function (src) { return src.hasPermission(2); })
            .executes(showStatus)
            .then(Commands.literal("status").executes(showStatus))
            .then(Commands.literal("on").executes(function (ctx) {
                DD_MA_CFG.enabled = true;
                ddMaSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.green("🛡 ĐÃ BẬT tăng giáp quái Dungeon & Boss thiếu giáp."), false);
                return 1;
            }))
            .then(Commands.literal("off").executes(function (ctx) {
                DD_MA_CFG.enabled = false;
                ddMaSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.yellow("🛡 ĐÃ TẮT tăng giáp (chỉ áp cho quái spawn mới)."), false);
                return 1;
            }))
            .then(Commands.literal("reset").executes(function (ctx) {
                DD_MA_CFG.enabled = true;
                DD_MA_CFG.dungeonArmor = 40.0;
                DD_MA_CFG.dungeonToughness = 10.0;
                ddMaSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.green("🛡 Đã đặt lại mặc định: Quái Dungeon +40 Armor / +10 Toughness."), false);
                return 1;
            }))
            .then(
                Commands.literal("dungeon").then(
                    Commands.argument("armor", Arguments.STRING.create(event)).executes(function (ctx) {
                        var val = parseFloat(String(Arguments.STRING.getResult(ctx, "armor") || "").trim());
                        if (isNaN(val) || val < 0 || val > 200) {
                            ctx.source.sendFailure(Text.red("Nhập số giáp từ 0 đến 200 (VD: /mobarmor dungeon 40)"));
                            return 0;
                        }
                        DD_MA_CFG.dungeonArmor = val;
                        ddMaSaveConfig(ctx.source.server);
                        ctx.source.sendSuccess(Text.green("🛡 Đã đặt giáp cộng thêm cho quái Dungeon = +" + val + " (áp cho quái spawn mới)."), false);
                        return 1;
                    })
                )
            )
    );
});
