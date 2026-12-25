// priority: 8
// MODDOOMSDAY — Luật khóa triệu hồi Boss Nhánh Chính theo tiến độ Cốt Truyện
// - Dựa trực tiếp trên server.persistentData.getCompound("doomsday_progress") (chung với doomsday_guide_hud.js & FTB Quests).
// - Boss triệu hồi: hủy ngay khi summon (EntityEvents.spawned) + chặn bấm vật phẩm/khối triệu hồi trước để không mất đồ.
// - Boss sinh sẵn trong công trình (Chaos Spawner, Dead King, Concierge, Conjunctivius, Ender Dragon, Pyro Knight,
//   High Priest, Old Champion, Decaying King, Big Chungus, Merlin, Circe, Gundalf): KHÔNG xóa entity khi sinh chunk
//   (tránh làm hỏng dungeon / The End / hợp thể Gundalf), thay vào đó chặn sát thương của người chơi cho tới khi mở khóa.
// - Boss phụ ngoài nhánh chính KHÔNG bị khóa.
// - Người chơi ở chế độ Sáng Tạo (Creative) được bỏ qua để OP test.
// - Lệnh OP: /khoaboss status | on | off

var DD_BL_ENABLED = true;
var DD_BL_NOTIFY_RADIUS = 80;
var DD_BL_NOTIFY_COOLDOWN_MS = 3000;
var ddBlLastNotify = {};
var ddBlRegTried = false;
var ddBlEntityReg = null;
var ddBlBirTried = false;
var ddBlBirEntityType = null;

function ddBlNormalizeEntityId(raw) {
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

function ddBlGetEntityReg() {
    if (ddBlRegTried) return ddBlEntityReg;
    ddBlRegTried = true;
    try {
        var regCls = (typeof Java.tryLoadClass === "function")
            ? Java.tryLoadClass("dev.latvian.mods.kubejs.registry.RegistryInfo")
            : Java.loadClass("dev.latvian.mods.kubejs.registry.RegistryInfo");
        if (regCls != null) ddBlEntityReg = regCls.ENTITY_TYPE;
    } catch (e) {
        ddBlEntityReg = null;
    }
    return ddBlEntityReg;
}

function ddBlGetBirEntityType() {
    if (ddBlBirTried) return ddBlBirEntityType;
    ddBlBirTried = true;
    try {
        var birCls = (typeof Java.tryLoadClass === "function")
            ? Java.tryLoadClass("net.minecraft.core.registries.BuiltInRegistries")
            : Java.loadClass("net.minecraft.core.registries.BuiltInRegistries");
        if (birCls != null) ddBlBirEntityType = birCls.f_256780_ || birCls.ENTITY_TYPE || null;
    } catch (e) {
        ddBlBirEntityType = null;
    }
    return ddBlBirEntityType;
}

function ddBlGetEntityId(ent) {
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
        var regInfo = ddBlGetEntityReg();
        if (regInfo != null) {
            try {
                var rl = regInfo.getId(et);
                if (rl != null) {
                    var rs = String(rl);
                    if (rs && rs.indexOf(":") !== -1 && (rs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return rs;
                }
            } catch (e3) {}
        }
        var bir = ddBlGetBirEntityType();
        if (bir != null) {
            try {
                var brl = (typeof bir.m_7981_ === "function") ? bir.m_7981_(et) : bir.getKey(et);
                if (brl != null) {
                    var bs = String(brl);
                    if (bs && bs.indexOf(":") !== -1 && (bs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return bs;
                }
            } catch (e4) {}
        }
        var ets = ddBlNormalizeEntityId(rawEt);
        if (ets && ets.indexOf(":") !== -1) return ets;
    }
    try {
        var norm = ddBlNormalizeEntityId(ent.type);
        if (norm && norm.indexOf(":") !== -1) return norm;
    } catch (e5) {}
    return "";
}

function ddBlIsPlayer(ent) {
    if (!ent) return false;
    try {
        if (typeof ent.kjs$isPlayer === "function") return Boolean(ent.kjs$isPlayer());
    } catch (e0) {}
    try {
        if (typeof ent.isPlayer === "function") return Boolean(ent.isPlayer());
    } catch (e1) {}
    return ddBlGetEntityId(ent) === "minecraft:player";
}

function ddBlGetDim(level) {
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

// Tên tiếng Việt ngắn gọn của từng mốc cốt truyện để báo rõ cần hạ con nào trước
var DD_BL_KEY_NAMES = {
    "q01_start": "Khởi đầu cốt truyện",
    "q02_bellringer": "Bellringer",
    "q03_swampjaw": "Swampjaw",
    "q04_chaos_spawner": "Chaos Spawner",
    "q05_dead_king": "Dead King",
    "q06_lich": "Corrupted Lich",
    "q15_concierge": "The Concierge",
    "q16_conjunctivius": "Conjunctivius",
    "q17_gob": "Gob",
    "q18_super_sniffer": "Super Sniffer",
    "q20_wither": "The Wither",
    "q21_trial_guardian": "Trial Guardian",
    "q35_dragon": "Ender Dragon",
    "q40_pyro_knight": "Pyro Knight",
    "q41_high_priest": "High Priest",
    "q42_sunleia": "Sunleia",
    "q43_kamath": "Kamath",
    "q46_old_champion": "Old Champion",
    "q47_returning_knight": "Returning Knight",
    "q48_decaying_king": "Decaying King",
    "q49_moonknight": "Fallen Icon",
    "q50_big_chungus": "Big Chungus",
    "q51_day_stalker": "Day Stalker",
    "q52_night_prowler": "Night Prowler",
    "q53_chaos_monarch": "Chaos Monarch",
    "q54_merlin": "Enchanter Merlin",
    "q55_circe": "Sorceress Circe",
    "q56_gundalf": "Archmage Gundalf",
    "q57_ultra_sniffer": "Ultra Sniffer",
    "q59_morphegor": "Morphegor",
    "q60_valamon": "Valamon",
    "q61_gomoria": "Gomoria",
    "q62_baal": "Baal",
    "q63_gargamaw": "Gargamaw",
    "q67_dead_god": "Dead Soul"
};

// Danh sách luật khóa đúng theo dependencies của doomsday_storyline.snbt
// mode: "spawn" (hủy triệu hồi) | "damage" (giữ entity công trình, chặn người chơi gây sát thương)
var DD_BL_RULES = {
    // Chặng 1: Mặt Đất (Bellringer q02 mở sẵn ngay từ đầu)
    "meetyourfight:swampjaw":             { name: "Swampjaw",         mode: "spawn",  req: ["q02_bellringer"] },
    "dungeonnowloading:chaos_spawner":    { name: "Chaos Spawner",    mode: "damage", req: ["q03_swampjaw"] },
    "irons_spellbooks:dead_king":         { name: "Dead King",        mode: "damage", req: ["q04_chaos_spawner"] },
    "graveyard:lich":                     { name: "Corrupted Lich",   mode: "spawn",  req: ["q05_dead_king"] },

    // Chặng 2: Minecells & Terramity I
    "minecells:concierge":                { name: "The Concierge",    mode: "damage", req: ["q06_lich"] },
    "minecells:conjunctivius":            { name: "Conjunctivius",    mode: "damage", req: ["q15_concierge"] },
    "terramity:gob":                      { name: "Gob",              mode: "spawn",  req: ["q16_conjunctivius"] },
    "terramity:super_sniffer":            { name: "Super Sniffer",    mode: "spawn",  req: ["q17_gob"] },

    // Chặng 3: Nether & Trial Spire
    "minecraft:wither":                   { name: "The Wither",       mode: "spawn",  req: ["q18_super_sniffer"] },
    "terramity:trial_guardian":           { name: "Trial Guardian",   mode: "spawn",  req: ["q20_wither"] },

    // Chặng 4: The End
    "minecraft:ender_dragon":             { name: "Ender Dragon",     mode: "damage", req: ["q21_trial_guardian"] },

    // Chặng 5A: Dungeons & Combat (mở sau Ender Dragon)
    "dungeons_and_combat:pyro_knight":    { name: "Pyro Knight",      mode: "damage", req: ["q35_dragon"] },
    "dungeons_and_combat:high_priest":    { name: "High Priest",      mode: "damage", req: ["q40_pyro_knight"] },
    "dungeons_and_combat:sunleia":        { name: "Sunleia",          mode: "spawn",  req: ["q41_high_priest"] },
    "dungeons_and_combat:kamath":         { name: "Kamath",           mode: "spawn",  req: ["q42_sunleia"] },

    // Chặng 5B: Marium's Soulslike (mở sau Ender Dragon)
    "soulsweapons:draugr_boss":           { name: "Old Champion",     mode: "damage", req: ["q35_dragon"] },
    "soulsweapons:returning_knight":      { name: "Returning Knight", mode: "spawn",  req: ["q46_old_champion"] },
    "soulsweapons:accursed_lord_boss":    { name: "Decaying King",    mode: "damage", req: ["q47_returning_knight"] },
    "soulsweapons:moonknight":            { name: "Fallen Icon",      mode: "spawn",  req: ["q48_decaying_king"] },
    "soulsweapons:big_chungus":           { name: "Big Chungus",      mode: "damage", req: ["q49_moonknight"] },
    "soulsweapons:day_stalker":           { name: "Day Stalker",      mode: "spawn",  req: ["q50_big_chungus"] },
    "soulsweapons:night_prowler":         { name: "Night Prowler",    mode: "spawn",  req: ["q50_big_chungus"] },
    "soulsweapons:chaos_monarch":         { name: "Chaos Monarch",    mode: "spawn",  req: ["q51_day_stalker", "q52_night_prowler"] },

    // Chặng 5C: Terramity III (mở sau Ender Dragon)
    "terramity:enchanter_merlin":         { name: "Enchanter Merlin", mode: "damage", req: ["q35_dragon"] },
    "terramity:sorceress_circe":          { name: "Sorceress Circe",  mode: "damage", req: ["q35_dragon"] },
    "terramity:gundalf":                  { name: "Archmage Gundalf", mode: "damage", req: ["q54_merlin", "q55_circe"] },
    "terramity:ultra_sniffer":            { name: "Ultra Sniffer",    mode: "spawn",  req: ["q56_gundalf"] },

    // Chặng 6: Macabre + Trùm Cuối (mở sau khi phá đủ 3 ổ khóa 5A, 5B, 5C)
    "macabre:morphegor":                  { name: "Morphegor",        mode: "spawn",  req: ["q43_kamath", "q53_chaos_monarch", "q57_ultra_sniffer"] },
    "macabre:morphegor_split":            { name: "Morphegor",        mode: "spawn",  req: ["q43_kamath", "q53_chaos_monarch", "q57_ultra_sniffer"] },
    "macabre:valamon":                    { name: "Valamon",          mode: "spawn",  req: ["q59_morphegor"] },
    "macabre:gomoria":                    { name: "Gomoria",          mode: "spawn",  req: ["q60_valamon"] },
    "macabre:baal":                       { name: "Baal",             mode: "spawn",  req: ["q61_gomoria"] },
    "macabre:gargamaw":                   { name: "Gargamaw",         mode: "spawn",  req: ["q62_baal"] },
    "macabre:dead_god":                   { name: "Dead Soul",        mode: "spawn",  req: ["q63_gargamaw"] }
};

// Chặn bấm vật phẩm triệu hồi trước để tránh mất đồ oan
var DD_BL_ITEM_LOCKS = {
    "meetyourfight:fossil_bait":          { name: "Swampjaw",         req: ["q02_bellringer"] },
    "terramity:spire_key":                { name: "Trial Guardian",   req: ["q20_wither"] },
    "soulsweapons:lost_soul":             { name: "Returning Knight", req: ["q46_old_champion"] },
    "soulsweapons:essence_of_eventide":   { name: "Fallen Icon",      req: ["q48_decaying_king"] },
    "soulsweapons:chaos_orb":             { name: "Song Thần Ngày Đêm", req: ["q50_big_chungus"] },
    "macabre:sacrificial_dirk":           { name: "Macabre (Morphegor)", req: ["q43_kamath", "q53_chaos_monarch", "q57_ultra_sniffer"] },
    "macabre:perturbation":               { name: "Dead Soul",        req: ["q63_gargamaw"] }
};

// Chặn bấm khối triệu hồi / bàn tế trước để tránh mất vật phẩm hoặc kích hoạt sớm
var DD_BL_BLOCK_LOCKS = {
    "terramity:golden_gnome_statue":      { name: "Gob",              req: ["q16_conjunctivius"] },
    "terramity:spire_keyhole":            { name: "Trial Guardian",   req: ["q20_wither"] },
    "dungeons_and_combat:sunleia_light":  { name: "Sunleia",          req: ["q41_high_priest"] },
    "dungeons_and_combat:champion_brazier": { name: "Kamath",         req: ["q42_sunleia"] }
};

function ddBlIsEnabled(server) {
    if (!DD_BL_ENABLED) return false;
    if (!server) return true;
    try {
        if (server.persistentData.contains("doomsday_boss_lock_enabled")) {
            return Boolean(server.persistentData.getBoolean("doomsday_boss_lock_enabled"));
        }
    } catch (e) {}
    return true;
}

function ddBlGetMissing(server, reqKeys) {
    var missing = [];
    if (!server || !reqKeys || reqKeys.length === 0) return missing;
    var prog = null;
    try {
        if (!server.persistentData.contains("doomsday_progress")) {
            server.persistentData.put("doomsday_progress", {});
        }
        prog = server.persistentData.getCompound("doomsday_progress");
    } catch (e) {
        return missing;
    }
    for (var i = 0; i < reqKeys.length; i++) {
        var k = reqKeys[i];
        var done = false;
        try { done = Boolean(prog.getBoolean(k)); } catch (e2) { done = false; }
        if (!done) {
            missing.push(DD_BL_KEY_NAMES[k] || k);
        }
    }
    return missing;
}

function ddBlCanNotify(key) {
    var now = Date.now();
    var last = ddBlLastNotify[key] || 0;
    if (now - last < DD_BL_NOTIFY_COOLDOWN_MS) return false;
    ddBlLastNotify[key] = now;
    return true;
}

function ddBlNotifyPlayer(player, bossName, missingList, isDamageBlock) {
    try {
        var uname = String(player.username || "");
        if (!uname || !ddBlCanNotify("p:" + uname + ":" + bossName)) return;
        var reqText = missingList.join(", ");
        var actionWord = isDamageBlock ? "chưa thể gây sát thương lên" : "chưa thể triệu hồi";
        if (typeof player.displayClientMessage === "function") {
            player.displayClientMessage(Text.red("🔒 Chưa đến nhiệm vụ! Cần hạ trước: " + reqText), true);
        }
        if (player.server) {
            var json = JSON.stringify([
                { text: "🔒 ", color: "red", bold: true },
                { text: "Hiện " + actionWord + " ", color: "gray" },
                { text: bossName, color: "gold", bold: true },
                { text: ". Cần hoàn thành trước: ", color: "gray" },
                { text: reqText, color: "yellow", bold: true },
                { text: " (xem bảng F8 hoặc nhấn ]).", color: "dark_gray" }
            ]);
            player.server.runCommandSilent("tellraw " + uname + " " + json);
        }
    } catch (e) {}
}

function ddBlNotifyNearby(server, level, ex, ey, ez, bossName, missingList) {
    if (!server) return;
    if (!ddBlCanNotify("s:" + bossName)) return;
    var reqText = missingList.join(", ");
    var dim = ddBlGetDim(level);
    var rSq = DD_BL_NOTIFY_RADIUS * DD_BL_NOTIFY_RADIUS;
    var json = JSON.stringify([
        { text: "🔒 ", color: "red", bold: true },
        { text: "Chưa đến nhiệm vụ! Không thể triệu hồi ", color: "gray" },
        { text: bossName, color: "gold", bold: true },
        { text: ". Cần hạ trước: ", color: "gray" },
        { text: reqText, color: "yellow", bold: true },
        { text: ".", color: "gray" }
    ]);
    try {
        server.players.forEach(function (pl) {
            try {
                if (!pl) return;
                if (dim && String(pl.level.dimension) !== dim) return;
                var dx = Number(pl.x) - ex;
                var dy = Number(pl.y) - ey;
                var dz = Number(pl.z) - ez;
                if (dx * dx + dy * dy + dz * dz <= rSq) {
                    var uname = String(pl.username);
                    server.runCommandSilent("tellraw " + uname + " " + json);
                    if (typeof pl.displayClientMessage === "function") {
                        pl.displayClientMessage(Text.red("🔒 Cần hạ trước: " + reqText), true);
                    }
                }
            } catch (pErr) {}
        });
    } catch (e2) {}
}

function ddBlIsCreativeNear(server, level, ex, ey, ez) {
    var hasCreative = false;
    var dim = ddBlGetDim(level);
    try {
        server.players.forEach(function (pl) {
            try {
                if (!pl || hasCreative) return;
                if (dim && String(pl.level.dimension) !== dim) return;
                var dx = Number(pl.x) - ex;
                var dy = Number(pl.y) - ey;
                var dz = Number(pl.z) - ez;
                if (dx * dx + dy * dy + dz * dz <= 16 * 16) {
                    if (typeof pl.isCreative === "function" && pl.isCreative()) {
                        hasCreative = true;
                    }
                }
            } catch (e2) {}
        });
    } catch (e3) {}
    return hasCreative;
}

// 1. Chặn triệu hồi (EntityEvents.spawned) cho các boss triệu hồi
EntityEvents.spawned(function (event) {
    try {
        var ent = event.entity;
        if (!ent || !ent.level || ent.level.isClientSide()) return;
        var srv = event.server;
        if (!srv || !ddBlIsEnabled(srv)) return;

        var typeId = ddBlGetEntityId(ent);
        var rule = DD_BL_RULES[typeId];
        if (!rule || rule.mode !== "spawn") return;

        var missing = ddBlGetMissing(srv, rule.req);
        if (missing.length === 0) return;

        var ex = Number(ent.x);
        var ey = Number(ent.y);
        var ez = Number(ent.z);

        // Cho phép OP test ở chế độ Sáng Tạo
        if (ddBlIsCreativeNear(srv, ent.level, ex, ey, ez)) return;

        // Tránh chặn nếu boss đã bị mất máu từ trước (save cũ trước khi bật luật)
        try {
            var hp = Number(ent.health);
            var maxHp = Number(ent.maxHealth);
            if (!isNaN(hp) && !isNaN(maxHp) && maxHp > 0 && hp < maxHp * 0.99) return;
        } catch (hpErr) {}

        ddBlNotifyNearby(srv, ent.level, ex, ey, ez, rule.name, missing);
        if (typeof event.cancel === "function") {
            event.cancel();
        }
        console.info("[DOOMSDAY-BOSSLOCK] Blocked spawn of '" + typeId + "' (missing: " + missing.join(", ") + ").");
    } catch (err) {
        if (String(err).indexOf("EventExit") !== -1) throw err;
        console.warn("[DOOMSDAY-BOSSLOCK] Spawn check error: " + err);
    }
});

// 2. Chặn bấm vật phẩm triệu hồi trước để không bị mất vật phẩm
ItemEvents.rightClicked(function (event) {
    try {
        var p = event.player;
        if (!p || !p.level || p.level.isClientSide()) return;
        if (typeof p.isCreative === "function" && p.isCreative()) return;
        var srv = event.server || p.server;
        if (!srv || !ddBlIsEnabled(srv)) return;

        var itemId = String(event.item && event.item.id ? event.item.id : "");
        var lock = DD_BL_ITEM_LOCKS[itemId];
        if (!lock) return;

        var missing = ddBlGetMissing(srv, lock.req);
        if (missing.length === 0) return;

        ddBlNotifyPlayer(p, lock.name, missing, false);
        if (typeof event.cancel === "function") {
            event.cancel();
        }
    } catch (err) {
        if (String(err).indexOf("EventExit") !== -1) throw err;
        console.warn("[DOOMSDAY-BOSSLOCK] Item click error: " + err);
    }
});

// 3. Chặn bấm khối triệu hồi (tượng vàng, lò lửa, đèn Sunleia, ổ khóa tháp...)
BlockEvents.rightClicked(function (event) {
    try {
        var p = event.player;
        if (!p || !p.level || p.level.isClientSide()) return;
        if (typeof p.isCreative === "function" && p.isCreative()) return;
        var srv = event.server || p.server;
        if (!srv || !ddBlIsEnabled(srv)) return;

        var blockId = String(event.block && event.block.id ? event.block.id : "");
        var lock = DD_BL_BLOCK_LOCKS[blockId];
        if (!lock) return;

        var missing = ddBlGetMissing(srv, lock.req);
        if (missing.length === 0) return;

        ddBlNotifyPlayer(p, lock.name, missing, false);
        if (typeof event.cancel === "function") {
            event.cancel();
        }
    } catch (err) {
        if (String(err).indexOf("EventExit") !== -1) throw err;
        console.warn("[DOOMSDAY-BOSSLOCK] Block click error: " + err);
    }
});

// 4. Hook được gọi từ doomsday_boss_no_pvp.js: chặn sát thương lên boss công trình khi chưa đến nhiệm vụ
global.doomsdayOnBossLockAttack = function (event) {
    if (!event) return false;
    try {
        var victim = (typeof event.getEntity === "function") ? event.getEntity() : event.entity;
        if (!victim) return false;
        var typeId = ddBlGetEntityId(victim);
        if (!typeId) return false;
        var rule = DD_BL_RULES[typeId];
        if (!rule) return false;

        var level = (typeof victim.getLevel === "function") ? victim.getLevel() : ((typeof victim.m_9236_ === "function") ? victim.m_9236_() : victim.level);
        if (!level || (typeof level.isClientSide === "function" && level.isClientSide()) || (typeof level.m_5776_ === "function" && level.m_5776_())) return false;

        var source = (typeof event.getSource === "function") ? event.getSource() : event.source;
        if (!source) return false;
        var attacker = null;
        try {
            if (typeof source.m_7639_ === "function") attacker = source.m_7639_();
        } catch (sErr1) {}
        if (!attacker) {
            try {
                if (typeof source.getEntity === "function") attacker = source.getEntity();
                else if (source.actual) attacker = source.actual;
                else if (source.player) attacker = source.player;
            } catch (sErr2) {}
        }
        if (!attacker) {
            try {
                if (typeof source.m_7640_ === "function") attacker = source.m_7640_();
                else if (typeof source.getDirectEntity === "function") attacker = source.getDirectEntity();
                else if (source.immediate) attacker = source.immediate;
            } catch (sErr3) {}
        }
        if (!attacker || !ddBlIsPlayer(attacker)) return false;
        if (typeof attacker.isCreative === "function" && attacker.isCreative()) return false;

        var srv = null;
        try { srv = attacker.server || victim.server || (typeof attacker.m_20194_ === "function" ? attacker.m_20194_() : null) || (typeof victim.m_20194_ === "function" ? victim.m_20194_() : null); } catch (svErr) {}
        if (!srv || !ddBlIsEnabled(srv)) return false;

        var missing = ddBlGetMissing(srv, rule.req);
        if (missing.length === 0) return false;

        ddBlNotifyPlayer(attacker, rule.name, missing, true);
        if (typeof event.setCanceled === "function") event.setCanceled(true);
        else if (typeof event.cancel === "function") event.cancel();
        return true;
    } catch (err) {
        console.warn("[DOOMSDAY-BOSSLOCK] Attack check error: " + err);
        return false;
    }
};

// 5. Lệnh OP quản lý: /khoaboss status | on | off
ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    event.register(
        Commands.literal("khoaboss")
            .requires(function (src) { return src.hasPermission(2); })
            .then(Commands.literal("on").executes(function (ctx) {
                var srv = ctx.source.server;
                srv.persistentData.putBoolean("doomsday_boss_lock_enabled", true);
                ctx.source.sendSuccess(Text.green("🔒 ĐÃ BẬT luật khóa triệu hồi Boss nhánh chính theo tiến độ nhiệm vụ."), false);
                return 1;
            }))
            .then(Commands.literal("off").executes(function (ctx) {
                var srv = ctx.source.server;
                srv.persistentData.putBoolean("doomsday_boss_lock_enabled", false);
                ctx.source.sendSuccess(Text.yellow("🔓 ĐÃ TẮT luật khóa triệu hồi Boss nhánh chính."), false);
                return 1;
            }))
            .then(Commands.literal("status").executes(function (ctx) {
                var srv = ctx.source.server;
                var on = ddBlIsEnabled(srv);
                var unlocked = [];
                var lockedCount = 0;
                var seen = {};
                for (var eid in DD_BL_RULES) {
                    var r = DD_BL_RULES[eid];
                    if (seen[r.name]) continue;
                    seen[r.name] = true;
                    var miss = ddBlGetMissing(srv, r.req);
                    if (miss.length === 0) {
                        unlocked.push(r.name);
                    } else {
                        lockedCount++;
                    }
                }
                var msg = (on ? "ĐANG BẬT" : "ĐANG TẮT")
                    + " | Đã mở: " + unlocked.length + " boss"
                    + " | Đang khóa: " + lockedCount + " boss"
                    + " (dùng /hud sync <số> nếu cần đồng bộ tiến độ với FTB Quests)";
                ctx.source.sendSuccess(Text.gold("✦ Khóa Boss: ").append(Text.white(msg)), false);
                return 1;
            }))
    );
});

console.info("[DOOMSDAY-BOSSLOCK] Main-branch boss progression lock loaded.");
