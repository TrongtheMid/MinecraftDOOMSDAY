// priority: 5
// MODDOOMSDAY — Cơ chế tăng máu Boss theo số người chơi ONLINE trong server (tăng một chiều, KHÔNG BAO GIỜ giảm)
// - Chạy 100% phía Server (KubeJS ES5 + fallback SRG Forge 1.20.1) -> bạn bè KHÔNG cần cập nhật client.
// - Công thức mặc định: +50% máu tối đa cho mỗi người chơi online thêm (từ người thứ 2 trở đi):
//     1 người = x1.0 | 2 người = x1.50 | 3 người = x2.00 | 4 người = x2.50 | 5 người = x3.00 | 6 người = x3.50
// - Cơ chế "đỉnh một chiều" (high-water mark):
//     + Khi số người online TĂNG lên vượt đỉnh cũ của Boss -> tăng max_health & giữ nguyên % máu hiện tại.
//     + Khi người chơi THOÁT server -> KHÔNG BAO GIỜ giảm máu của Boss nữa.
//     + Lưu cố định trong NBT (persistentData) và AttributeModifier vĩnh viễn -> giữ nguyên qua chunk reload/restart.
// - Lệnh OP (lưu vĩnh viễn): /bosshp status | on | off | bonus <%> | reset

var DD_BHS_DATA_KEY = "doomsday_boss_hp_scale";
var DD_BHS_CFG_VER = 3; // v3: mặc định +50%/người online thêm (tự nâng từ save cũ v2 +15%)
var DD_BHS_PEAK_TAG = "dd_bhs_peak_players";
var DD_BHS_UUID_STR = "c7e5a2b4-1d8f-4e6a-9b30-2f8d4c6e7a11";
var DD_BHS_MOD_NAME = "doomsday_boss_player_scale";

var DD_BHS_DEFAULTS = {
    enabled: true,
    bonusPerPlayer: 0.50 // +50% máu tối đa cho mỗi người chơi thêm (trên 1 người)
};

var DD_BHS_CFG = {
    enabled: DD_BHS_DEFAULTS.enabled,
    bonusPerPlayer: DD_BHS_DEFAULTS.bonusPerPlayer
};

var DD_BHS_BOSSES = {
    // Vanilla
    "minecraft:wither": true,
    "minecraft:ender_dragon": true,
    // Meet Your Fight
    "meetyourfight:bellringer": true,
    "meetyourfight:swampjaw": true,
    "meetyourfight:dame_fortuna": true,
    "meetyourfight:rosalyne": true,
    // Dungeon Now Loading
    "dungeonnowloading:chaos_spawner": true,
    "dungeonnowloading:fairkeeper_boros": true,
    "dungeonnowloading:fairkeeper_ouros": true,
    // Iron's Spells & Graveyard
    "irons_spellbooks:dead_king": true,
    "irons_spellbooks:fire_boss": true,
    "graveyard:lich": true,
    // Illage & Spillage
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
    // The Aether & Addons
    "aether:slider": true,
    "aether:valkyrie_queen": true,
    "aether:sun_spirit": true,
    "lost_aether_content:aerwhale_king": true,
    "ancient_aether:mutated_aechor_plant": true,
    "deep_aether:eots_controller": true,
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
    // Macabre
    "macabre:morphegor": true,
    "macabre:morphegor_split": true,
    "macabre:valamon": true,
    "macabre:gomoria": true,
    "macabre:gomoria_clone": true,
    "macabre:baal": true,
    "macabre:gargamaw": true,
    "macabre:dead_god": true,
    "macabre:dead_god_projection": true,
    "macabre:the_hollow_man": true,
    // Legendary Monsters
    "legendary_monsters:posessed_paladin": true,
    "legendary_monsters:cloud_golem": true,
    "legendary_monsters:the_obliterator": true,
    // Cult of Azazel
    "netherman:azazel": true,
    "netherman:azazel_human": true,
    // Boss mới bổ sung (có thanh máu Boss)
    "darkdoppelganger:dark_doppelganger": true,
    "endergetic:brood_eetle": true,
    "ec_ad:sculksaur": true,
    "illageandspillage:old_magispeller": true,
    "illageandspillage:old_freakager": true,
    "illageandspillage:old_ragno": true,
    "macabre:kusozu_fetus": true,
    "macabre:meshuggeneh": true,
    "macabre:tantrum": true
};

var ddBhsClsTried = false;
var ddBhsRegTried = false;
var ddBhsEntityReg = null;
var ddBhsBirTried = false;
var ddBhsBirEntityType = null;
var ddBhsUuidObj = null;
var ddBhsAttrModCls = null;
var ddBhsAttrOpCls = null;
var ddBhsMaxHpAttr = null;

function ddBhsEnsureClasses() {
    if (ddBhsClsTried) return (ddBhsUuidObj != null && ddBhsAttrModCls != null && ddBhsAttrOpCls != null);
    ddBhsClsTried = true;
    try {
        var uuidCls = Java.loadClass("java.util.UUID");
        ddBhsAttrModCls = Java.loadClass("net.minecraft.world.entity.ai.attributes.AttributeModifier");
        ddBhsAttrOpCls = Java.loadClass("net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation");
        ddBhsUuidObj = uuidCls.fromString(DD_BHS_UUID_STR);
        try {
            var attrsCls = Java.loadClass("net.minecraft.world.entity.ai.attributes.Attributes");
            ddBhsMaxHpAttr = attrsCls.MAX_HEALTH || attrsCls.f_22276_ || null;
        } catch (e1) {
            ddBhsMaxHpAttr = null;
        }
        return true;
    } catch (err) {
        console.error("[DOOMSDAY-BOSSHP] Failed to load classes: " + err);
        return false;
    }
}

function ddBhsNormalizeEntityId(raw) {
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

function ddBhsGetEntityReg() {
    if (ddBhsRegTried) return ddBhsEntityReg;
    ddBhsRegTried = true;
    try {
        var regCls = (typeof Java.tryLoadClass === "function")
            ? Java.tryLoadClass("dev.latvian.mods.kubejs.registry.RegistryInfo")
            : Java.loadClass("dev.latvian.mods.kubejs.registry.RegistryInfo");
        if (regCls != null) ddBhsEntityReg = regCls.ENTITY_TYPE;
    } catch (e) {
        ddBhsEntityReg = null;
    }
    return ddBhsEntityReg;
}

function ddBhsGetBirEntityType() {
    if (ddBhsBirTried) return ddBhsBirEntityType;
    ddBhsBirTried = true;
    try {
        var birCls = (typeof Java.tryLoadClass === "function")
            ? Java.tryLoadClass("net.minecraft.core.registries.BuiltInRegistries")
            : Java.loadClass("net.minecraft.core.registries.BuiltInRegistries");
        if (birCls != null) ddBhsBirEntityType = birCls.f_256780_ || birCls.ENTITY_TYPE || null;
    } catch (e) {
        ddBhsBirEntityType = null;
    }
    return ddBhsBirEntityType;
}

function ddBhsLoadConfig(server) {
    if (!server || !server.persistentData) return;
    try {
        if (!server.persistentData.contains(DD_BHS_DATA_KEY)) {
            ddBhsSaveConfig(server);
            return;
        }
        var tag = server.persistentData.getCompound(DD_BHS_DATA_KEY);
        if (!tag) return;
        if (tag.contains("enabled")) {
            DD_BHS_CFG.enabled = Boolean(tag.getBoolean("enabled"));
        }
        var savedVer = tag.contains("cfgVer") ? Number(tag.getInt("cfgVer")) : 1;
        if (savedVer < DD_BHS_CFG_VER) {
            // Tự nâng save cũ (bản +15%/+30%) sang mặc định mới +50%, vẫn giữ trạng thái enabled
            DD_BHS_CFG.bonusPerPlayer = DD_BHS_DEFAULTS.bonusPerPlayer;
            ddBhsSaveConfig(server);
            console.info("[DOOMSDAY-BOSSHP] Migrated config cfgVer " + savedVer + " -> " + DD_BHS_CFG_VER + " (bonusPerPlayer=" + Math.round(DD_BHS_CFG.bonusPerPlayer * 100) + "%).");
            return;
        }
        if (tag.contains("bonusPerPlayer")) {
            var b = Number(tag.getDouble("bonusPerPlayer"));
            if (!isNaN(b) && b >= 0.0 && b <= 5.0) {
                DD_BHS_CFG.bonusPerPlayer = b;
            }
        }
    } catch (err) {}
}

function ddBhsSaveConfig(server) {
    if (!server || !server.persistentData) return;
    try {
        var tag = server.persistentData.getCompound(DD_BHS_DATA_KEY);
        tag.putInt("cfgVer", DD_BHS_CFG_VER);
        tag.putBoolean("enabled", Boolean(DD_BHS_CFG.enabled));
        tag.putDouble("bonusPerPlayer", Number(DD_BHS_CFG.bonusPerPlayer));
        server.persistentData.put(DD_BHS_DATA_KEY, tag);
    } catch (err) {}
}

function ddBhsGetEntityId(ent) {
    if (!ent) return "";
    // 1. KubeJS Entity.getType() chuẩn nhất trên 1.20.1
    try {
        if (typeof ent.getType === "function") {
            var gt = ent.getType();
            if (gt != null) {
                var gts = String(gt);
                if (gts.indexOf(":") !== -1 && gts.indexOf(" ") === -1) return gts;
            }
        }
    } catch (e0) {}
    // 2. KubeJS kjs$getType()
    try {
        if (typeof ent.kjs$getType === "function") {
            var kt = String(ent.kjs$getType() || "");
            if (kt && kt.indexOf(":") !== -1 && kt.indexOf(" ") === -1) return kt;
        }
    } catch (e1) {}
    // 3. Thuộc tính type
    try {
        if (ent.type != null) {
            var ts = String(ent.type);
            if (ts.indexOf(":") !== -1 && ts.indexOf(" ") === -1) return ts;
        }
    } catch (e1b) {}
    // 4. getEncodeId / m_20078_
    try {
        var enc = (typeof ent.getEncodeId === "function") ? ent.getEncodeId()
            : ((typeof ent.m_20078_ === "function") ? ent.m_20078_() : null);
        if (enc != null) {
            var es = String(enc);
            if (es.indexOf(":") !== -1) return es;
        }
    } catch (e2) {}
    // 5. Fallback tra trực tiếp EntityType trong RegistryInfo / BuiltInRegistries (cho entity Java thuần từ getAllEntities)
    var et = null;
    try {
        if (typeof ent.getEntityType === "function") et = ent.getEntityType();
        else if (typeof ent.m_6095_ === "function") et = ent.m_6095_();
        else if (ent.entityType != null) et = ent.entityType;
    } catch (e3) {}
    if (et != null && typeof et !== "string") {
        var rawEt = String(et);
        var regInfo = ddBhsGetEntityReg();
        if (regInfo != null) {
            try {
                var rl = regInfo.getId(et);
                if (rl != null) {
                    var rs = String(rl);
                    if (rs && rs.indexOf(":") !== -1 && (rs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return rs;
                }
            } catch (e4) {}
        }
        var bir = ddBhsGetBirEntityType();
        if (bir != null) {
            try {
                var brl = (typeof bir.m_7981_ === "function") ? bir.m_7981_(et) : bir.getKey(et);
                if (brl != null) {
                    var bs = String(brl);
                    if (bs && bs.indexOf(":") !== -1 && (bs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return bs;
                }
            } catch (e5) {}
        }
        var ets = ddBhsNormalizeEntityId(rawEt);
        if (ets && ets.indexOf(":") !== -1) return ets;
    }
    try {
        var norm = ddBhsNormalizeEntityId(ent.type);
        if (norm && norm.indexOf(":") !== -1) return norm;
    } catch (e6) {}
    return "";
}

function ddBhsIsAlive(ent) {
    if (!ent) return false;
    try {
        if (typeof ent.isRemoved === "function" && ent.isRemoved()) return false;
        if (typeof ent.m_213877_ === "function" && ent.m_213877_()) return false;
    } catch (e0) {}
    try {
        if (typeof ent.isAlive === "function") return Boolean(ent.isAlive());
        if (typeof ent.m_6084_ === "function") return Boolean(ent.m_6084_());
    } catch (e1) {}
    return false;
}

function ddBhsGetMaxHpAttr(ent) {
    try {
        if (typeof ent.getAttribute === "function") {
            var a1 = ent.getAttribute("minecraft:generic.max_health");
            if (a1 != null) return a1;
        }
    } catch (e1) {}
    if (ddBhsMaxHpAttr != null) {
        try {
            if (typeof ent.m_21051_ === "function") {
                var a2 = ent.m_21051_(ddBhsMaxHpAttr);
                if (a2 != null) return a2;
            }
        } catch (e2) {}
    }
    return null;
}

function ddBhsGetModAmount(attr, uuidObj) {
    try {
        var m = null;
        if (typeof attr.getModifier === "function") m = attr.getModifier(uuidObj);
        else if (typeof attr.m_22111_ === "function") m = attr.m_22111_(uuidObj);
        if (m == null) return 0.0;
        if (typeof m.getAmount === "function") return Number(m.getAmount());
        if (typeof m.m_22218_ === "function") return Number(m.m_22218_());
    } catch (e) {}
    return 0.0;
}

function ddBhsRemoveMod(attr, uuidObj) {
    try {
        if (typeof attr.removeModifier === "function") {
            attr.removeModifier(uuidObj);
            return;
        }
    } catch (e1) {}
    try {
        if (typeof attr.m_22120_ === "function") {
            attr.m_22120_(uuidObj);
        }
    } catch (e2) {}
}

function ddBhsAddPermMod(attr, mod) {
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

function ddBhsGetOnlineCount(server) {
    if (!server) return 1;
    try {
        var ps = server.players;
        if (ps != null) {
            if (typeof ps.size === "function") return Math.max(1, Number(ps.size()));
            if (typeof ps.length === "number") return Math.max(1, Number(ps.length));
        }
    } catch (e1) {}
    try {
        if (typeof server.getPlayerCount === "function") return Math.max(1, Number(server.getPlayerCount()));
    } catch (e2) {}
    return 1;
}

// Chỉ TĂNG máu khi addTotal mới > modifier hiện có và players > peak cũ. KHÔNG BAO GIỜ giảm máu!
function ddBhsScaleBossUp(ent, playerCount, reason) {
    if (!DD_BHS_CFG.enabled) return false;
    if (!ent || !ddBhsIsAlive(ent)) return false;

    var bossId = ddBhsGetEntityId(ent);
    if (!DD_BHS_BOSSES[bossId]) return false;
    if (!ddBhsEnsureClasses()) return false;

    var attr = ddBhsGetMaxHpAttr(ent);
    if (!attr) return false;

    var n = Math.max(1, Math.floor(Number(playerCount) || 1));
    var prevPeak = 1;
    try {
        if (ent.persistentData && ent.persistentData.contains(DD_BHS_PEAK_TAG)) {
            prevPeak = Math.max(1, Number(ent.persistentData.getInt(DD_BHS_PEAK_TAG)));
        }
    } catch (e0) {}

    // Đỉnh một chiều: nếu số người online hiện tại <= đỉnh cũ -> GIỮ NGUYÊN, không bao giờ giảm!
    var targetPeak = (n > prevPeak) ? n : prevPeak;
    var addTotal = (targetPeak - 1) * DD_BHS_CFG.bonusPerPlayer;
    var curModAmt = ddBhsGetModAmount(attr, ddBhsUuidObj);

    if (addTotal <= 0.0001 || addTotal <= curModAmt + 0.0001) {
        if (targetPeak > prevPeak && ent.persistentData) {
            ent.persistentData.putInt(DD_BHS_PEAK_TAG, targetPeak);
        }
        return false;
    }

    var oldMax = 0;
    var oldHp = 0;
    try {
        oldMax = Number(typeof ent.getMaxHealth === "function" ? ent.getMaxHealth() : ent.m_21233_());
        oldHp = Number(typeof ent.getHealth === "function" ? ent.getHealth() : ent.m_21223_());
    } catch (e1) {}
    var ratio = (oldMax > 0 && !isNaN(oldHp)) ? Math.min(1.0, Math.max(0.0, oldHp / oldMax)) : 1.0;

    ddBhsRemoveMod(attr, ddBhsUuidObj);
    var mod = new ddBhsAttrModCls(ddBhsUuidObj, DD_BHS_MOD_NAME, addTotal, ddBhsAttrOpCls.MULTIPLY_TOTAL);
    if (!ddBhsAddPermMod(attr, mod)) return false;

    var newMax = oldMax;
    try {
        newMax = Number(typeof ent.getMaxHealth === "function" ? ent.getMaxHealth() : ent.m_21233_());
    } catch (e2) {}

    if (newMax > 0 && !isNaN(newMax)) {
        if (ratio >= 0.999) {
            // Boss vừa spawn / đang đầy máu -> đặt đầy theo máu tối đa mới
            try {
                if (typeof ent.setHealth === "function") ent.setHealth(newMax);
                else if (typeof ent.m_21153_ === "function") ent.m_21153_(newMax);
            } catch (e3) {}
        } else if (bossId.indexOf("legendary_monsters:") === 0) {
            // Boss Legendary Monsters tự quản lý HP theo (maxHP - tổng dame đã nhận) -> không ép setHealth giữa trận để tránh giật máu
        } else {
            // Boss đang mất máu giữa trận -> cộng phần máu tăng thêm bằng heal(delta) cho mượt, tránh ghi đè setHealth thô
            var targetHp = Math.max(1.0, newMax * ratio);
            var deltaHp = targetHp - oldHp;
            if (deltaHp > 0.01) {
                var healed = false;
                try {
                    if (typeof ent.heal === "function") {
                        ent.heal(deltaHp);
                        healed = true;
                    } else if (typeof ent.m_5634_ === "function") {
                        ent.m_5634_(deltaHp);
                        healed = true;
                    }
                } catch (e3a) {}
                if (!healed) {
                    try {
                        if (typeof ent.setHealth === "function") ent.setHealth(targetHp);
                        else if (typeof ent.m_21153_ === "function") ent.m_21153_(targetHp);
                    } catch (e3b) {}
                }
            }
        }
    }

    try {
        if (ent.persistentData) {
            ent.persistentData.putInt(DD_BHS_PEAK_TAG, targetPeak);
        }
    } catch (e4) {}

    var multStr = (1.0 + addTotal).toFixed(2);
    console.info("[DOOMSDAY-BOSSHP] Scaled UP " + bossId + " (" + reason + "): players=" + targetPeak
        + " (prev=" + prevPeak + ") mult=x" + multStr
        + " HP " + Math.round(oldMax) + " -> " + Math.round(newMax));
    return true;
}

function ddBhsScanLoadedBosses(server, reason) {
    if (!DD_BHS_CFG.enabled || !server) return 0;
    var n = ddBhsGetOnlineCount(server);
    if (n <= 1) return 0;

    var scaled = 0;
    try {
        var levels = (typeof server.getAllLevels === "function") ? server.getAllLevels()
            : ((typeof server.m_129785_ === "function") ? server.m_129785_() : null);
        if (!levels) return 0;
        var iter = levels.iterator();
        while (iter.hasNext()) {
            var lvl = iter.next();
            if (!lvl) continue;
            var ents = (typeof lvl.getAllEntities === "function") ? lvl.getAllEntities()
                : ((typeof lvl.m_8583_ === "function") ? lvl.m_8583_() : null);
            if (!ents) continue;
            var eIter = ents.iterator();
            while (eIter.hasNext()) {
                var ent = eIter.next();
                if (!ent) continue;
                var id = ddBhsGetEntityId(ent);
                if (!DD_BHS_BOSSES[id]) continue;
                if (ddBhsScaleBossUp(ent, n, reason)) {
                    scaled = scaled + 1;
                }
            }
        }
    } catch (err) {
        console.warn("[DOOMSDAY-BOSSHP] Scan error: " + err);
    }
    return scaled;
}

ServerEvents.loaded(function (event) {
    ddBhsLoadConfig(event.server);
    console.info("[DOOMSDAY-BOSSHP] Loaded OK (enabled=" + DD_BHS_CFG.enabled
        + ", +" + Math.round(DD_BHS_CFG.bonusPerPlayer * 100) + "% maxHP per extra online player, monotonic/no-downscale).");
});

EntityEvents.spawned(function (event) {
    try {
        if (!DD_BHS_CFG.enabled) return;
        var ent = event.entity;
        if (!ent || !ent.level || ent.level.isClientSide()) return;
        var bossId = ddBhsGetEntityId(ent);
        if (!DD_BHS_BOSSES[bossId]) return;
        var srv = event.server;
        if (!srv) return;

        // Chờ 2 tick để InControl / Majrusz / mod boss set máu xong rồi mới nhân hệ số
        srv.scheduleInTicks(2, function () {
            try {
                // Wither vanilla gọi makeInvulnerable() đặt máu về 1/3 khi triệu hồi -> lấp đầy 100% maxHP mới (chỉ 1 lần lúc mới gọi)
                if (bossId === "minecraft:wither" && ddBhsIsAlive(ent) && ent.persistentData && !ent.persistentData.getBoolean("dd_wither_fullhp")) {
                    ent.persistentData.putBoolean("dd_wither_fullhp", true);
                    var wMax = Number(typeof ent.getMaxHealth === "function" ? ent.getMaxHealth() : ent.m_21233_());
                    if (wMax > 0 && !isNaN(wMax)) {
                        if (typeof ent.setHealth === "function") ent.setHealth(wMax);
                        else if (typeof ent.m_21153_ === "function") ent.m_21153_(wMax);
                    }
                }
                ddBhsScaleBossUp(ent, ddBhsGetOnlineCount(srv), "spawn");
            } catch (e) {}
        });
    } catch (err) {}
});

PlayerEvents.loggedIn(function (event) {
    try {
        if (!DD_BHS_CFG.enabled || !event.server) return;
        var srv = event.server;
        // Chờ 20 tick (1s) cho player count cập nhật đầy đủ rồi tăng máu boss đang sống (nếu cần)
        srv.scheduleInTicks(20, function () {
            try {
                ddBhsScanLoadedBosses(srv, "player_join");
            } catch (e) {}
        });
    } catch (err) {}
});

// Lệnh OP quản lý: /bosshp status | on | off | bonus <%> | reset
ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    var Arguments = event.arguments;

    function sendStatus(ctx) {
        var srv = ctx.source.server;
        ddBhsLoadConfig(srv);
        var n = ddBhsGetOnlineCount(srv);
        var pct = Math.round(DD_BHS_CFG.bonusPerPlayer * 100);
        var curMult = (1.0 + Math.max(0, n - 1) * DD_BHS_CFG.bonusPerPlayer).toFixed(2);
        var msg = (DD_BHS_CFG.enabled ? "ĐANG BẬT" : "ĐANG TẮT")
            + " | +" + pct + "%/người thêm"
            + " | online=" + n + " (x" + curMult + ")"
            + " | chỉ tăng, không giảm";
        ctx.source.sendSuccess(Text.gold("✦ Boss HP Scale: ").append(Text.white(msg)), false);
        return 1;
    }

    event.register(
        Commands.literal("bosshp")
            .requires(function (src) { return src.hasPermission(2); })
            .executes(sendStatus)
            .then(Commands.literal("status").executes(sendStatus))
            .then(Commands.literal("on").executes(function (ctx) {
                DD_BHS_CFG.enabled = true;
                ddBhsSaveConfig(ctx.source.server);
                var scaled = ddBhsScanLoadedBosses(ctx.source.server, "cmd_on");
                ctx.source.sendSuccess(Text.green("✓ ĐÃ BẬT tăng máu Boss theo người online (đã cập nhật " + scaled + " boss đang sống)."), false);
                return 1;
            }))
            .then(Commands.literal("off").executes(function (ctx) {
                DD_BHS_CFG.enabled = false;
                ddBhsSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.yellow("Đã TẮT tăng máu Boss mới (boss đã tăng trước đó vẫn giữ nguyên máu)."), false);
                return 1;
            }))
            .then(
                Commands.literal("bonus")
                    .then(
                        Commands.argument("phan_tram", Arguments.INTEGER.create(event))
                            .executes(function (ctx) {
                                var pct = Arguments.INTEGER.getResult(ctx, "phan_tram");
                                if (pct < 0 || pct > 500) {
                                    ctx.source.sendFailure(Text.red("Giá trị phần trăm phải từ 0 đến 500!"));
                                    return 0;
                                }
                                DD_BHS_CFG.bonusPerPlayer = pct / 100.0;
                                ddBhsSaveConfig(ctx.source.server);
                                var scaled = ddBhsScanLoadedBosses(ctx.source.server, "cmd_bonus");
                                ctx.source.sendSuccess(Text.green("✓ Đã đặt +" + pct + "% máu tối đa / mỗi người online thêm (đã cập nhật " + scaled + " boss đang sống, không giảm máu boss cũ)."), false);
                                return 1;
                            })
                    )
            )
            .then(Commands.literal("reset").executes(function (ctx) {
                DD_BHS_CFG.enabled = true;
                DD_BHS_CFG.bonusPerPlayer = DD_BHS_DEFAULTS.bonusPerPlayer;
                ddBhsSaveConfig(ctx.source.server);
                var scaled = ddBhsScanLoadedBosses(ctx.source.server, "cmd_reset");
                ctx.source.sendSuccess(Text.gold("↺ Đã đặt lại mặc định: BẬT, +50%/người online thêm (đã cập nhật " + scaled + " boss đang sống; chỉ tăng, không giảm)."), false);
                return 1;
            }))
    );
});
