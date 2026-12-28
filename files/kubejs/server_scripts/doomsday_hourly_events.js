// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Hệ thống Sự Kiện Ngẫu Nhiên Đúng Giờ Tròn (14:00, 15:00, 16:00... giờ Việt Nam UTC+7)
// An toàn cho server PikaMC (không tạo lag, không phá công trình, không rớt vật phẩm khóa cốt truyện).
// Tự xoay vòng 7 sự kiện không lặp liên tiếp; bám thẳng đồng hồ thực tế Date.now() nên không bao giờ trôi giờ.
// Lệnh:
//   /doomsday_event status       (mọi người chơi xem thời gian còn lại tới sự kiện kế tiếp)
//   /doomsday_event list         (OP xem danh sách 7 sự kiện)
//   /doomsday_event now          (OP kích hoạt ngay 1 sự kiện ngẫu nhiên)
//   /doomsday_event start <id>   (OP chạy thử đúng 1 sự kiện)
//   /doomsday_event toggle       (OP bật / tắt tự động mỗi giờ)

var DD_HE_INTERVAL_MS = 60 * 60 * 1000; // 60 phút (đúng mốc giờ tròn)
var DD_HE_TZ_OFFSET_MS = 7 * 60 * 60 * 1000; // Múi giờ Việt Nam (UTC+7)
var DD_HE_CHECK_TICKS = 20;             // Kiểm tra mỗi 1 giây

// Các sự kiện tạm thời vô hiệu hóa (đổi thành false để bật lại)
var DD_HE_DISABLED_EVENTS = {
    ancient_magic: true,
    shattered_sky: true,
    i_am_atomic: true
};

function ddHeIsDisabled(evId) {
    return Boolean(evId && DD_HE_DISABLED_EVENTS[String(evId)]);
}

var ddHeTickCounter = 0;
var ddHeEnabled = true;
var ddHeLastEventId = "";
var ddHeNextAtMs = 0;
var ddHeInitialized = false;

var ddHeGwApiCls = null;
var ddHeGwSkillCls = null;
var ddHeGwCastOptCls = null;
var ddHeVec3Cls = null;
var ddHePlayerCls = null;
var ddHeGwTried = false;
var DD_HE_GATE_SHIELD_MS = 90 * 1000; // Bảo vệ người chơi suốt thời gian phép cổ đại (kể cả khi TPS thấp)
var DD_HE_ATOMIC_SHIELD_MS = 90 * 1000;
var ddHeShieldUntilMs = 0; // Bản sao cục bộ (dự phòng bên cạnh global.ddHeGateShieldUntilMs)
var ddHeLastBlockLogMs = 0;
var ddHeLastFilterErrMs = 0;
var ddHeTempCasters = []; // Danh sách thực thể neo vô hình đang triệu hồi phép cổ đại (tự dọn sau khi phép tắt)

function ddHeIsOnOverworldSurface(player) {
    try {
        if (!player || !player.level) return false;
        var dim = String(player.level.dimension || "").toLowerCase();
        if (dim !== "minecraft:overworld") return false;

        var bx = Math.floor(Number(player.x));
        var by = Math.floor(Number(player.y));
        var bz = Math.floor(Number(player.z));
        if (!isFinite(bx) || !isFinite(by) || !isFinite(bz)) return false;
        // Quá sâu dưới lòng đất (hang động / dungeon ngầm) -> không tính là mặt đất
        if (by < 50) return false;

        // Cho phép đứng ngoài trời hoặc dưới tán cây / mái nhà cao <= 12 block
        for (var dy = 2; dy <= 14; dy++) {
            var blk = player.level.getBlock(bx, by + dy, bz);
            if (blk && Boolean(blk.getCanSeeSky())) {
                return true;
            }
        }
        return false;
    } catch (e) {
        console.warn("[DOOMSDAY-EVENT] Surface check error: " + e);
        return false;
    }
}

function ddHeGetOverworldSurfacePlayers(players) {
    var out = [];
    for (var i = 0; i < players.length; i++) {
        if (ddHeIsOnOverworldSurface(players[i])) {
            out.push(players[i]);
        }
    }
    return out;
}

function ddHeNeedsSurface(evId) {
    return (evId === "ancient_magic" || evId === "shattered_sky" || evId === "i_am_atomic");
}

function ddHeExtendPlayerShield(durationMs) {
    var dur = Number(durationMs) || DD_HE_GATE_SHIELD_MS;
    var nextUntil = Date.now() + dur;
    if (nextUntil > ddHeShieldUntilMs) {
        ddHeShieldUntilMs = nextUntil;
    }
    if (typeof global !== "undefined" && global) {
        var prevUntil = Number(global.ddHeGateShieldUntilMs || 0);
        global.ddHeGateShieldUntilMs = (nextUntil > prevUntil) ? nextUntil : prevUntil;
    }
}

function ddHeTrackEventCaster(uuidStr, durationMs) {
    if (!uuidStr) return;
    var key = String(uuidStr).toLowerCase();
    var exp = Date.now() + (Number(durationMs) || DD_HE_GATE_SHIELD_MS) + 30000;
    if (typeof global !== "undefined" && global) {
        if (!global.ddHeEventCasterUuids) global.ddHeEventCasterUuids = {};
        global.ddHeEventCasterUuids[key] = exp;
    }
}

function ddHeTrackHazardCaster(uuidStr, durationMs) {
    if (!uuidStr) return;
    var key = String(uuidStr).toLowerCase();
    var exp = Date.now() + (Number(durationMs) || DD_HE_GATE_SHIELD_MS) + 30000;
    if (typeof global !== "undefined" && global) {
        if (!global.ddHeHazardCasterUuids) global.ddHeHazardCasterUuids = {};
        global.ddHeHazardCasterUuids[key] = exp;
    }
}

function ddHeIsHazardCasterObj(ent) {
    if (!ent) return false;
    var u = ddHeGetEntityUuidStr(ent);
    if (u && typeof global !== "undefined" && global && global.ddHeHazardCasterUuids && global.ddHeHazardCasterUuids[u]) {
        if (Date.now() < global.ddHeHazardCasterUuids[u]) return true;
    }
    return false;
}

function ddHeGetEntityUuidStr(ent) {
    if (!ent) return "";
    try {
        if (typeof ent.m_20148_ === "function") return String(ent.m_20148_() || "").toLowerCase();
    } catch (e0) {}
    try {
        if (typeof ent.getUUID === "function") return String(ent.getUUID() || "").toLowerCase();
    } catch (e1) {}
    try {
        if (ent.uuid) return String(ent.uuid || "").toLowerCase();
    } catch (e2) {}
    return "";
}

function ddHeIsPlayerObj(ent) {
    if (!ent) return false;
    try {
        if (typeof ent.kjs$isPlayer === "function" && Boolean(ent.kjs$isPlayer())) return true;
    } catch (e0) {}
    try {
        if (typeof ent.isPlayer === "function" && Boolean(ent.isPlayer())) return true;
    } catch (e1) {}
    try {
        if (typeof ent.getClass === "function") {
            var clsName = String(ent.getClass().getName() || "");
            if (clsName.indexOf("Player") !== -1) return true;
        }
    } catch (e2) {}
    try {
        if (ddHePlayerCls != null && (ent instanceof ddHePlayerCls)) return true;
    } catch (e3) {}
    try {
        var s = String(ent || "");
        if (s.indexOf("ServerPlayer") !== -1) return true;
    } catch (e4) {}
    return false;
}

function ddHeIsEventCasterObj(ent) {
    if (!ent) return false;
    if (ddHeIsHazardCasterObj(ent)) return false;
    var u = ddHeGetEntityUuidStr(ent);
    if (u && typeof global !== "undefined" && global && global.ddHeEventCasterUuids && global.ddHeEventCasterUuids[u]) {
        if (Date.now() < global.ddHeEventCasterUuids[u]) return true;
    }
    return false;
}

function ddHeDamageFilterHandler(target, caster) {
    try {
        if (!ddHeIsPlayerObj(target)) return true;
        // Sự kiện nguy hiểm (như Bầu Trời Vỡ Vụn — Supernova) cố tình gây sát thương lên người chơi để phải chạy thoát
        if (ddHeIsHazardCasterObj(caster)) return true;
        var now = Date.now();
        var shieldEnd = ddHeShieldUntilMs;
        if (typeof global !== "undefined" && global && global.ddHeGateShieldUntilMs) {
            var gEnd = Number(global.ddHeGateShieldUntilMs) || 0;
            if (gEnd > shieldEnd) shieldEnd = gEnd;
        }
        if (ddHeIsEventCasterObj(caster) || now < shieldEnd) {
            if (now - ddHeLastBlockLogMs >= 3000) {
                ddHeLastBlockLogMs = now;
                console.info("[DOOMSDAY-EVENT] Blocked GodWand spell damage/pull on player via DamageFilter.");
            }
            return false;
        }
    } catch (fErr) {
        var nowErr = Date.now();
        if (nowErr - ddHeLastFilterErrMs >= 5000) {
            ddHeLastFilterErrMs = nowErr;
            console.warn("[DOOMSDAY-EVENT] DamageFilter error: " + fErr);
        }
        try {
            if (target != null && !ddHeIsHazardCasterObj(caster) && String(target).indexOf("ServerPlayer") !== -1 && Date.now() < ddHeShieldUntilMs) {
                return false;
            }
        } catch (fErr2) {}
    }
    return true;
}

// Tầng bảo vệ 2 (Forge LivingAttackEvent — gọi từ doomsday_boss_no_pvp.js):
// Chặn tuyệt đối mọi sát thương từ thực thể neo sự kiện (Supernova / Silent Gate / Atomic) lên Player.
global.doomsdayOnEventSpellAttack = function (event) {
    if (!event) return false;
    try {
        var victim = (typeof event.getEntity === "function") ? event.getEntity() : event.entity;
        if (!victim || !ddHeIsPlayerObj(victim)) return false;

        var source = (typeof event.getSource === "function") ? event.getSource() : event.source;
        if (!source) return false;

        var attacker = null;
        try { if (typeof source.getEntity === "function") attacker = source.getEntity(); } catch (e0) {}
        if (!attacker) {
            try { if (typeof source.m_7639_ === "function") attacker = source.m_7639_(); } catch (e1) {}
        }
        if (!attacker) {
            try { if (typeof source.getDirectEntity === "function") attacker = source.getDirectEntity(); } catch (e2) {}
        }
        if (!attacker) {
            try { if (typeof source.m_7640_ === "function") attacker = source.m_7640_(); } catch (e3) {}
        }
        if (!attacker) {
            try { attacker = source.actual || source.immediate || null; } catch (e4) {}
        }

        if (ddHeIsEventCasterObj(attacker)) {
            if (typeof event.setCanceled === "function") {
                event.setCanceled(true);
            } else if (typeof event.cancel === "function") {
                event.cancel();
            }
            var now = Date.now();
            if (now - ddHeLastBlockLogMs >= 3000) {
                ddHeLastBlockLogMs = now;
                console.info("[DOOMSDAY-EVENT] Blocked GodWand event spell damage on player via LivingAttackEvent backup.");
            }
            return true;
        }
    } catch (atkErr) {
        console.warn("[DOOMSDAY-EVENT] LivingAttackEvent shield error: " + atkErr);
    }
    return false;
};

function ddHeEnsureGodWand() {
    if (ddHeGwTried) {
        if (typeof global !== "undefined" && global) {
            global.ddHeDamageFilterImpl = ddHeDamageFilterHandler;
        }
        return (ddHeGwApiCls != null && ddHeGwSkillCls != null && ddHeGwCastOptCls != null && ddHeVec3Cls != null);
    }
    ddHeGwTried = true;
    try {
        ddHeGwApiCls = Java.loadClass("net.godwand.api.GodWandApi");
        ddHeGwSkillCls = Java.loadClass("net.godwand.api.GodWandSkill");
        ddHeGwCastOptCls = Java.loadClass("net.godwand.api.CastOptions");
        ddHeVec3Cls = Java.loadClass("net.minecraft.world.phys.Vec3");
        ddHePlayerCls = Java.loadClass("net.minecraft.world.entity.player.Player");

        // Đăng ký đúng 1 proxy DamageFilter duy nhất (tồn tại qua /kubejs reload) và trỏ tới handler mới nhất
        if (typeof global !== "undefined" && global) {
            global.ddHeDamageFilterImpl = ddHeDamageFilterHandler;
            if (!global.ddHeDamageFilterRegistered) {
                ddHeGwApiCls.registerDamageFilter(function (target, caster) {
                    try {
                        if (typeof global !== "undefined" && global && global.ddHeDamageFilterImpl) {
                            return Boolean(global.ddHeDamageFilterImpl(target, caster));
                        }
                    } catch (cbErr) {
                        console.warn("[DOOMSDAY-EVENT] DamageFilter bridge error: " + cbErr);
                    }
                    return true;
                });
                global.ddHeDamageFilterRegistered = true;
            }
        } else {
            ddHeGwApiCls.registerDamageFilter(ddHeDamageFilterHandler);
        }
        console.info("[DOOMSDAY-EVENT] GodWand API hook OK (ancient_magic, shattered_sky & i_am_atomic ready; dual player shield active).");
        return true;
    } catch (e) {
        console.warn("[DOOMSDAY-EVENT] GodWand API unavailable: " + e);
        ddHeGwApiCls = null;
        return false;
    }
}

function ddHeComputeNextTopOfHour(nowMs) {
    var shifted = nowMs + DD_HE_TZ_OFFSET_MS;
    var nextHourShifted = (Math.floor(shifted / DD_HE_INTERVAL_MS) + 1) * DD_HE_INTERVAL_MS;
    return nextHourShifted - DD_HE_TZ_OFFSET_MS;
}

function ddHeFormatHourVN(ms) {
    var shifted = ms + DD_HE_TZ_OFFSET_MS;
    var dayMs = 24 * 60 * 60 * 1000;
    var msInDay = ((shifted % dayMs) + dayMs) % dayMs;
    var hh = Math.floor(msInDay / DD_HE_INTERVAL_MS);
    var mm = Math.floor((msInDay % DD_HE_INTERVAL_MS) / 60000);
    return (hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm;
}

var ddHeMiningPool = [
    { id: "minecraft:diamond", count: 2, name: "Diamond x2" },
    { id: "terramity:ruby", count: 2, name: "Ruby x2" },
    { id: "terramity:sapphire", count: 2, name: "Sapphire x2" },
    { id: "terramity:topaz", count: 2, name: "Topaz x2" },
    { id: "terramity:onyx", count: 2, name: "Onyx x2" },
    { id: "dungeons_and_combat:silver_ingot", count: 3, name: "Silver Ingot x3" },
    { id: "soulsweapons:moonstone", count: 3, name: "Moonstone x3" }
];

var ddHeAmbushMobs = [
    "minecraft:wither_skeleton",
    "minecraft:vindicator",
    "minecraft:pillager",
    "minecraft:skeleton"
];

function ddHePick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function ddHeGiveItem(server, playerName, itemId, count) {
    server.runCommandSilent("give " + playerName + " " + itemId + " " + count);
}

function ddHeEffect(server, playerName, effectId, seconds, amplifier) {
    server.runCommandSilent("effect give " + playerName + " " + effectId + " " + seconds + " " + amplifier + " true");
}

function ddHeAnnounce(server, titleText, titleColor, subText, lines, soundId, pitch) {
    var payload = [
        { text: "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" },
        { text: "✦ " + titleText + " ✦\n", color: titleColor, bold: true }
    ];
    for (var i = 0; i < lines.length; i++) {
        var ln = lines[i];
        if (ln && typeof ln === "object") {
            payload.push({
                text: "  " + String(ln.text || "") + "\n",
                color: ln.color || "gray",
                bold: Boolean(ln.bold),
                italic: Boolean(ln.italic)
            });
        } else {
            payload.push({ text: "  " + String(ln) + "\n", color: "gray" });
        }
    }
    payload.push({ text: "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" });

    server.runCommandSilent("tellraw @a " + JSON.stringify(payload));
    var evTitleNbt = "{bold:1, size:1.65f, wrap:1, slideup:1, slideoutdown:1, y:-16.0f, color:\"" + titleColor + "\"}";
    server.runCommandSilent("immersivemessages sendcustom @a " + evTitleNbt + " 4.5 " + titleText);
    if (soundId) {
        server.runCommandSilent("playsound " + soundId + " master @a ~ ~ ~ 0.85 " + pitch);
    }
}

function ddHeFormatRemaining(ms) {
    if (ms <= 0) return "ngay bây giờ";
    var totalSec = Math.ceil(ms / 1000);
    var mins = Math.floor(totalSec / 60);
    var secs = totalSec % 60;
    if (mins > 0) return mins + " phút " + secs + " giây";
    return secs + " giây";
}

function ddHeSpawnParticlesAtPlayer(server, player, particleId, count) {
    try {
        var px = Number(player.x).toFixed(1);
        var py = (Number(player.y) + 1.2).toFixed(1);
        var pz = Number(player.z).toFixed(1);
        server.runCommandSilent("particle " + particleId + " " + px + " " + py + " " + pz + " 1.4 1.0 1.4 0.05 " + count + " force " + String(player.username));
    } catch (e) {}
}

var ddHeEvents = [
    {
        id: "blood_surge",
        name: "Huyết Nguyệt Bùng Nổ",
        run: function (server, players) {
            ddHeAnnounce(
                server,
                "HUYẾT NGUYỆT BÙNG NỔ",
                "red",
                "Đội quân tinh nhuệ bóng tối vừa áp sát để truy sát cả đội!",
                [
                    "Lính Huyết Nguyệt (100 HP) xuất hiện quanh các chiến binh — sấm sét giáng xuống toàn đội!",
                    "Áp dụng lời nguyền 1 phút: Suy Yếu I • Chậm Chạp I • Bóng Tối.",
                    "Tiền thưởng chiến trường: +100 XP, 1 Táo Vàng, 3 Arcane Essence & May Mắn II (10 phút)."
                ],
                "minecraft:entity.wither.spawn",
                0.78
            );
            server.runCommandSilent("weather thunder 120");
            var totalSpawned = 0;
            var maxTotalMobs = 12; // Giữ nhẹ máy chủ, không gây lag PikaMC
            for (var i = 0; i < players.length; i++) {
                var p = players[i];
                var n = String(p.username);
                server.runCommandSilent("xp add " + n + " 100 points");
                ddHeGiveItem(server, n, "minecraft:golden_apple", 1);
                ddHeGiveItem(server, n, "irons_spellbooks:arcane_essence", 3);
                ddHeEffect(server, n, "minecraft:luck", 600, 1);
                ddHeEffect(server, n, "minecraft:weakness", 60, 0);
                ddHeEffect(server, n, "minecraft:slowness", 60, 0);
                ddHeEffect(server, n, "minecraft:darkness", 60, 0);
                ddHeSpawnParticlesAtPlayer(server, p, "minecraft:crimson_spore", 50);

                server.runCommandSilent("execute at " + n + " run summon minecraft:lightning_bolt ~ ~ ~");

                var dim = "";
                try { dim = String(p.level.dimension).toLowerCase(); } catch (dErr) { dim = ""; }
                if (dim.indexOf("overworld") === -1 || totalSpawned >= maxTotalMobs) {
                    continue;
                }

                var spawnCount = Math.min(3, maxTotalMobs - totalSpawned);
                for (var m = 0; m < spawnCount; m++) {
                    var mobId = ddHePick(ddHeAmbushMobs);
                    var angle = Math.random() * 6.283185307179586; // 2 * PI (Rhino 2001.2.3 bug: Math.PI == undefined!)
                    var dist = 7 + Math.random() * 4;
                    var sx = Math.round(Number(p.x) + Math.cos(angle) * dist);
                    var sy = Math.round(Number(p.y) + 1);
                    var sz = Math.round(Number(p.z) + Math.sin(angle) * dist);
                    var nbt = "{Glowing:1b,PersistenceRequired:0b,Health:100.0f,Attributes:[{Name:\"minecraft:generic.max_health\",Base:100.0d},{Name:\"minecraft:generic.armor\",Base:6.0d}],CustomName:'{\"text\":\"Lính Huyết Nguyệt\",\"color\":\"red\"}'}";
                    server.runCommandSilent("execute in minecraft:overworld run summon " + mobId + " " + sx + " " + sy + " " + sz + " " + nbt);
                    totalSpawned = totalSpawned + 1;
                }
            }
        }
    },
    {
        id: "xp_tempest",
        name: "Bão Kinh Nghiệm Cổ Đại",
        run: function (server, players) {
            ddHeAnnounce(
                server,
                "BÃO KINH NGHIỆM CỔ ĐẠI",
                "green",
                "Dòng tri thức thất truyền tràn ngập khắp thế giới",
                [
                    "Toàn bộ chiến binh nhận ngay +10 cấp kinh nghiệm",
                    "và hiệu ứng May Mắn III + Đào Nhanh II trong 10 phút!"
                ],
                "minecraft:entity.experience_orb.pickup",
                0.8
            );
            for (var i = 0; i < players.length; i++) {
                var p = players[i];
                var n = String(p.username);
                server.runCommandSilent("xp add " + n + " 10 levels");
                ddHeEffect(server, n, "minecraft:luck", 600, 2);
                ddHeEffect(server, n, "minecraft:haste", 600, 1);
                ddHeSpawnParticlesAtPlayer(server, p, "minecraft:enchant", 55);
            }
        }
    },
    {
        id: "iron_dawn",
        name: "Rạng Đông Thép Lạnh",
        run: function (server, players) {
            ddHeAnnounce(
                server,
                "RẠNG ĐÔNG THÉP LẠNH",
                "gold",
                "Bầu trời quang đãng — thời khắc hoàn hảo để xuất quân săn Boss!",
                [
                    "Xua tan mưa bão; toàn đội nhận buff xuất trận 10 phút:",
                    "Sức Mạnh II • Hấp Thụ II • Kháng Lửa • Hồi Máu I • Tốc Độ I."
                ],
                "minecraft:ui.toast.challenge_complete",
                0.95
            );
            server.runCommandSilent("weather clear 600");
            for (var i = 0; i < players.length; i++) {
                var p = players[i];
                var n = String(p.username);
                ddHeEffect(server, n, "minecraft:strength", 600, 1);
                ddHeEffect(server, n, "minecraft:absorption", 600, 1);
                ddHeEffect(server, n, "minecraft:fire_resistance", 600, 0);
                ddHeEffect(server, n, "minecraft:regeneration", 600, 0);
                ddHeEffect(server, n, "minecraft:speed", 600, 0);
                ddHeSpawnParticlesAtPlayer(server, p, "minecraft:flame", 35);
            }
        }
    },
    {
        id: "lucky_harvest",
        name: "Mạch Khoáng Thức Tỉnh",
        run: function (server, players) {
            ddHeAnnounce(
                server,
                "MẠCH KHOÁNG & CỔ NGỌC THỨC TỈNH",
                "light_purple",
                "Lòng đất rung chuyển, những tinh thể quý báu phát sáng rực rỡ",
                [
                    "Nhận Đào Nhanh III • May Mắn III • Nhìn Đêm • Thở Dưới Nước (10 phút)",
                    "cùng 1 phần quặng/ngọc hiếm gửi thẳng vào hành trang."
                ],
                "minecraft:block.amethyst_block.chime",
                0.9
            );
            for (var i = 0; i < players.length; i++) {
                var p = players[i];
                var n = String(p.username);
                var gem = ddHePick(ddHeMiningPool);
                ddHeGiveItem(server, n, gem.id, gem.count);
                ddHeEffect(server, n, "minecraft:haste", 600, 2);
                ddHeEffect(server, n, "minecraft:luck", 600, 2);
                ddHeEffect(server, n, "minecraft:night_vision", 600, 0);
                ddHeEffect(server, n, "minecraft:water_breathing", 600, 0);
                server.runCommandSilent("tellraw " + n + " " + JSON.stringify({ text: "» Tinh thể phát lộ: " + gem.name, color: "light_purple" }));
                ddHeSpawnParticlesAtPlayer(server, p, "minecraft:portal", 45);
            }
        }
    },
    {
        id: "ancient_magic",
        name: "Chứng Kiến Phép Thuật Cổ Đại",
        run: function (server, players) {
            var pool = ddHeGetOverworldSurfacePlayers(players);
            if (pool.length === 0) {
                console.info("[DOOMSDAY-EVENT] Skipped 'ancient_magic': no online player is on the Overworld surface.");
                return false;
            }
            // Xáo trộn để chọn ngẫu nhiên 1 người đang ở trên mặt đất Overworld
            for (var sIdx = pool.length - 1; sIdx > 0; sIdx--) {
                var rIdx = Math.floor(Math.random() * (sIdx + 1));
                var tmpP = pool[sIdx];
                pool[sIdx] = pool[rIdx];
                pool[rIdx] = tmpP;
            }

            var witness = pool[0];
            var gwReady = ddHeEnsureGodWand();
            var summonedOk = false;
            var gateX = Math.round(Number(witness.x));
            var gateY = Math.round(Number(witness.y));
            var gateZ = Math.round(Number(witness.z));

            if (gwReady) {
                ddHeExtendPlayerShield();
                for (var cIdx = 0; cIdx < pool.length; cIdx++) {
                    var cand = pool[cIdx];
                    var proxy = null;
                    try {
                        // Chọn tọa độ mở cổng GẦN người chơi (cách 10–16 block, cao +4 block trên không)
                        // Dùng thực thể neo vô hình làm caster để KHÔNG khóa chuyển động và KHÔNG bắt người chơi tự niệm!
                        var cx = Number(cand.x);
                        var cy = Number(cand.y);
                        var cz = Number(cand.z);
                        var angle = Math.random() * 6.283185307179586; // 2 * PI (Rhino 2001.2.3 bug: Math.PI == undefined!)
                        var dist = 10 + Math.random() * 6;
                        var gx = cx + Math.cos(angle) * dist;
                        var gy = cy + 4.0;
                        var gz = cz + Math.sin(angle) * dist;
                        if (!isFinite(gx) || !isFinite(gy) || !isFinite(gz)) {
                            console.warn("[DOOMSDAY-EVENT] Invalid computed coords near " + String(cand.username) + ": cand=(" + cx + "," + cy + "," + cz + ") g=(" + gx + "," + gy + "," + gz + ")");
                            continue;
                        }

                        var gxS = gx.toFixed(2);
                        var gyS = gy.toFixed(2);
                        var gzS = gz.toFixed(2);

                        proxy = cand.level.createEntity("minecraft:armor_stand");
                        proxy.setPosition(gx, gy, gz);
                        proxy.spawn();
                        var pUuid = String(proxy.uuid || "");
                        ddHeTrackEventCaster(pUuid, DD_HE_GATE_SHIELD_MS);
                        if (pUuid) {
                            server.runCommandSilent("data merge entity " + pUuid + " {Pos:[" + gxS + "d," + gyS + "d," + gzS + "d],Invisible:1b,Invulnerable:1b,NoGravity:1b,Silent:1b,Marker:1b,Tags:[\"doomsday_gate_caster\"]}");
                            server.runCommandSilent("tp " + pUuid + " " + gxS + " " + gyS + " " + gzS);
                        }

                        var ax = Number(proxy.x);
                        var ay = Number(proxy.y);
                        var az = Number(proxy.z);
                        console.info("[DOOMSDAY-EVENT] Silent Gate pre-cast uuid=" + pUuid + " cand=(" + cx.toFixed(1) + "," + cy.toFixed(1) + "," + cz.toFixed(1) + ") target=(" + gxS + "," + gyS + "," + gzS + ") actual=(" + ax + "," + ay + "," + az + ")");

                        var aimVec = new ddHeVec3Cls(cx, cy + 1.0, cz);
                        var gateSkill = ddHeGwSkillCls.valueOf("SILENT_GATE");
                        var gateOpts = new ddHeGwCastOptCls(1, false, false, 0); // allowTerrainDamage = false
                        var castOk = Boolean(ddHeGwApiCls.castAsEntity(proxy, gateSkill, aimVec, gateOpts));
                        console.info("[DOOMSDAY-EVENT] Silent Gate cast result uuid=" + pUuid + " ok=" + castOk);
                        if (castOk) {
                            witness = cand;
                            gateX = Math.round(gx);
                            gateY = Math.round(gy);
                            gateZ = Math.round(gz);
                            summonedOk = true;
                            ddHeTempCasters.push({
                                entity: proxy,
                                uuid: pUuid,
                                removeAtMs: Date.now() + DD_HE_GATE_SHIELD_MS
                            });
                            break;
                        } else {
                            if (pUuid) server.runCommandSilent("kill " + pUuid);
                        }
                    } catch (castErr) {
                        try {
                            if (proxy && proxy.uuid) {
                                server.runCommandSilent("kill " + String(proxy.uuid));
                            }
                        } catch (cleanErr) {}
                        console.warn("[DOOMSDAY-EVENT] Silent Gate cast error near " + String(cand.username) + ": " + castErr);
                    }
                }
            }

            var wName = String(witness.username);
            var statusLine = summonedOk
                ? ("Cánh cổng cổ đại Silent Gate đã tự khai mở gần " + wName + " tại (" + gateX + ", " + gateY + ", " + gateZ + ")!")
                : ("Dư chấn cổ đại bừng sáng gần " + wName + " tại (" + gateX + ", " + gateY + ", " + gateZ + ")!");

            ddHeAnnounce(
                server,
                "CHỨNG KIẾN PHÉP THUẬT CỔ ĐẠI",
                "aqua",
                "Cổng Lặng của kỷ nguyên Tro Tàn vừa mở ra trên bầu trời!",
                [
                    { text: "Từ thời trước khi Ấn Tín Bình Minh sụp đổ, Cổng Lặng của các Đại Pháp Sư Cổ bỗng thức giấc giữa tầng mây.", color: "aqua", italic: true },
                    { text: "Trăm vòng ấn ánh sáng xoay chuyển trên không — chỉ giáng phán xét xuống lũ dị quái, tuyệt đối che chở cho con người.", color: "white", italic: true },
                    statusLine,
                    "Toàn đội nhận buff 10 phút: Sức Mạnh II • Kháng Sát Thương I • Hấp Thụ II • Kháng Lửa.",
                    "Người chứng kiến trực tiếp (" + wName + ") nhận thêm Sức Mạnh III & +150 XP!"
                ],
                "minecraft:block.beacon.activate",
                0.85
            );

            for (var i = 0; i < players.length; i++) {
                var p = players[i];
                var n = String(p.username);
                var isWitness = (n === wName);
                ddHeEffect(server, n, "minecraft:strength", 600, isWitness ? 2 : 1);
                ddHeEffect(server, n, "minecraft:resistance", 600, 0);
                ddHeEffect(server, n, "minecraft:absorption", 600, 1);
                ddHeEffect(server, n, "minecraft:fire_resistance", 600, 0);
                ddHeEffect(server, n, "minecraft:night_vision", 600, 0);
                if (isWitness) {
                    server.runCommandSilent("xp add " + n + " 150 points");
                    ddHeSpawnParticlesAtPlayer(server, p, "minecraft:end_rod", 80);
                } else {
                    ddHeSpawnParticlesAtPlayer(server, p, "minecraft:end_rod", 35);
                }
            }
        }
    },
    {
        id: "shattered_sky",
        name: "Bầu Trời Vỡ Vụn",
        run: function (server, players) {
            var pool = ddHeGetOverworldSurfacePlayers(players);
            if (pool.length === 0) {
                console.info("[DOOMSDAY-EVENT] Skipped 'shattered_sky': no online player is on the Overworld surface.");
                return false;
            }
            for (var sIdx = pool.length - 1; sIdx > 0; sIdx--) {
                var rIdx = Math.floor(Math.random() * (sIdx + 1));
                var tmpP = pool[sIdx];
                pool[sIdx] = pool[rIdx];
                pool[rIdx] = tmpP;
            }

            var witness = pool[0];
            var gwReady = ddHeEnsureGodWand();
            var summonedOk = false;
            var novaX = Math.round(Number(witness.x));
            var novaY = Math.round(Number(witness.y));
            var novaZ = Math.round(Number(witness.z));

            if (gwReady) {
                for (var cIdx = 0; cIdx < pool.length; cIdx++) {
                    var cand = pool[cIdx];
                    var proxy = null;
                    try {
                        // Triệu hồi Supernova cách người chơi 32–42 block trên mặt đất Overworld
                        // CỐ TÌNH gây sát thương lên người chơi để phải chạy thoát khỏi bán kính nổ (~105 block trong ~17 giây), vẫn KHÔNG phá địa hình!
                        var cx = Number(cand.x);
                        var cy = Number(cand.y);
                        var cz = Number(cand.z);
                        var angle = Math.random() * 6.283185307179586; // 2 * PI
                        var dist = 32 + Math.random() * 10;
                        var gx = cx + Math.cos(angle) * dist;
                        var gy = cy;
                        var gz = cz + Math.sin(angle) * dist;
                        if (!isFinite(gx) || !isFinite(gy) || !isFinite(gz)) {
                            console.warn("[DOOMSDAY-EVENT] Invalid Supernova coords near " + String(cand.username));
                            continue;
                        }

                        var gxS = gx.toFixed(2);
                        var gyS = gy.toFixed(2);
                        var gzS = gz.toFixed(2);

                        proxy = cand.level.createEntity("minecraft:armor_stand");
                        proxy.setPosition(gx, gy, gz);
                        proxy.spawn();
                        var pUuid = String(proxy.uuid || "");
                        ddHeTrackHazardCaster(pUuid, DD_HE_GATE_SHIELD_MS);
                        if (pUuid) {
                            server.runCommandSilent("data merge entity " + pUuid + " {Pos:[" + gxS + "d," + gyS + "d," + gzS + "d],Invisible:1b,Invulnerable:1b,NoGravity:1b,Silent:1b,Marker:1b,Tags:[\"doomsday_nova_caster\"]}");
                            server.runCommandSilent("tp " + pUuid + " " + gxS + " " + gyS + " " + gzS);
                        }

                        var targetVec = new ddHeVec3Cls(gx, gy, gz);
                        var novaSkill = ddHeGwSkillCls.valueOf("SUPERNOVA");
                        var novaOpts = new ddHeGwCastOptCls(1, false, false, 0); // allowTerrainDamage = false
                        var castOk = Boolean(ddHeGwApiCls.castAsEntity(proxy, novaSkill, targetVec, novaOpts));
                        console.info("[DOOMSDAY-EVENT] Supernova (HAZARD) cast uuid=" + pUuid + " near=" + String(cand.username) + " pos=(" + gxS + "," + gyS + "," + gzS + ") ok=" + castOk);
                        if (castOk) {
                            witness = cand;
                            novaX = Math.round(gx);
                            novaY = Math.round(gy + 20);
                            novaZ = Math.round(gz);
                            summonedOk = true;
                            ddHeTempCasters.push({
                                entity: proxy,
                                uuid: pUuid,
                                removeAtMs: Date.now() + DD_HE_GATE_SHIELD_MS
                            });
                            break;
                        } else {
                            if (pUuid) server.runCommandSilent("kill " + pUuid);
                        }
                    } catch (novaErr) {
                        try {
                            if (proxy && proxy.uuid) {
                                server.runCommandSilent("kill " + String(proxy.uuid));
                            }
                        } catch (cleanErr) {}
                        console.warn("[DOOMSDAY-EVENT] Supernova cast error near " + String(cand.username) + ": " + novaErr);
                    }
                }
            }

            var wName = String(witness.username);
            var statusLine = summonedOk
                ? ("Siêu tân tinh đang tụ nổ ngay gần " + wName + " (" + novaX + ", " + novaY + ", " + novaZ + ")!")
                : ("Ánh tinh tú vỡ vụn bừng sáng gần " + wName + " (" + novaX + ", " + novaY + ", " + novaZ + ")!");

            ddHeAnnounce(
                server,
                "BẦU TRỜI VỠ VỤN — CHẠY NGAY!",
                "red",
                "CHẠY NGAY!",
                [
                    { text: "⚠ CHẠY NGAY! Bầu trời sắp đổ sập — ở lại là chết!", color: "red", bold: true },
                    { text: "Vết rạn từ ngày Ấn Tín vỡ vụn vừa toác rộng — một mảnh sao chết bị phong ấn ngàn năm đang giáng xuống nhân gian!", color: "gold", italic: true },
                    statusLine,
                    "Toàn đội nhận Tốc Độ III • Sức Mạnh II • Kháng Sát Thương I • Hấp Thụ II • Kháng Lửa (10 phút).",
                    "Người gần tâm chấn (" + wName + ") nhận thêm Sức Mạnh III, Hồi Máu I & +180 XP!"
                ],
                "minecraft:entity.ender_dragon.growl",
                0.75
            );

            for (var i = 0; i < players.length; i++) {
                var p = players[i];
                var n = String(p.username);
                var isWitness = (n === wName);
                ddHeEffect(server, n, "minecraft:speed", 600, 2); // Speed III để kịp chạy thoát khỏi vùng nổ!
                ddHeEffect(server, n, "minecraft:strength", 600, isWitness ? 2 : 1);
                ddHeEffect(server, n, "minecraft:resistance", 600, 0);
                ddHeEffect(server, n, "minecraft:absorption", 600, 1);
                ddHeEffect(server, n, "minecraft:fire_resistance", 600, 0);
                if (isWitness) {
                    ddHeEffect(server, n, "minecraft:regeneration", 600, 0);
                    server.runCommandSilent("xp add " + n + " 180 points");
                    ddHeSpawnParticlesAtPlayer(server, p, "minecraft:flame", 80);
                    ddHeSpawnParticlesAtPlayer(server, p, "minecraft:end_rod", 45);
                } else {
                    ddHeSpawnParticlesAtPlayer(server, p, "minecraft:flame", 35);
                }
            }
        }
    },
    {
        id: "i_am_atomic",
        name: "I Am Atomic — Ánh Sáng Nguyên Tử",
        run: function (server, players) {
            var pool = ddHeGetOverworldSurfacePlayers(players);
            if (pool.length === 0) {
                console.info("[DOOMSDAY-EVENT] Skipped 'i_am_atomic': no online player is on the Overworld surface.");
                return false;
            }
            for (var sIdx = pool.length - 1; sIdx > 0; sIdx--) {
                var rIdx = Math.floor(Math.random() * (sIdx + 1));
                var tmpP = pool[sIdx];
                pool[sIdx] = pool[rIdx];
                pool[rIdx] = tmpP;
            }

            var witness = pool[0];
            var gwReady = ddHeEnsureGodWand();
            var summonedOk = false;
            var atomX = Math.round(Number(witness.x));
            var atomY = Math.round(Number(witness.y));
            var atomZ = Math.round(Number(witness.z));

            if (gwReady) {
                ddHeExtendPlayerShield(DD_HE_ATOMIC_SHIELD_MS);
                for (var cIdx = 0; cIdx < pool.length; cIdx++) {
                    var cand = pool[cIdx];
                    var proxy = null;
                    try {
                        // Triệu hồi I Am Atomic từ thực thể neo vô hình cách người chơi 16–24 block trên mặt đất Overworld
                        // (chạy đủ 834 ticks ~ 42s; allowTerrainDamage = false; DamageFilter chặn 100% sát thương & đẩy lùi lên Player)
                        var cx = Number(cand.x);
                        var cy = Number(cand.y);
                        var cz = Number(cand.z);
                        var angle = Math.random() * 6.283185307179586; // 2 * PI
                        var dist = 16 + Math.random() * 8;
                        var gx = cx + Math.cos(angle) * dist;
                        var gy = cy + 1.0;
                        var gz = cz + Math.sin(angle) * dist;
                        if (!isFinite(gx) || !isFinite(gy) || !isFinite(gz)) {
                            console.warn("[DOOMSDAY-EVENT] Invalid Atomic coords near " + String(cand.username));
                            continue;
                        }

                        var gxS = gx.toFixed(2);
                        var gyS = gy.toFixed(2);
                        var gzS = gz.toFixed(2);

                        proxy = cand.level.createEntity("minecraft:armor_stand");
                        proxy.setPosition(gx, gy, gz);
                        proxy.spawn();
                        var pUuid = String(proxy.uuid || "");
                        ddHeTrackEventCaster(pUuid, DD_HE_ATOMIC_SHIELD_MS);
                        if (pUuid) {
                            server.runCommandSilent("data merge entity " + pUuid + " {Pos:[" + gxS + "d," + gyS + "d," + gzS + "d],Invisible:1b,Invulnerable:1b,NoGravity:1b,Silent:1b,Marker:1b,Tags:[\"doomsday_atomic_caster\"]}");
                            server.runCommandSilent("tp " + pUuid + " " + gxS + " " + gyS + " " + gzS);
                        }

                        var targetVec = new ddHeVec3Cls(gx, gy, gz);
                        var atomSkill = ddHeGwSkillCls.valueOf("ATOMIC");
                        var atomOpts = new ddHeGwCastOptCls(1, false, false, 0); // allowTerrainDamage = false
                        var castOk = Boolean(ddHeGwApiCls.castAsEntity(proxy, atomSkill, targetVec, atomOpts));
                        console.info("[DOOMSDAY-EVENT] Atomic cast uuid=" + pUuid + " near=" + String(cand.username) + " pos=(" + gxS + "," + gyS + "," + gzS + ") ok=" + castOk);
                        if (castOk) {
                            witness = cand;
                            atomX = Math.round(gx);
                            atomY = Math.round(gy);
                            atomZ = Math.round(gz);
                            summonedOk = true;
                            ddHeTempCasters.push({
                                entity: proxy,
                                uuid: pUuid,
                                removeAtMs: Date.now() + DD_HE_ATOMIC_SHIELD_MS
                            });
                            break;
                        } else {
                            if (pUuid) server.runCommandSilent("kill " + pUuid);
                        }
                    } catch (atomErr) {
                        try {
                            if (proxy && proxy.uuid) {
                                server.runCommandSilent("kill " + String(proxy.uuid));
                            }
                        } catch (cleanErr) {}
                        console.warn("[DOOMSDAY-EVENT] Atomic cast error near " + String(cand.username) + ": " + atomErr);
                    }
                }
            }

            var wName = String(witness.username);
            var statusLine = summonedOk
                ? ("Cột sáng nguyên tử I Am Atomic đã giáng xuống gần " + wName + " tại (" + atomX + ", " + atomY + ", " + atomZ + ")!")
                : ("Dư quang nguyên tử tím bừng sáng gần " + wName + " tại (" + atomX + ", " + atomY + ", " + atomZ + ")!");

            ddHeAnnounce(
                server,
                "I AM ATOMIC — ÁNH SÁNG NGUYÊN TỬ",
                "light_purple",
                "Ma trận cấm thuật của Đế Chế Cổ đang thức tỉnh!",
                [
                    { text: "Giữa màn tro tàn, ma trận cấm thuật cuối cùng của Đế Chế Cổ tự khắc lên mặt đất — vang vọng lời thì thầm thanh tẩy bóng đêm.", color: "light_purple", italic: true },
                    { text: "Cột sáng tím xuyên thấu vòm trời, đốt rụi mọi tà vật nhưng chừa lại sinh mệnh cho các chiến binh Tro Tàn.", color: "white", italic: true },
                    statusLine,
                    "Toàn đội nhận buff 10 phút: Sức Mạnh II • Kháng Sát Thương I • Hấp Thụ II • Tốc Độ I • Nhìn Đêm.",
                    "Người chứng kiến gần tâm chấn (" + wName + ") nhận thêm Sức Mạnh III, Hồi Máu I & +200 XP!"
                ],
                "minecraft:entity.wither.spawn",
                0.65
            );

            for (var i = 0; i < players.length; i++) {
                var p = players[i];
                var n = String(p.username);
                var isWitness = (n === wName);
                ddHeEffect(server, n, "minecraft:strength", 600, isWitness ? 2 : 1);
                ddHeEffect(server, n, "minecraft:resistance", 600, 0);
                ddHeEffect(server, n, "minecraft:absorption", 600, 1);
                ddHeEffect(server, n, "minecraft:speed", 600, 0);
                ddHeEffect(server, n, "minecraft:night_vision", 600, 0);
                if (isWitness) {
                    ddHeEffect(server, n, "minecraft:regeneration", 600, 0);
                    server.runCommandSilent("xp add " + n + " 200 points");
                    ddHeSpawnParticlesAtPlayer(server, p, "minecraft:reverse_portal", 80);
                    ddHeSpawnParticlesAtPlayer(server, p, "minecraft:end_rod", 45);
                } else {
                    ddHeSpawnParticlesAtPlayer(server, p, "minecraft:reverse_portal", 35);
                }
            }
        }
    }
];

function ddHeFindEventById(targetId) {
    for (var i = 0; i < ddHeEvents.length; i++) {
        if (ddHeEvents[i].id === targetId) return ddHeEvents[i];
    }
    return null;
}

global.doomsdayGetNextEventInfo = function () {
    var now = Date.now();
    if (!ddHeInitialized || ddHeNextAtMs <= now) {
        ddHeNextAtMs = ddHeComputeNextTopOfHour(now);
        ddHeInitialized = true;
    }
    return {
        enabled: Boolean(ddHeEnabled),
        hourLabel: ddHeFormatHourVN(ddHeNextAtMs),
        remainMs: ddHeNextAtMs - now
    };
};

function ddHePickNextEvent(onlinePlayers) {
    var hasSurfacePlayer = false;
    if (onlinePlayers && onlinePlayers.length > 0) {
        hasSurfacePlayer = (ddHeGetOverworldSurfacePlayers(onlinePlayers).length > 0);
    } else {
        hasSurfacePlayer = true;
    }

    var candidates = [];
    for (var i = 0; i < ddHeEvents.length; i++) {
        var ev = ddHeEvents[i];
        if (ddHeIsDisabled(ev.id)) continue;
        if (ev.id === ddHeLastEventId) continue;
        if (ddHeNeedsSurface(ev.id) && !hasSurfacePlayer) continue;
        candidates.push(ev);
    }
    if (candidates.length === 0) {
        for (var j = 0; j < ddHeEvents.length; j++) {
            if (ddHeIsDisabled(ddHeEvents[j].id)) continue;
            if (!ddHeNeedsSurface(ddHeEvents[j].id) || hasSurfacePlayer) {
                candidates.push(ddHeEvents[j]);
            }
        }
    }
    if (candidates.length === 0) return null;
    return ddHePick(candidates);
}

function ddHeTriggerEvent(server, evObj, isManual) {
    if (!server || !evObj) return false;
    if (ddHeIsDisabled(evObj.id)) {
        if (isManual) {
            console.info("[DOOMSDAY-EVENT] Manual '" + evObj.id + "' rejected: temporarily disabled.");
        }
        return false;
    }
    var online = [];
    server.players.forEach(function (pl) {
        if (pl && pl.isAlive()) online.push(pl);
    });
    if (online.length === 0) return false;

    if (ddHeNeedsSurface(evObj.id) && ddHeGetOverworldSurfacePlayers(online).length === 0) {
        if (isManual) {
            console.info("[DOOMSDAY-EVENT] Manual '" + evObj.id + "' rejected: no player on Overworld surface.");
            return false;
        }
        evObj = ddHePickNextEvent(online);
        if (!evObj || (ddHeNeedsSurface(evObj.id) && ddHeGetOverworldSurfacePlayers(online).length === 0)) {
            return false;
        }
    }

    ddHeLastEventId = evObj.id;
    if (!isManual) {
        ddHeNextAtMs = ddHeComputeNextTopOfHour(Date.now());
    }
    try {
        if (typeof global !== "undefined" && global && global.doomsdaySyncEventInfo) {
            global.doomsdaySyncEventInfo(Boolean(ddHeEnabled), ddHeFormatHourVN(ddHeNextAtMs), ddHeNextAtMs);
        }
    } catch (syncErr) {}
    try {
        var evResult = evObj.run(server, online);
        if (evResult === false) return false;
        try {
            if (typeof global !== "undefined" && global && global.doomsdayDiscordEvent) {
                global.doomsdayDiscordEvent(evObj.id, evObj.name, ddHeFormatHourVN(ddHeNextAtMs), online.length);
            }
        } catch (dcErr) {}
        console.info("[DOOMSDAY-EVENT] Triggered '" + evObj.id + "' for " + online.length + " player(s). Next at " + ddHeFormatHourVN(ddHeNextAtMs) + " (UTC+7).");
        return true;
    } catch (evErr) {
        console.error("[DOOMSDAY-EVENT] Error running '" + evObj.id + "': " + evErr);
        return false;
    }
}

ServerEvents.tick(function (event) {
    ddHeTickCounter = ddHeTickCounter + 1;
    if (ddHeTickCounter % DD_HE_CHECK_TICKS !== 0) return;

    var server = event.server;
    if (!server) return;

    var now = Date.now();
    // Dọn dẹp các thực thể neo vô hình của sự kiện ancient_magic sau khi Silent Gate kết thúc
    if (ddHeTempCasters.length > 0) {
        var remainingCasters = [];
        for (var tcIdx = 0; tcIdx < ddHeTempCasters.length; tcIdx++) {
            var tc = ddHeTempCasters[tcIdx];
            if (now >= tc.removeAtMs) {
                try {
                    if (tc.uuid) {
                        server.runCommandSilent("kill " + tc.uuid);
                    }
                } catch (rmErr) {}
            } else {
                remainingCasters.push(tc);
            }
        }
        ddHeTempCasters = remainingCasters;
    }

    if (!ddHeInitialized) {
        ddHeInitialized = true;
        ddHeNextAtMs = ddHeComputeNextTopOfHour(now);
        try {
            if (typeof global !== "undefined" && global && global.doomsdaySyncEventInfo) {
                global.doomsdaySyncEventInfo(Boolean(ddHeEnabled), ddHeFormatHourVN(ddHeNextAtMs), ddHeNextAtMs);
            }
        } catch (syncInitErr) {}
        console.info("[DOOMSDAY-EVENT] Real-time top-of-hour events initialized. Next at " + ddHeFormatHourVN(ddHeNextAtMs) + " (UTC+7).");
        return;
    }

    if (!ddHeEnabled) return;

    var hasPlayers = false;
    try { hasPlayers = server.players.length > 0; } catch (pErr) { hasPlayers = false; }
    if (!hasPlayers) {
        if (now >= ddHeNextAtMs) {
            ddHeNextAtMs = ddHeComputeNextTopOfHour(now);
        }
        return;
    }

    if (now >= ddHeNextAtMs) {
        var onlineNow = [];
        server.players.forEach(function (pl) {
            if (pl && pl.isAlive()) onlineNow.push(pl);
        });
        var nextEv = ddHePickNextEvent(onlineNow);
        ddHeTriggerEvent(server, nextEv, false);
    }
});

ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    var Arguments = event.arguments;

    event.register(
        Commands.literal("doomsday_event")
            .then(
                Commands.literal("status").executes(function (ctx) {
                    var src = ctx.source;
                    var now = Date.now();
                    if (!ddHeInitialized || ddHeNextAtMs <= now) {
                        ddHeNextAtMs = ddHeComputeNextTopOfHour(now);
                        ddHeInitialized = true;
                    }
                    var msg = ddHeEnabled
                        ? ("Sự kiện kế tiếp lúc " + ddHeFormatHourVN(ddHeNextAtMs) + " (còn " + ddHeFormatRemaining(ddHeNextAtMs - now) + ")")
                        : "Hệ thống sự kiện đang TẮT.";
                    src.sendSuccess(Text.gold("✦ ").append(Text.white(msg)), false);
                    return 1;
                })
            )
            .then(
                Commands.literal("list")
                    .requires(function (src) { return src.hasPermission(2); })
                    .executes(function (ctx) {
                        var lines = "Danh sách " + ddHeEvents.length + " sự kiện: ";
                        for (var i = 0; i < ddHeEvents.length; i++) {
                            var listId = ddHeEvents[i].id;
                            lines += (i > 0 ? ", " : "") + listId + (ddHeIsDisabled(listId) ? " [TẮT]" : "");
                        }
                        ctx.source.sendSuccess(Text.aqua(lines), false);
                        return 1;
                    })
            )
            .then(
                Commands.literal("now")
                    .requires(function (src) { return src.hasPermission(2); })
                    .executes(function (ctx) {
                        var onlineNow = [];
                        ctx.source.server.players.forEach(function (pl) {
                            if (pl && pl.isAlive()) onlineNow.push(pl);
                        });
                        var ev = ddHePickNextEvent(onlineNow);
                        var ok = ddHeTriggerEvent(ctx.source.server, ev, true);
                        return ok ? 1 : 0;
                    })
            )
            .then(
                Commands.literal("toggle")
                    .requires(function (src) { return src.hasPermission(2); })
                    .executes(function (ctx) {
                        ddHeEnabled = !ddHeEnabled;
                        if (ddHeEnabled) {
                            ddHeNextAtMs = ddHeComputeNextTopOfHour(Date.now());
                        }
                        try {
                            if (typeof global !== "undefined" && global && global.doomsdaySyncEventInfo) {
                                global.doomsdaySyncEventInfo(Boolean(ddHeEnabled), ddHeFormatHourVN(ddHeNextAtMs), ddHeNextAtMs);
                            }
                        } catch (syncToggleErr) {}
                        var toggleMsg = ddHeEnabled
                            ? ("ĐÃ BẬT sự kiện (mốc kế tiếp lúc " + ddHeFormatHourVN(ddHeNextAtMs) + ").")
                            : "ĐÃ TẮT sự kiện.";
                        ctx.source.sendSuccess(Text.gold("✦ ").append(Text.white(toggleMsg)), false);
                        return 1;
                    })
            )
            .then(
                Commands.literal("start")
                    .requires(function (src) { return src.hasPermission(2); })
                    .then(
                        Commands.argument("event_id", Arguments.GREEDY_STRING.create(event))
                            .executes(function (ctx) {
                                var id = String(Arguments.GREEDY_STRING.getResult(ctx, "event_id") || "").trim();
                                var ev = ddHeFindEventById(id);
                                if (!ev) {
                                    ctx.source.sendFailure(Text.red("Không tìm thấy sự kiện: " + id + " (dùng /doomsday_event list)"));
                                    return 0;
                                }
                                var ok = ddHeTriggerEvent(ctx.source.server, ev, true);
                                if (!ok && ddHeIsDisabled(ev.id)) {
                                    ctx.source.sendFailure(Text.red("Sự kiện " + ev.id + " hiện đang tạm thời bị vô hiệu hóa!"));
                                } else if (!ok && ddHeNeedsSurface(ev.id)) {
                                    ctx.source.sendFailure(Text.red("Không có người chơi nào đang ở trên mặt đất Overworld để triệu hồi " + ev.id + "!"));
                                }
                                return ok ? 1 : 0;
                            })
                    )
            )
    );
});
