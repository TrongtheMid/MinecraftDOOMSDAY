// priority: 5
// MODDOOMSDAY — Tăng máu ×2 cho tất cả quái thường (cả Vanilla và Mod)
// Loại trừ toàn bộ Boss (65+ boss), thực thể phụ của boss, người chơi, dân làng, pet/maid và động vật hiền lành.
// Script chạy 100% phía Server (server_scripts) -> người chơi trên server PikaMC KHÔNG cần cập nhật client!

var DD_MOB_HP_UUID_STR = "f4d2c7a1-8b3e-4e92-9c10-7a5b3d2e1f08";
var DD_MOB_HP_NAME = "doomsday_mob_hp_2x";
var DD_MOB_HP_ADD_TOTAL = 1.0; // MULTIPLY_TOTAL +1.0 => máu ×2.0
var DD_COCOON_ENTITY_ID = "stalwart_dungeons:nether_wart_cocoon";

var ddMobHpClsTried = false;
var ddMobHpRegTried = false;
var ddMobHpEntityReg = null;
var ddMobHpBirTried = false;
var ddMobHpBirEntityType = null;
var ddUuidCls = null;
var ddAttrModCls = null;
var ddAttrOpCls = null;
var ddEnemyCls = null;
var ddMobCatCls = null;
var ddTamableCls = null;
var ddMobHpUuid = null;

// Danh sách toàn bộ Boss (từ soul_like_boss_battle.toml) + biến thể phụ/spawner cần loại trừ
var DD_EXCLUDED_ENTITIES = {
    // Vanilla
    "minecraft:wither": true,
    "minecraft:ender_dragon": true,
    "minecraft:iron_golem": true,
    "minecraft:snow_golem": true,
    "minecraft:villager": true,
    "minecraft:wandering_trader": true,
    "minecraft:allay": true,
    "minecraft:armor_stand": true,
    // Meet Your Fight
    "meetyourfight:bellringer": true,
    "meetyourfight:swampjaw": true,
    "meetyourfight:dame_fortuna": true,
    "meetyourfight:rosalyne": true,
    // Dungeon Now Loading
    "dungeonnowloading:chaos_spawner": true,
    "dungeonnowloading:fairkeeper_boros": true,
    "dungeonnowloading:fairkeeper_ouros": true,
    "dungeonnowloading:fairkeeper_boros_part": true,
    "dungeonnowloading:fairkeeper_ouros_part": true,
    // Iron's Spells & Graveyard
    "irons_spellbooks:dead_king": true,
    "irons_spellbooks:fire_boss": true,
    "graveyard:lich": true,
    // Illage & Spillage (Raid Bosses)
    "illageandspillage:magispeller": true,
    "illageandspillage:spiritcaller": true,
    "illageandspillage:freakager": true,
    "illageandspillage:ragno": true,
    // Minecells
    "minecells:concierge": true,
    "minecells:conjunctivius": true,
    // Terramity
    "terramity:gob": true,
    "terramity:super_sniffer": true,
    "terramity:trial_guardian": true,
    "terramity:tg_hand": true,
    "terramity:enchanter_merlin": true,
    "terramity:sorceress_circe": true,
    "terramity:gundalf": true,
    "terramity:virtue": true,
    "terramity:ultra_sniffer": true,
    // Stalwart Dungeons
    "stalwart_dungeons:awful_ghast": true,
    "stalwart_dungeons:nether_keeper": true,
    "stalwart_dungeons:shelterer": true,
    "stalwart_dungeons:shelterer_without_armor": true,
    "stalwart_dungeons:nether_wart_cocoon": true,
    // The Aether & Addons
    "aether:slider": true,
    "aether:valkyrie_queen": true,
    "aether:sun_spirit": true,
    "lost_aether_content:aerwhale_king": true,
    "ancient_aether:mutated_aechor_plant": true,
    "deep_aether:eots_controller": true,
    "deep_aether:eots_segment": true,
    "aether_dragon:aetherdragon": true,
    // Dungeons & Combat
    "dungeons_and_combat:sunleia": true,
    "dungeons_and_combat:kamath": true,
    // Marium's Soulslike Weaponry
    "soulsweapons:draugr_boss": true,
    "soulsweapons:returning_knight": true,
    "soulsweapons:accursed_lord_boss": true,
    "soulsweapons:moonknight": true,
    "soulsweapons:moonknight_phase_2": true,
    "soulsweapons:day_stalker": true,
    "soulsweapons:night_prowler": true,
    "soulsweapons:night_shade": true,
    "soulsweapons:chaos_monarch": true,
    // Macabre (Bosses + static/hazard boss entities)
    "macabre:morphegor": true,
    "macabre:morphegor_split": true,
    "macabre:valamon": true,
    "macabre:gomoria": true,
    "macabre:gomoria_clone": true,
    "macabre:baal": true,
    "macabre:gargamaw": true,
    "macabre:dead_god": true,
    "macabre:dead_god_projection": true,
    "macabre:baal_whirlpool": true,
    "macabre:gomoriahand": true,
    "macabre:valamon_bone_spike": true,
    "macabre:morphegor_bubbl": true,
    "macabre:baal_spawner": true,
    "macabre:gargamaw_spawner": true,
    "macabre:gomoria_spawner": true,
    "macabre:morphegor_spawner": true,
    "macabre:valamon_spawner": true,
    // Legendary Monsters
    "legendary_monsters:posessed_paladin": true,
    "legendary_monsters:cloud_golem": true,
    "legendary_monsters:the_obliterator": true,
    // Cult of Azazel (bosses managed by azazel_endgame_buff.js)
    "netherman:azazel": true,
    "netherman:azazel_human": true,
    // Misc utility & non-mob entities
    "dummmmmmy:target_dummy": true,
    "minecells:spawner_rune": true,
    "minecells:concierge_obelisk": true,
    "minecells:conjunctivius_obelisk": true,
    "minecells:elite_obelisk": true,
    "minecells:elevator": true,
    "dungeons_and_combat:weakness": true,
    "dungeons_and_combat:weakness_despawn": true,
    "soulsweapons:forlorn": true,
    "soulsweapons:warmth_entity": true,
    "soulsweapons:soulmass": true,
    // Boss mới bổ sung (có thanh máu Boss)
    "darkdoppelganger:dark_doppelganger": true,
    "endergetic:brood_eetle": true,
    "ec_ad:sculksaur": true,
    "illageandspillage:old_magispeller": true,
    "illageandspillage:old_freakager": true,
    "illageandspillage:old_ragno": true,
    "macabre:the_hollow_man": true,
    "macabre:kusozu_fetus": true,
    "macabre:meshuggeneh": true,
    "macabre:tantrum": true
};

function ddEnsureMobHpClasses() {
    if (ddMobHpClsTried) return (ddAttrModCls != null && ddAttrOpCls != null && ddMobHpUuid != null);
    ddMobHpClsTried = true;
    try {
        ddUuidCls = Java.loadClass("java.util.UUID");
        ddAttrModCls = Java.loadClass("net.minecraft.world.entity.ai.attributes.AttributeModifier");
        ddAttrOpCls = Java.loadClass("net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation");
        try { ddEnemyCls = Java.loadClass("net.minecraft.world.entity.monster.Enemy"); } catch (e1) { ddEnemyCls = null; }
        try { ddMobCatCls = Java.loadClass("net.minecraft.world.entity.MobCategory"); } catch (e2) { ddMobCatCls = null; }
        try { ddTamableCls = Java.loadClass("net.minecraft.world.entity.TamableAnimal"); } catch (e3) { ddTamableCls = null; }
        ddMobHpUuid = ddUuidCls.fromString(DD_MOB_HP_UUID_STR);
        console.info("[DOOMSDAY-MOBHP] Loaded classes OK (x2 hostile mob HP active, bosses excluded).");
        return true;
    } catch (err) {
        console.error("[DOOMSDAY-MOBHP] Failed to load classes: " + err);
        return false;
    }
}

function ddMobHpNormalizeEntityId(raw) {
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

function ddMobHpGetEntityReg() {
    if (ddMobHpRegTried) return ddMobHpEntityReg;
    ddMobHpRegTried = true;
    try {
        var regCls = (typeof Java.tryLoadClass === "function")
            ? Java.tryLoadClass("dev.latvian.mods.kubejs.registry.RegistryInfo")
            : Java.loadClass("dev.latvian.mods.kubejs.registry.RegistryInfo");
        if (regCls != null) ddMobHpEntityReg = regCls.ENTITY_TYPE;
    } catch (e) {
        ddMobHpEntityReg = null;
    }
    return ddMobHpEntityReg;
}

function ddMobHpGetBirEntityType() {
    if (ddMobHpBirTried) return ddMobHpBirEntityType;
    ddMobHpBirTried = true;
    try {
        var birCls = (typeof Java.tryLoadClass === "function")
            ? Java.tryLoadClass("net.minecraft.core.registries.BuiltInRegistries")
            : Java.loadClass("net.minecraft.core.registries.BuiltInRegistries");
        if (birCls != null) ddMobHpBirEntityType = birCls.f_256780_ || birCls.ENTITY_TYPE || null;
    } catch (e) {
        ddMobHpBirEntityType = null;
    }
    return ddMobHpBirEntityType;
}

function ddMobHpGetEntityId(ent) {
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
    } catch (e1c) {}
    var et = null;
    try {
        if (typeof ent.getEntityType === "function") et = ent.getEntityType();
        else if (typeof ent.m_6095_ === "function") et = ent.m_6095_();
        else if (ent.entityType != null) et = ent.entityType;
    } catch (e2) {}
    if (et != null && typeof et !== "string") {
        var rawEt = String(et);
        var regInfo = ddMobHpGetEntityReg();
        if (regInfo != null) {
            try {
                var rl = regInfo.getId(et);
                if (rl != null) {
                    var rs = String(rl);
                    if (rs && rs.indexOf(":") !== -1 && (rs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return rs;
                }
            } catch (e3) {}
        }
        var bir = ddMobHpGetBirEntityType();
        if (bir != null) {
            try {
                var brl = (typeof bir.m_7981_ === "function") ? bir.m_7981_(et) : bir.getKey(et);
                if (brl != null) {
                    var bs = String(brl);
                    if (bs && bs.indexOf(":") !== -1 && (bs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return bs;
                }
            } catch (e4) {}
        }
        var ets = ddMobHpNormalizeEntityId(rawEt);
        if (ets && ets.indexOf(":") !== -1) return ets;
    }
    try {
        var norm = ddMobHpNormalizeEntityId(ent.type);
        if (norm && norm.indexOf(":") !== -1) return norm;
    } catch (e5) {}
    return "";
}

function ddIsExcludedType(typeId) {
    if (!typeId) return true;
    if (DD_EXCLUDED_ENTITIES[typeId]) return true;
    // Macabre (đã có mobHealthMultiplier 2x / bigMob 3x + timeScaling tối đa 3x trong macabre-common.toml)
    if (typeId.indexOf("macabre:") === 0) return true;
    // Cult of Azazel (boss và toàn bộ quân lính đã được azazel_endgame_buff.js nâng riêng lên 500-25,000 HP)
    if (typeId.indexOf("netherman:") === 0) return true;
    if (typeId.indexOf("touhou_little_maid:") === 0) return true;
    if (typeId.indexOf("dummmmmmy:") === 0) return true;
    if (typeId.indexOf("summon") !== -1) return true;
    if (typeId !== "dungeonnowloading:spawner_carrier" && typeId.indexOf("spawner") !== -1) return true;
    if (typeId.indexOf("_projectile") !== -1) return true;
    return false;
}

function ddIsHostileMob(entity) {
    try {
        if (ddTamableCls != null && entity instanceof ddTamableCls) {
            try {
                if (typeof entity.isTame === "function" && entity.isTame()) return false;
                if (typeof entity.m_21824_ === "function" && entity.m_21824_()) return false;
            } catch (tErr) {}
        }
    } catch (e0) {}

    // 1. KubeJS helper
    try {
        if (typeof entity.isMonster === "function" && entity.isMonster()) return true;
    } catch (e1) {}

    // 2. Vanilla/modded Enemy interface (includes Monster, Slime, MagmaCube, Ghast, Phantom, Shulker, Hoglin...)
    try {
        if (ddEnemyCls != null && entity instanceof ddEnemyCls) return true;
    } catch (e2) {}

    // 3. MobCategory.MONSTER (catches modded hostile mobs that don't extend Monster/Enemy)
    try {
        if (ddMobCatCls != null) {
            var et = null;
            if (typeof entity.getEntityType === "function") et = entity.getEntityType();
            else if (typeof entity.m_6095_ === "function") et = entity.m_6095_();
            else if (entity.entityType != null) et = entity.entityType;
            if (et != null && typeof et !== "string") {
                var cat = null;
                if (typeof et.getCategory === "function") cat = et.getCategory();
                else if (typeof et.m_20674_ === "function") cat = et.m_20674_();
                if (cat === ddMobCatCls.MONSTER) return true;
            }
        }
    } catch (e3) {}

    return false;
}

function ddHasModifier(attr, uuid) {
    try {
        if (typeof attr.getModifier === "function") return attr.getModifier(uuid) != null;
    } catch (e1) {}
    try {
        if (typeof attr.m_22111_ === "function") return attr.m_22111_(uuid) != null;
    } catch (e2) {}
    return false;
}

function ddAddPermanentModifier(attr, mod) {
    try {
        if (typeof attr.addPermanentModifier === "function") {
            attr.addPermanentModifier(mod);
            return true;
        }
    } catch (e1) {}
    try {
        if (typeof attr.m_22125_ === "function") {
            attr.m_22125_(mod);
            return true;
        }
    } catch (e2) {}
    return false;
}

function ddForceAttrBase(entity, attrId, val, clearMods) {
    try {
        var attr = entity.getAttribute(attrId);
        if (!attr) return false;
        if (clearMods) {
            try {
                if (typeof attr.removeModifiers === "function") attr.removeModifiers();
            } catch (cmErr) {}
        }
        try {
            if (typeof attr.setBaseValue === "function") attr.setBaseValue(val);
            else if (typeof attr.m_22100_ === "function") attr.m_22100_(val);
        } catch (bvErr) {
            return false;
        }
        return true;
    } catch (e) {
        return false;
    }
}

function ddApplyCocoonOneHp(entity) {
    if (!entity || !entity.isAlive()) return;
    ddForceAttrBase(entity, "minecraft:generic.max_health", 1.0, true);
    ddForceAttrBase(entity, "minecraft:generic.armor", 0.0, true);
    ddForceAttrBase(entity, "minecraft:generic.armor_toughness", 0.0, true);
    try {
        var curHp = Number(entity.getHealth());
        if (isNaN(curHp) || curHp > 1.0) entity.setHealth(1.0);
    } catch (hpErr) {
        try { entity.setHealth(1.0); } catch (hpErr2) {}
    }
}

EntityEvents.spawned(function (event) {
    try {
        var entity = event.entity;
        if (!entity || !entity.level || entity.level.isClientSide()) return;
        if (!entity.isLiving() || entity.isPlayer()) return;

        var typeId = ddMobHpGetEntityId(entity);
        if (typeId === DD_COCOON_ENTITY_ID) {
            ddApplyCocoonOneHp(entity);
            if (event.server) {
                event.server.scheduleInTicks(2, function () {
                    try { ddApplyCocoonOneHp(entity); } catch (cErr) {}
                });
            }
            return;
        }
        if (ddIsExcludedType(typeId)) return;

        // Tránh nhân lặp khi load lại chunk
        if (entity.persistentData && entity.persistentData.getBoolean("dd_mob_hp_2x")) return;
        if (!ddIsHostileMob(entity)) return;

        if (!ddEnsureMobHpClasses()) return;

        var server = event.server;
        if (!server) return;

        // Đánh dấu ngay để tránh schedule lặp 2 lần trong cùng tick
        if (entity.persistentData) {
            entity.persistentData.putBoolean("dd_mob_hp_2x", true);
        }

        // Chờ 1 tick để các mod/InControl/Majrusz áp dụng máu cơ bản xong rồi mới ×2 MULTIPLY_TOTAL
        server.scheduleInTicks(1, function () {
            try {
                if (!entity || !entity.isAlive()) return;
                var maxHpAttr = entity.getAttribute("minecraft:generic.max_health");
                if (!maxHpAttr) return;
                if (ddHasModifier(maxHpAttr, ddMobHpUuid)) return;

                var oldMax = Number(entity.getMaxHealth());
                var oldHp = Number(entity.getHealth());
                var ratio = (oldMax > 0 && !isNaN(oldHp)) ? Math.min(1.0, Math.max(0.0, oldHp / oldMax)) : 1.0;

                var mod = new ddAttrModCls(ddMobHpUuid, DD_MOB_HP_NAME, DD_MOB_HP_ADD_TOTAL, ddAttrOpCls.MULTIPLY_TOTAL);
                if (!ddAddPermanentModifier(maxHpAttr, mod)) return;

                var newMax = Number(entity.getMaxHealth());
                if (newMax > 0 && !isNaN(newMax)) {
                    entity.setHealth(ratio >= 0.99 ? newMax : Math.max(1.0, newMax * ratio));
                }
            } catch (innerErr) {
                console.error("[DOOMSDAY-MOBHP] Apply error on " + typeId + ": " + innerErr);
            }
        });
    } catch (outerErr) {
        console.error("[DOOMSDAY-MOBHP] Error: " + outerErr);
    }
});
