// priority: 5
// MODDOOMSDAY — Chặn người chơi chém / bắn / đánh phép nhầm nhau khi đang đánh Boss
// - Kích hoạt khi có bất kỳ Boss nào còn sống trong bán kính 64 block (cùng dimension) quanh người đánh hoặc người bị đánh.
// - Hủy ở tầng LivingAttackEvent (qua startup_scripts/doomsday_boss_no_pvp_hook.js) -> không mất máu, không knockback, không dính bleed/debuff.
// - Không chặn tự gây sát thương cho bản thân (ví dụ Bloodlust, Unequal Exchange, Ender Pearl).
// - Ngoài trận boss: PvP hoạt động bình thường như cũ.

var DD_BOSS_NO_PVP_ENABLED = true;
var DD_BOSS_NO_PVP_RADIUS = 64; // Cùng bán kính với Ash Of Sin-Soul Like Boss Battle
var DD_BOSS_NO_PVP_NOTIFY_MS = 2500; // Chống spam actionbar (2.5 giây / người)
var DD_BOSS_NO_PVP_DEBUG = false; // Tắt spam log debug PvP ngoài trận boss (dùng /bosspvp status để chẩn đoán)

var DD_BOSS_NO_PVP_ENTITIES = {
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
    "dungeonnowloading:fairkeeper_boros_part": true,
    "dungeonnowloading:fairkeeper_ouros_part": true,
    // Iron's Spells & Graveyard
    "irons_spellbooks:dead_king": true,
    "irons_spellbooks:fire_boss": true,
    "irons_spellbooks:citadel_keeper": true,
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
    "dungeons_and_combat:pyro_knight": true,
    "dungeons_and_combat:high_priest": true,
    "dungeons_and_combat:sunleia": true,
    "dungeons_and_combat:kamath": true,
    // Marium's Soulslike Weaponry
    "soulsweapons:draugr_boss": true,
    "soulsweapons:returning_knight": true,
    "soulsweapons:accursed_lord_boss": true,
    "soulsweapons:moonknight": true,
    "soulsweapons:moonknight_phase_2": true,
    "soulsweapons:big_chungus": true,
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
    "legendary_monsters:overgrown_colossus": true,
    "legendary_monsters:frostbitten_golem": true,
    "legendary_monsters:skeletosaurus": true,
    "legendary_monsters:dune_sentinel": true,
    "legendary_monsters:posessed_paladin": true,
    "legendary_monsters:ancient_guardian": true,
    "legendary_monsters:cloud_golem": true,
    "legendary_monsters:dark_cloud_golem": true,
    "legendary_monsters:lava_eater": true,
    "legendary_monsters:withered_abomination": true,
    "legendary_monsters:warped_fungussus": true,
    "legendary_monsters:endersent": true,
    "legendary_monsters:shulker_mimic": true,
    "legendary_monsters:the_obliterator": true,
    // Cult of Azazel
    "netherman:bell_guardian": true,
    "netherman:azazel": true,
    "netherman:azazel_human": true
};

var ddBossNoPvpAabbTried = false;
var ddBossNoPvpAabbCls = null;
var ddBossNoPvpRegTried = false;
var ddBossNoPvpEntityReg = null;
var ddBossNoPvpBirTried = false;
var ddBossNoPvpBirEntityType = null;
var ddBossNoPvpLastNotify = {};
var ddBossNoPvpLastLog = {};
var ddBossNoPvpLastDbg = {};
var ddBossNoPvpScanWarned = false;
var ddBossNoPvpCache = {}; // cache kết quả 500ms theo UUID người chơi để nhẹ CPU khi bắn liên thanh
var ddBossNoPvpLastScanMethod = "";

function ddBossNoPvpGetAabbCls() {
    if (ddBossNoPvpAabbTried) return ddBossNoPvpAabbCls;
    ddBossNoPvpAabbTried = true;
    try {
        ddBossNoPvpAabbCls = Java.loadClass("net.minecraft.world.phys.AABB");
        console.info("[DOOMSDAY-BOSSPVP] Loaded AABB class OK (radius=" + DD_BOSS_NO_PVP_RADIUS + ").");
    } catch (e) {
        console.error("[DOOMSDAY-BOSSPVP] Failed to load AABB class: " + e);
        ddBossNoPvpAabbCls = null;
    }
    return ddBossNoPvpAabbCls;
}

function ddBossNoPvpGetEntityReg() {
    if (ddBossNoPvpRegTried) return ddBossNoPvpEntityReg;
    ddBossNoPvpRegTried = true;
    try {
        var regCls = (typeof Java.tryLoadClass === "function")
            ? Java.tryLoadClass("dev.latvian.mods.kubejs.registry.RegistryInfo")
            : Java.loadClass("dev.latvian.mods.kubejs.registry.RegistryInfo");
        if (regCls != null) ddBossNoPvpEntityReg = regCls.ENTITY_TYPE;
    } catch (e) {
        ddBossNoPvpEntityReg = null;
    }
    return ddBossNoPvpEntityReg;
}

function ddBossNoPvpGetBirEntityType() {
    if (ddBossNoPvpBirTried) return ddBossNoPvpBirEntityType;
    ddBossNoPvpBirTried = true;
    try {
        var birCls = (typeof Java.tryLoadClass === "function")
            ? Java.tryLoadClass("net.minecraft.core.registries.BuiltInRegistries")
            : Java.loadClass("net.minecraft.core.registries.BuiltInRegistries");
        if (birCls != null) {
            ddBossNoPvpBirEntityType = birCls.f_256780_ || birCls.ENTITY_TYPE || null;
        }
    } catch (e) {
        ddBossNoPvpBirEntityType = null;
    }
    return ddBossNoPvpBirEntityType;
}

function ddBossNoPvpNormalizeEntityId(raw) {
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

function ddBossNoPvpGetEntityId(ent) {
    if (!ent) return "";
    // 1. KubeJS EntityKJS.kjs$getType() (remapped to getType() / .type) -> String "namespace:path"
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
    // 2. Vanilla Entity.getEncodeId() (SRG m_20078_) -> exact "namespace:path"
    try {
        var enc = (typeof ent.getEncodeId === "function") ? ent.getEncodeId()
            : ((typeof ent.m_20078_ === "function") ? ent.m_20078_() : null);
        if (enc != null) {
            var es = String(enc);
            if (es.indexOf(":") !== -1) return es;
        }
    } catch (e1c) {}
    // 3. Lấy EntityType thật (getEntityType / m_6095_) rồi tra registry ID (không truyền String vào Registry -> tránh fallback "minecraft:pig")
    var et = null;
    try {
        if (typeof ent.getEntityType === "function") et = ent.getEntityType();
        else if (typeof ent.m_6095_ === "function") et = ent.m_6095_();
        else if (ent.entityType != null) et = ent.entityType;
    } catch (e2) {}
    if (et != null && typeof et !== "string") {
        var rawEt = String(et);
        var regInfo = ddBossNoPvpGetEntityReg();
        if (regInfo != null) {
            try {
                var rl = regInfo.getId(et);
                if (rl != null) {
                    var rs = String(rl);
                    if (rs && rs.indexOf(":") !== -1 && (rs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return rs;
                }
            } catch (e3) {}
        }
        var bir = ddBossNoPvpGetBirEntityType();
        if (bir != null) {
            try {
                var brl = (typeof bir.m_7981_ === "function") ? bir.m_7981_(et) : bir.getKey(et);
                if (brl != null) {
                    var bs = String(brl);
                    if (bs && bs.indexOf(":") !== -1 && (bs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return bs;
                }
            } catch (e4) {}
        }
        var ets = ddBossNoPvpNormalizeEntityId(rawEt);
        if (ets && ets.indexOf(":") !== -1) return ets;
    }
    try {
        var norm = ddBossNoPvpNormalizeEntityId(ent.type);
        if (norm && norm.indexOf(":") !== -1) return norm;
    } catch (e5) {}
    return "";
}

function ddBossNoPvpGetDim(level) {
    if (!level) return "";
    try {
        if (typeof level.kjs$getDimension === "function") {
            var d = level.kjs$getDimension();
            if (d != null) return String(d);
        }
    } catch (e1) {}
    try {
        if (typeof level.m_46472_ === "function") {
            var rk = level.m_46472_();
            if (rk != null) {
                if (typeof rk.m_135782_ === "function") return String(rk.m_135782_());
                if (typeof rk.location === "function") return String(rk.location());
                return String(rk);
            }
        }
    } catch (e2) {}
    try {
        if (level.dimension != null) return String(level.dimension);
    } catch (e3) {}
    return "";
}

function ddBossNoPvpGetUuid(ent) {
    if (!ent) return "";
    try {
        if (typeof ent.m_20148_ === "function") return String(ent.m_20148_());
    } catch (e1) {}
    try {
        if (typeof ent.getUUID === "function") return String(ent.getUUID());
    } catch (e2) {}
    try {
        if (ent.uuid != null) return String(ent.uuid);
    } catch (e3) {}
    return "";
}

function ddBossNoPvpGetCoord(ent, key, srgFn, mojFn) {
    try {
        if (typeof ent[srgFn] === "function") {
            var v1 = Number(ent[srgFn]());
            if (!isNaN(v1)) return v1;
        }
    } catch (e1) {}
    try {
        if (mojFn && typeof ent[mojFn] === "function") {
            var v2 = Number(ent[mojFn]());
            if (!isNaN(v2)) return v2;
        }
    } catch (e2) {}
    try {
        if (ent[key] != null) {
            var v3 = Number(ent[key]);
            if (!isNaN(v3)) return v3;
        }
    } catch (e3) {}
    return 0;
}

function ddBossNoPvpIsAlive(ent) {
    if (!ent) return false;
    try {
        if (typeof ent.m_6084_ === "function") return Boolean(ent.m_6084_());
    } catch (e1) {}
    try {
        if (typeof ent.isAlive === "function") return Boolean(ent.isAlive());
    } catch (e2) {}
    return true;
}

function ddBossNoPvpIsPlayer(ent) {
    if (!ent) return false;
    try {
        if (typeof ent.kjs$isPlayer === "function") return Boolean(ent.kjs$isPlayer());
    } catch (e0) {}
    try {
        if (typeof ent.isPlayer === "function") return Boolean(ent.isPlayer());
    } catch (e1) {}
    return ddBossNoPvpGetEntityId(ent) === "minecraft:player";
}

function ddBossNoPvpGetPlayerName(ent) {
    if (!ent) return "?";
    try {
        if (typeof ent.getScoreboardName === "function") return String(ent.getScoreboardName());
    } catch (e1) {}
    try {
        if (typeof ent.m_6302_ === "function") return String(ent.m_6302_());
    } catch (e2) {}
    try {
        if (ent.username != null) return String(ent.username);
    } catch (e3) {}
    return "?";
}

function ddBossNoPvpResolveAttacker(source) {
    if (!source) return null;
    var attacker = null;
    try {
        if (typeof source.m_7639_ === "function") attacker = source.m_7639_();
    } catch (e1) {}
    if (!attacker) {
        try {
            if (typeof source.getEntity === "function") attacker = source.getEntity();
        } catch (e2) {}
    }
    if (!attacker) {
        try { if (source.actual) attacker = source.actual; } catch (e3) {}
    }
    if (!attacker) {
        try { if (source.player) attacker = source.player; } catch (e4) {}
    }
    if (!attacker) {
        try {
            if (typeof source.m_7640_ === "function") attacker = source.m_7640_();
        } catch (e5) {}
    }
    if (!attacker) {
        try {
            if (typeof source.getDirectEntity === "function") attacker = source.getDirectEntity();
        } catch (e6) {}
    }
    if (!attacker) {
        try { if (source.immediate) attacker = source.immediate; } catch (e7) {}
    }
    return attacker;
}

function ddBossNoPvpQueryEntities(level, box) {
    var list = null;
    var method = "";
    try {
        if (typeof level.m_45933_ === "function") {
            list = level.m_45933_(null, box);
            method = "m_45933_";
        }
    } catch (e1) {}
    if (list == null) {
        try {
            if (typeof level.getEntities === "function") {
                list = level.getEntities(null, box);
                method = "getEntities";
            }
        } catch (e2) {}
    }
    if (list == null) {
        try {
            if (typeof level.kjs$getEntitiesWithin === "function") {
                list = level.kjs$getEntitiesWithin(box);
                method = "kjs$getEntitiesWithin";
            }
        } catch (e3) {}
    }
    if (list == null) {
        try {
            if (typeof level.getEntitiesWithin === "function") {
                list = level.getEntitiesWithin(box);
                method = "getEntitiesWithin";
            }
        } catch (e4) {}
    }
    if (method) ddBossNoPvpLastScanMethod = method;
    return { list: list, method: method };
}

function ddBossNoPvpScanNear(level, centerEnt, collectAll) {
    var aabbCls = ddBossNoPvpGetAabbCls();
    var res = { hasBoss: false, bossId: "", bosses: [], samples: [], count: 0, method: "", listClass: "", elem0: "", cx: 0, cy: 0, cz: 0, err: null, firstErr: "" };
    if (!level || !centerEnt || !aabbCls) return res;

    var cx = ddBossNoPvpGetCoord(centerEnt, "x", "m_20185_", "getX");
    var cy = ddBossNoPvpGetCoord(centerEnt, "y", "m_20186_", "getY");
    var cz = ddBossNoPvpGetCoord(centerEnt, "z", "m_20189_", "getZ");
    res.cx = Math.round(cx);
    res.cy = Math.round(cy);
    res.cz = Math.round(cz);
    var r = DD_BOSS_NO_PVP_RADIUS;
    var rSq = r * r;

    try {
        var box = new aabbCls(cx - r, cy - r, cz - r, cx + r, cy + r, cz + r);
        var q = ddBossNoPvpQueryEntities(level, box);
        res.method = q.method;
        var list = q.list;
        if (list == null) {
            if (!ddBossNoPvpScanWarned) {
                ddBossNoPvpScanWarned = true;
                console.warn("[DOOMSDAY-BOSSPVP] Khong the quet entity quanh nguoi choi (level entity query tra ve null).");
            }
            return res;
        }
        try {
            if (typeof list.getClass === "function") res.listClass = String(list.getClass().getSimpleName());
        } catch (lcErr) {}
        var count = 0;
        try {
            if (typeof list.size === "function") count = Number(list.size());
            else if (list.length != null) count = Number(list.length);
        } catch (szErr) { res.firstErr = "size:" + szErr; }
        res.count = count;
        var getFn = (typeof list.get === "function");
        for (var i = 0; i < count; i++) {
            var e = null;
            try { e = getFn ? list.get(i) : list[i]; } catch (gErr) { if (!res.firstErr) res.firstErr = "get:" + gErr; continue; }
            if (!e) {
                if (collectAll && i === 0) res.elem0 = "NULL";
                continue;
            }
            if (collectAll && !res.elem0) {
                var rawT = "";
                try { rawT = String(e.type); } catch (rtErr) { rawT = "err:" + rtErr; }
                res.elem0 = "rawType=" + rawT + " hasKjsGetType=" + (typeof e.kjs$getType) + " hasGetType=" + (typeof e.getType) + " hasM6095=" + (typeof e.m_6095_);
            }
            var eid = ddBossNoPvpGetEntityId(e);
            var alive = ddBossNoPvpIsAlive(e);
            var ex = ddBossNoPvpGetCoord(e, "x", "m_20185_", "getX");
            var ey = ddBossNoPvpGetCoord(e, "y", "m_20186_", "getY");
            var ez = ddBossNoPvpGetCoord(e, "z", "m_20189_", "getZ");
            var dx = ex - cx;
            var dy = ey - cy;
            var dz = ez - cz;
            var distSq = dx * dx + dy * dy + dz * dz;
            if (collectAll && res.samples.length < 12 && eid !== "minecraft:item") {
                var shortPos = "(" + Math.round(ex) + "," + Math.round(ey) + "," + Math.round(ez) + ")";
                res.samples.push((eid || "EMPTY") + ":" + (alive ? "A" : "D") + ":" + Math.round(Math.sqrt(distSq)) + "m@" + shortPos);
            }
            if (!eid || !DD_BOSS_NO_PVP_ENTITIES[eid]) continue;
            if (!alive) continue;

            if (distSq <= rSq) {
                if (!res.hasBoss) {
                    res.hasBoss = true;
                    res.bossId = eid;
                }
                if (collectAll) {
                    res.bosses.push(eid + " (" + Math.round(Math.sqrt(distSq)) + "m)");
                } else {
                    break;
                }
            }
        }
    } catch (scanErr) {
        res.err = scanErr;
        console.warn("[DOOMSDAY-BOSSPVP] Scan error: " + scanErr);
    }
    return res;
}

function ddBossNoPvpHasBossNear(level, centerEnt) {
    var uuid = ddBossNoPvpGetUuid(centerEnt);
    var now = Date.now();
    if (uuid && ddBossNoPvpCache[uuid] && (now - ddBossNoPvpCache[uuid].ts) < 500) {
        return ddBossNoPvpCache[uuid];
    }
    var scan = ddBossNoPvpScanNear(level, centerEnt, false);
    var entry = { ts: now, bossId: scan.bossId || "", method: scan.method || "", count: scan.count || 0, cx: scan.cx, cy: scan.cy, cz: scan.cz };
    if (uuid && !scan.err && scan.method) {
        ddBossNoPvpCache[uuid] = entry;
    }
    return entry;
}

var DD_GLOBAL_PVP_KEY = "doomsday_global_pvp_enabled";
var DD_GLOBAL_PVP_ENABLED = true; // mirror trong RAM cho truy cập cực nhanh mỗi đòn đánh
var ddGlobalPvpLastNotify = {};

function ddBossNoPvpGetServer(victim, attacker) {
    try { if (victim && victim.server) return victim.server; } catch (e1) {}
    try { if (attacker && attacker.server) return attacker.server; } catch (e2) {}
    try { if (victim && typeof victim.m_20194_ === "function") return victim.m_20194_(); } catch (e3) {}
    try { if (attacker && typeof attacker.m_20194_ === "function") return attacker.m_20194_(); } catch (e4) {}
    try { if (victim && typeof victim.getServer === "function") return victim.getServer(); } catch (e5) {}
    try { if (attacker && typeof attacker.getServer === "function") return attacker.getServer(); } catch (e6) {}
    return null;
}

function ddBossNoPvpReadGlobalPvp(srv) {
    if (!srv) return DD_GLOBAL_PVP_ENABLED;
    try {
        if (srv.persistentData && srv.persistentData.contains(DD_GLOBAL_PVP_KEY)) {
            DD_GLOBAL_PVP_ENABLED = Boolean(srv.persistentData.getBoolean(DD_GLOBAL_PVP_KEY));
        }
    } catch (e) {}
    return DD_GLOBAL_PVP_ENABLED;
}

function ddBossNoPvpSetVanillaPvp(srv, enabled) {
    if (!srv) return "no-server";
    try {
        if (typeof srv.setPvpAllowed === "function") {
            srv.setPvpAllowed(Boolean(enabled));
            return "setPvpAllowed";
        }
    } catch (e1) {}
    return "event-only";
}

function ddBossNoPvpGetVanillaPvp(srv) {
    if (!srv) return "?";
    try {
        if (typeof srv.isPvpAllowed === "function") return String(Boolean(srv.isPvpAllowed()));
    } catch (e1) {}
    try {
        if (typeof srv.m_129799_ === "function") return String(Boolean(srv.m_129799_()));
    } catch (e2) {}
    return "?";
}

function ddBossNoPvpApplyGlobal(srv, enabled, broadcast) {
    var flag = Boolean(enabled);
    DD_GLOBAL_PVP_ENABLED = flag;
    if (srv) {
        try {
            if (srv.persistentData) {
                srv.persistentData.putBoolean(DD_GLOBAL_PVP_KEY, flag);
            }
        } catch (e) {}
    }
    var vanillaMode = ddBossNoPvpSetVanillaPvp(srv, flag);
    console.info("[DOOMSDAY-PVP] Global PvP = " + (flag ? "ON" : "OFF") + " (vanilla=" + vanillaMode + ", isPvpAllowed=" + ddBossNoPvpGetVanillaPvp(srv) + ").");
    if (broadcast && srv) {
        var json = flag
            ? JSON.stringify([{ text: "⚔ ", color: "green", bold: true }, { text: "PvP toàn server đã được BẬT lại!", color: "green" }])
            : JSON.stringify([{ text: "🛡 ", color: "gold", bold: true }, { text: "PvP toàn server đã TẮT — mọi người không thể gây sát thương lên nhau.", color: "yellow" }]);
        try { srv.runCommandSilent("tellraw @a " + json); } catch (bErr) {}
    }
    return vanillaMode;
}

function ddBossNoPvpNotifyGlobalOff(attacker) {
    try {
        var uuid = ddBossNoPvpGetUuid(attacker);
        var now = Date.now();
        if (!uuid || !ddGlobalPvpLastNotify[uuid] || (now - ddGlobalPvpLastNotify[uuid]) >= DD_BOSS_NO_PVP_NOTIFY_MS) {
            if (uuid) ddGlobalPvpLastNotify[uuid] = now;
            if (typeof attacker.displayClientMessage === "function") {
                attacker.displayClientMessage(Text.yellow("🛡 PvP toàn server đang TẮT!"), true);
            }
        }
    } catch (e) {}
}

ServerEvents.loaded(function (event) {
    var srv = event.server;
    if (!srv) return;
    var enabled = ddBossNoPvpReadGlobalPvp(srv);
    var mode = ddBossNoPvpSetVanillaPvp(srv, enabled);
    console.info("[DOOMSDAY-PVP] Loaded global PvP = " + (enabled ? "ON" : "OFF") + " (vanilla=" + mode + ", isPvpAllowed=" + ddBossNoPvpGetVanillaPvp(srv) + ").");
});

function ddBossNoPvpNotify(attacker, victim, bossId) {
    try {
        var uuid = ddBossNoPvpGetUuid(attacker);
        var now = Date.now();
        if (!uuid || !ddBossNoPvpLastNotify[uuid] || (now - ddBossNoPvpLastNotify[uuid]) >= DD_BOSS_NO_PVP_NOTIFY_MS) {
            if (uuid) ddBossNoPvpLastNotify[uuid] = now;
            if (typeof attacker.displayClientMessage === "function") {
                attacker.displayClientMessage(Text.gold("⚔ Đang đánh Boss — tạm tắt PvP để tránh đánh nhầm đồng đội!"), true);
            }
        }
        var logKey = uuid || ddBossNoPvpGetPlayerName(attacker);
        if (!ddBossNoPvpLastLog[logKey] || (now - ddBossNoPvpLastLog[logKey]) >= 10000) {
            ddBossNoPvpLastLog[logKey] = now;
            console.info("[DOOMSDAY-BOSSPVP] Blocked PvP: " + ddBossNoPvpGetPlayerName(attacker) + " -> " + ddBossNoPvpGetPlayerName(victim) + " (near " + bossId + ", method=" + ddBossNoPvpLastScanMethod + ").");
        }
    } catch (e) {}
}

global.doomsdayOnBossNoPvpAttack = function (event) {
    // Chặn tuyệt đối sát thương từ phép sự kiện mỗi giờ (Silent Gate / Supernova / I Am Atomic) lên người chơi
    try {
        if (typeof global !== "undefined" && global && global.doomsdayOnEventSpellAttack) {
            if (global.doomsdayOnEventSpellAttack(event)) return;
        }
    } catch (evSpellErr) {}
    // Kiểm tra khóa boss công trình chưa đến nhiệm vụ trước (từ doomsday_boss_lock.js)
    try {
        if (typeof global !== "undefined" && global && global.doomsdayOnBossLockAttack) {
            if (global.doomsdayOnBossLockAttack(event)) return;
        }
    } catch (lockErr) {}
    if (!DD_BOSS_NO_PVP_ENABLED || !event) return;
    // Kích hoạt Maid phản công sớm ở tầng LivingAttackEvent khi Maid bị người chơi khác đánh
    try {
        if (typeof global !== "undefined" && global && global.doomsdayOnMaidDirectAttack) {
            global.doomsdayOnMaidDirectAttack(event);
        }
    } catch (maidAtkErr) {}
    try {
        var victim = (typeof event.getEntity === "function") ? event.getEntity() : event.entity;
        if (!victim || !ddBossNoPvpIsPlayer(victim)) return;

        var level = (typeof victim.getLevel === "function") ? victim.getLevel() : ((typeof victim.m_9236_ === "function") ? victim.m_9236_() : victim.level);
        if (!level || (typeof level.isClientSide === "function" && level.isClientSide()) || (typeof level.m_5776_ === "function" && level.m_5776_())) return;

        var source = (typeof event.getSource === "function") ? event.getSource() : event.source;
        var attacker = ddBossNoPvpResolveAttacker(source);
        if (!attacker || !ddBossNoPvpIsPlayer(attacker)) return;

        // Không chặn tự gây sát thương cho chính mình (Bloodlust, Unequal Exchange, Ender Pearl...)
        var vUuid = ddBossNoPvpGetUuid(victim);
        var aUuid = ddBossNoPvpGetUuid(attacker);
        if (vUuid && aUuid && vUuid === aUuid) return;

        // Tắt PvP toàn server (lệnh /pvp off)
        var srv = ddBossNoPvpGetServer(victim, attacker);
        if (!ddBossNoPvpReadGlobalPvp(srv)) {
            if (typeof event.setCanceled === "function") {
                event.setCanceled(true);
            } else if (typeof event.cancel === "function") {
                event.cancel();
            }
            ddBossNoPvpNotifyGlobalOff(attacker);
            return;
        }

        // Kiểm tra boss còn sống trong bán kính 64 block quanh nạn nhân hoặc người đánh
        var scanInfo = ddBossNoPvpHasBossNear(level, victim);
        var bossId = scanInfo ? scanInfo.bossId : "";
        if (!bossId) {
            var vx = ddBossNoPvpGetCoord(victim, "x", "m_20185_", "getX");
            var vz = ddBossNoPvpGetCoord(victim, "z", "m_20189_", "getZ");
            var ax = ddBossNoPvpGetCoord(attacker, "x", "m_20185_", "getX");
            var az = ddBossNoPvpGetCoord(attacker, "z", "m_20189_", "getZ");
            if ((ax - vx) * (ax - vx) + (az - vz) * (az - vz) > 256) {
                var aLevel = (typeof attacker.getLevel === "function") ? attacker.getLevel() : ((typeof attacker.m_9236_ === "function") ? attacker.m_9236_() : attacker.level);
                if (aLevel && ddBossNoPvpGetDim(aLevel) === ddBossNoPvpGetDim(level)) {
                    var scanInfo2 = ddBossNoPvpHasBossNear(aLevel, attacker);
                    if (scanInfo2 && scanInfo2.bossId) {
                        bossId = scanInfo2.bossId;
                        scanInfo = scanInfo2;
                    }
                }
            }
        }

        if (bossId) {
            if (typeof event.setCanceled === "function") {
                event.setCanceled(true);
            } else if (typeof event.cancel === "function") {
                event.cancel();
            }
            ddBossNoPvpNotify(attacker, victim, bossId);
        } else {
            // PvP hợp lệ (không tắt PvP & không gần Boss): gọi Maid của cả 2 bên vào bảo vệ/hỗ trợ chủ
            try {
                if (typeof global !== "undefined" && global && global.doomsdayOnPlayerPvpForMaids) {
                    global.doomsdayOnPlayerPvpForMaids(attacker, victim, level, srv);
                }
            } catch (maidPvpErr) {}
            if (DD_BOSS_NO_PVP_DEBUG) {
                var dbgKey = aUuid || ddBossNoPvpGetPlayerName(attacker);
                var dbgNow = Date.now();
                if (!ddBossNoPvpLastDbg[dbgKey] || (dbgNow - ddBossNoPvpLastDbg[dbgKey]) >= 5000) {
                    ddBossNoPvpLastDbg[dbgKey] = dbgNow;
                    var fullDbg = ddBossNoPvpScanNear(level, victim, true);
                    console.info("[DOOMSDAY-BOSSPVP-DBG] Allow PvP: " + ddBossNoPvpGetPlayerName(attacker) + " -> " + ddBossNoPvpGetPlayerName(victim)
                        + " pos=(" + fullDbg.cx + "," + fullDbg.cy + "," + fullDbg.cz + ")"
                        + " dim=" + ddBossNoPvpGetDim(level)
                        + " method=" + (fullDbg.method || "NONE")
                        + " scanned=" + fullDbg.count
                        + " bosses=[" + fullDbg.bosses.join(", ") + "]"
                        + " sample=[" + fullDbg.samples.join(", ") + "]");
                }
            }
        }
    } catch (err) {
        console.warn("[DOOMSDAY-BOSSPVP] Error: " + err);
    }
};

// Lệnh OP quản lý PvP toàn server: /pvp off | on | status
// và lệnh kiểm tra chống PvP khi đánh Boss: /bosspvp status | on | off
ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    function sendPvpStatus(ctx) {
        var srv = ctx.source.server;
        var gOn = ddBossNoPvpReadGlobalPvp(srv);
        var vOn = ddBossNoPvpGetVanillaPvp(srv);
        var msg = (gOn ? "ĐANG BẬT" : "ĐANG TẮT")
            + " | vanilla=" + vOn
            + " | bossAntiPvP=" + (DD_BOSS_NO_PVP_ENABLED ? "BẬT" : "TẮT")
            + " (dùng /pvp off | /pvp on)";
        ctx.source.sendSuccess(Text.gold("✦ PvP toàn server: ").append(Text.white(msg)), false);
        return 1;
    }
    event.register(
        Commands.literal("pvp")
            .requires(function (src) { return src.hasPermission(2); })
            .executes(sendPvpStatus)
            .then(Commands.literal("off").executes(function (ctx) {
                var mode = ddBossNoPvpApplyGlobal(ctx.source.server, false, true);
                ctx.source.sendSuccess(Text.green("🛡 ĐÃ TẮT PvP toàn server (lưu vĩnh viễn qua restart, mode=" + mode + "). Vẫn đánh quái & boss bình thường!"), false);
                return 1;
            }))
            .then(Commands.literal("on").executes(function (ctx) {
                var mode = ddBossNoPvpApplyGlobal(ctx.source.server, true, true);
                ctx.source.sendSuccess(Text.yellow("⚔ ĐÃ BẬT lại PvP toàn server (mode=" + mode + ")."), false);
                return 1;
            }))
            .then(Commands.literal("status").executes(sendPvpStatus))
    );
    event.register(
        Commands.literal("bosspvp")
            .requires(function (src) { return src.hasPermission(2); })
            .then(Commands.literal("on").executes(function (ctx) {
                DD_BOSS_NO_PVP_ENABLED = true;
                ddBossNoPvpCache = {};
                ctx.source.sendSuccess(Text.green("⚔ ĐÃ BẬT chống PvP khi đánh Boss (bán kính " + DD_BOSS_NO_PVP_RADIUS + " block)."), false);
                return 1;
            }))
            .then(Commands.literal("off").executes(function (ctx) {
                DD_BOSS_NO_PVP_ENABLED = false;
                ctx.source.sendSuccess(Text.yellow("⚔ ĐÃ TẮT chống PvP khi đánh Boss."), false);
                return 1;
            }))
            .then(Commands.literal("status").executes(function (ctx) {
                var pl = null;
                try { pl = ctx.source.player; } catch (e) {}
                if (!pl) {
                    ctx.source.sendSuccess(Text.gold("✦ Boss Anti-PvP: " + (DD_BOSS_NO_PVP_ENABLED ? "ĐANG BẬT" : "ĐANG TẮT") + " | radius=" + DD_BOSS_NO_PVP_RADIUS + " | lastMethod=" + (ddBossNoPvpLastScanMethod || "chưa gọi")), false);
                    return 1;
                }
                var lvl = (typeof pl.getLevel === "function") ? pl.getLevel() : pl.level;
                var scan = ddBossNoPvpScanNear(lvl, pl, true);
                var msg = (DD_BOSS_NO_PVP_ENABLED ? "ĐANG BẬT" : "ĐANG TẮT")
                    + " | v2 pos=(" + scan.cx + "," + scan.cy + "," + scan.cz + ")"
                    + " | method=" + (scan.method || "NONE")
                    + " | list=" + (scan.listClass || "?")
                    + " | scanned=" + scan.count
                    + " | bossGần=" + (scan.bosses.length > 0 ? scan.bosses.join(", ") : "không có")
                    + " | PvP=" + (scan.hasBoss && DD_BOSS_NO_PVP_ENABLED ? "ĐANG CHẶN" : "bình thường");
                console.info("[DOOMSDAY-BOSSPVP-CMD] " + msg + " | elem0=" + scan.elem0 + " | firstErr=" + scan.firstErr + " | sample=[" + scan.samples.join(", ") + "]");
                ctx.source.sendSuccess(Text.gold("✦ Boss Anti-PvP: ").append(Text.white(msg)), false);
                return 1;
            }))
    );
});

console.info("[DOOMSDAY-BOSSPVP] Boss-fight anti-PvP loaded (radius=" + DD_BOSS_NO_PVP_RADIUS + " blocks).");
