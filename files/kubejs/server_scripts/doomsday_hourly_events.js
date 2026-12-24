// priority: 0
// Biên Niên Sử Tro Tàn — Hệ thống Sự Kiện Ngẫu Nhiên Đúng Giờ Tròn (14:00, 15:00, 16:00... giờ Việt Nam UTC+7)
// An toàn cho server PikaMC (không tạo lag, không phá công trình, không rớt vật phẩm khóa cốt truyện).
// Tự xoay vòng 5 sự kiện không lặp liên tiếp; bám thẳng đồng hồ thực tế Date.now() nên không bao giờ trôi giờ.
// Lệnh:
//   /doomsday_event status       (mọi người chơi xem thời gian còn lại tới sự kiện kế tiếp)
//   /doomsday_event list         (OP xem danh sách 5 sự kiện)
//   /doomsday_event now          (OP kích hoạt ngay 1 sự kiện ngẫu nhiên)
//   /doomsday_event start <id>   (OP chạy thử đúng 1 sự kiện)
//   /doomsday_event toggle       (OP bật / tắt tự động mỗi giờ)

var DD_HE_INTERVAL_MS = 60 * 60 * 1000; // 60 phút (đúng mốc giờ tròn)
var DD_HE_TZ_OFFSET_MS = 7 * 60 * 60 * 1000; // Múi giờ Việt Nam (UTC+7)
var DD_HE_CHECK_TICKS = 20;             // Kiểm tra mỗi 1 giây

var ddHeTickCounter = 0;
var ddHeEnabled = true;
var ddHeLastEventId = "";
var ddHeNextAtMs = 0;
var ddHeInitialized = false;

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

var ddHeArtifactPool = [
    { id: "artifacts:cloud_in_a_bottle", count: 1, name: "Cloud in a Bottle" },
    { id: "artifacts:crystal_heart", count: 1, name: "Crystal Heart" },
    { id: "artifacts:running_shoes", count: 1, name: "Running Shoes" },
    { id: "artifacts:night_vision_goggles", count: 1, name: "Night Vision Goggles" },
    { id: "artifacts:lucky_scarf", count: 1, name: "Lucky Scarf" },
    { id: "artifacts:panic_necklace", count: 1, name: "Panic Necklace" },
    { id: "artifacts:feral_claws", count: 1, name: "Feral Claws" },
    { id: "artifacts:flame_pendant", count: 1, name: "Flame Pendant" },
    { id: "relics:hunter_belt", count: 1, name: "Hunter Belt" },
    { id: "relics:leather_belt", count: 1, name: "Leather Belt" },
    { id: "relics:ice_skates", count: 1, name: "Ice Skates" },
    { id: "relics:roller_skates", count: 1, name: "Roller Skates" },
    { id: "relics:aqua_walker", count: 1, name: "Aqua Walker" },
    { id: "irons_spellbooks:epic_ink", count: 2, name: "Epic Ink x2" }
];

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
        payload.push({ text: "  " + lines[i] + "\n", color: "gray" });
    }
    payload.push({ text: "  (/doomsday_event status để xem giờ sự kiện kế tiếp)\n", color: "dark_gray", italic: true });
    payload.push({ text: "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" });

    server.runCommandSilent("tellraw @a " + JSON.stringify(payload));
    server.runCommandSilent("title @a times 10 90 20");
    server.runCommandSilent("title @a subtitle " + JSON.stringify({ text: subText, color: "gray", italic: true }));
    server.runCommandSilent("title @a title " + JSON.stringify({ text: titleText, color: titleColor, bold: true }));
    server.runCommandSilent("title @a actionbar " + JSON.stringify({ text: "✦ " + titleText + " — " + subText + " ✦", color: titleColor, bold: true }));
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
                    "Quái tinh nhuệ đã xuất hiện quanh các chiến binh ở Overworld (phát sáng để dễ thấy).",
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
                ddHeSpawnParticlesAtPlayer(server, p, "minecraft:crimson_spore", 50);

                var dim = "";
                try { dim = String(p.level.dimension).toLowerCase(); } catch (dErr) { dim = ""; }
                if (dim.indexOf("overworld") === -1 || totalSpawned >= maxTotalMobs) {
                    continue;
                }

                var spawnCount = Math.min(3, maxTotalMobs - totalSpawned);
                for (var m = 0; m < spawnCount; m++) {
                    var mobId = ddHePick(ddHeAmbushMobs);
                    var angle = Math.random() * Math.PI * 2;
                    var dist = 7 + Math.random() * 4;
                    var sx = Math.round(Number(p.x) + Math.cos(angle) * dist);
                    var sy = Math.round(Number(p.y) + 1);
                    var sz = Math.round(Number(p.z) + Math.sin(angle) * dist);
                    var nbt = "{Glowing:1b,PersistenceRequired:0b,CustomName:'{\"text\":\"Lính Huyết Nguyệt\",\"color\":\"red\"}'}";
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
                    "Toàn bộ chiến binh nhận ngay +220 XP, 4 Chai Kinh Nghiệm",
                    "và hiệu ứng May Mắn III + Đào Nhanh II trong 10 phút!"
                ],
                "minecraft:entity.experience_orb.pickup",
                0.8
            );
            for (var i = 0; i < players.length; i++) {
                var p = players[i];
                var n = String(p.username);
                server.runCommandSilent("xp add " + n + " 220 points");
                ddHeGiveItem(server, n, "minecraft:experience_bottle", 4);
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
        id: "echo_challenge",
        name: "Ấn Tín Ban Phúc",
        run: function (server, players) {
            var lucky = ddHePick(players);
            var luckyName = String(lucky.username);
            var artifact = ddHePick(ddHeArtifactPool);
            ddHeAnnounce(
                server,
                "ẤN TÍN BAN PHÚC",
                "light_purple",
                "Chiến binh may mắn: " + luckyName + "!",
                [
                    "Cả đội nhận +120 XP & Hấp Thụ II (10 phút).",
                    "Riêng " + luckyName + " được Ấn Tín chọn trúng, nhận cổ vật: " + artifact.name + "!"
                ],
                "minecraft:block.bell.resonate",
                1.1
            );
            for (var i = 0; i < players.length; i++) {
                var p = players[i];
                var n = String(p.username);
                server.runCommandSilent("xp add " + n + " 120 points");
                ddHeEffect(server, n, "minecraft:absorption", 600, 1);
                ddHeSpawnParticlesAtPlayer(server, p, "minecraft:end_rod", 30);
            }
            ddHeGiveItem(server, luckyName, artifact.id, artifact.count);
            ddHeSpawnParticlesAtPlayer(server, lucky, "minecraft:totem_of_undying", 50);
        }
    }
];

function ddHeFindEventById(targetId) {
    for (var i = 0; i < ddHeEvents.length; i++) {
        if (ddHeEvents[i].id === targetId) return ddHeEvents[i];
    }
    return null;
}

function ddHePickNextEvent() {
    var candidates = [];
    for (var i = 0; i < ddHeEvents.length; i++) {
        if (ddHeEvents[i].id !== ddHeLastEventId) {
            candidates.push(ddHeEvents[i]);
        }
    }
    if (candidates.length === 0) return ddHeEvents[0];
    return ddHePick(candidates);
}

function ddHeTriggerEvent(server, evObj, isManual) {
    if (!server || !evObj) return false;
    var online = [];
    server.players.forEach(function (pl) {
        if (pl && pl.isAlive()) online.push(pl);
    });
    if (online.length === 0) return false;

    ddHeLastEventId = evObj.id;
    if (!isManual) {
        ddHeNextAtMs = ddHeComputeNextTopOfHour(Date.now());
    }
    try {
        evObj.run(server, online);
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
    if (!ddHeInitialized) {
        ddHeInitialized = true;
        ddHeNextAtMs = ddHeComputeNextTopOfHour(now);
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
        var nextEv = ddHePickNextEvent();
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
                        var lines = "Danh sách 5 sự kiện: ";
                        for (var i = 0; i < ddHeEvents.length; i++) {
                            lines += (i > 0 ? ", " : "") + ddHeEvents[i].id;
                        }
                        ctx.source.sendSuccess(Text.aqua(lines), false);
                        return 1;
                    })
            )
            .then(
                Commands.literal("now")
                    .requires(function (src) { return src.hasPermission(2); })
                    .executes(function (ctx) {
                        var ev = ddHePickNextEvent();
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
                                return ok ? 1 : 0;
                            })
                    )
            )
    );
});
