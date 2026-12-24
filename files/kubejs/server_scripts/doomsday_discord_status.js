// priority: 5
// Biên Niên Sử Tro Tàn — Gửi trạng thái Server Minecraft lên Discord qua Webhook
// An toàn 100%:
// - Đọc Webhook URL từ file riêng config/doomsday_discord.txt (KHÔNG đẩy lên GitHub công khai).
// - Gửi HTTP trên luồng riêng (Thread) nên không bao giờ làm lag TPS server.
// - Tự gửi: Server Online / Offline, Người chơi Vào / Thoát, Sự kiện mỗi giờ, Báo định kỳ 30 phút.
// Lệnh OP:
//   /doomsday_discord test    (gửi tin thử lên Discord)
//   /doomsday_discord status  (gửi báo cáo online hiện tại ngay lập tức)
//   /doomsday_discord reload  (nạp lại URL từ config/doomsday_discord.txt)

var DD_DC_CONFIG_PATH = "config/doomsday_discord.txt";
var DD_DC_INTERVAL_MS = 30 * 60 * 1000;   // Báo cáo định kỳ mỗi 30 phút (chỉ khi có người online)
var DD_DC_TZ_OFFSET_MS = 7 * 60 * 60 * 1000; // UTC+7 (giờ Việt Nam)
var DD_DC_CHECK_TICKS = 20;

var ddDcFilesCls = null;
var ddDcPathsCls = null;
var ddDcUrlCls = null;
var ddDcThreadCls = null;
var ddDcStringCls = null;
var ddDcClassesTried = false;

var ddDcWebhookUrl = "";
var ddDcConfigLoaded = false;
var ddDcWarnedMissing = false;
var ddDcTickCounter = 0;
var ddDcLastSummaryMs = 0;

function ddDcEnsureClasses() {
    if (ddDcClassesTried) {
        return (ddDcFilesCls != null && ddDcPathsCls != null && ddDcUrlCls != null && ddDcThreadCls != null && ddDcStringCls != null);
    }
    ddDcClassesTried = true;
    try {
        ddDcFilesCls = Java.loadClass("java.nio.file.Files");
        ddDcPathsCls = Java.loadClass("java.nio.file.Paths");
        ddDcUrlCls = Java.loadClass("java.net.URL");
        ddDcThreadCls = Java.loadClass("java.lang.Thread");
        ddDcStringCls = Java.loadClass("java.lang.String");
        return true;
    } catch (e) {
        console.error("[DOOMSDAY-DISCORD] Cannot load Java networking classes: " + e);
        return false;
    }
}

function ddDcLoadWebhookUrl(force) {
    if (ddDcConfigLoaded && !force) return ddDcWebhookUrl;
    ddDcConfigLoaded = true;
    ddDcWebhookUrl = "";
    if (!ddDcEnsureClasses()) return "";

    try {
        var path = ddDcPathsCls.get(DD_DC_CONFIG_PATH);
        if (!ddDcFilesCls.exists(path)) {
            if (!ddDcWarnedMissing) {
                ddDcWarnedMissing = true;
                console.warn("[DOOMSDAY-DISCORD] Chua co file " + DD_DC_CONFIG_PATH + " — tam tat gui Webhook.");
            }
            return "";
        }
        var rawBytes = ddDcFilesCls.readAllBytes(path);
        var rawText = String(new ddDcStringCls(rawBytes, "UTF-8")).replace(/^\uFEFF/, "");
        var lines = rawText.split(/\r?\n/);
        for (var i = 0; i < lines.length; i++) {
            var s = String(lines[i] || "").trim();
            if (!s || s.charAt(0) === "#") continue;
            if (s.indexOf("https://discord.com/api/webhooks/") === 0 || s.indexOf("https://discordapp.com/api/webhooks/") === 0) {
                ddDcWebhookUrl = s;
                ddDcWarnedMissing = false;
                console.info("[DOOMSDAY-DISCORD] Da nap Webhook URL OK.");
                return ddDcWebhookUrl;
            }
        }
        if (!ddDcWarnedMissing) {
            ddDcWarnedMissing = true;
            console.warn("[DOOMSDAY-DISCORD] Chua dien Webhook URL hop le trong " + DD_DC_CONFIG_PATH + ".");
        }
    } catch (e) {
        console.error("[DOOMSDAY-DISCORD] Loi doc " + DD_DC_CONFIG_PATH + ": " + e);
    }
    return "";
}

function ddDcFormatClockVN(ms) {
    var shifted = ms + DD_DC_TZ_OFFSET_MS;
    var dayMs = 24 * 60 * 60 * 1000;
    var msInDay = ((shifted % dayMs) + dayMs) % dayMs;
    var hh = Math.floor(msInDay / 3600000);
    var mm = Math.floor((msInDay % 3600000) / 60000);
    return (hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm + " (UTC+7)";
}

function ddDcPostSync(urlStr, jsonPayload, timeoutMs) {
    var conn = null;
    var out = null;
    try {
        var url = new ddDcUrlCls(urlStr);
        conn = url.openConnection();
        conn.setRequestMethod("POST");
        conn.setConnectTimeout(timeoutMs);
        conn.setReadTimeout(timeoutMs);
        conn.setDoOutput(true);
        conn.setRequestProperty("Content-Type", "application/json; charset=UTF-8");
        conn.setRequestProperty("User-Agent", "MODDOOMSDAY-Server/1.0");

        var bytes = new ddDcStringCls(jsonPayload).getBytes("UTF-8");
        conn.setFixedLengthStreamingMode(bytes.length);
        out = conn.getOutputStream();
        out.write(bytes);
        out.flush();
        out.close();
        out = null;

        var code = conn.getResponseCode();
        if (code < 200 || code >= 300) {
            console.warn("[DOOMSDAY-DISCORD] Webhook HTTP status: " + code);
        }
        conn.disconnect();
        conn = null;
    } catch (e) {
        console.warn("[DOOMSDAY-DISCORD] Webhook send error: " + e);
    } finally {
        try { if (out != null) out.close(); } catch (e1) {}
        try { if (conn != null) conn.disconnect(); } catch (e2) {}
    }
}

function ddDcSendEmbed(title, description, colorInt, syncMode) {
    var urlStr = ddDcLoadWebhookUrl(false);
    if (!urlStr) return false;

    var payload = JSON.stringify({
        username: "Biên Niên Sử Tro Tàn",
        embeds: [
            {
                title: String(title || ""),
                description: String(description || ""),
                color: colorInt,
                footer: { text: "MODDOOMSDAY • " + ddDcFormatClockVN(Date.now()) }
            }
        ]
    });

    if (syncMode) {
        ddDcPostSync(urlStr, payload, 2500);
        return true;
    }

    try {
        var worker = new ddDcThreadCls(function () {
            ddDcPostSync(urlStr, payload, 5000);
        });
        worker.setDaemon(true);
        worker.setName("DoomsdayDiscordWebhook");
        worker.start();
        return true;
    } catch (e) {
        console.warn("[DOOMSDAY-DISCORD] Khong tao duoc thread gui webhook: " + e);
        return false;
    }
}

function ddDcGetMaxPlayers(server) {
    try {
        if (server && typeof server.getMaxPlayers === "function") {
            var m1 = Number(server.getMaxPlayers());
            if (m1 > 0) return m1;
        }
        if (server && typeof server.maxPlayers === "number" && server.maxPlayers > 0) {
            return server.maxPlayers;
        }
    } catch (e) {}
    return 10;
}

function ddDcGetPlayerNames(server, addName, removeName) {
    var names = [];
    var seen = {};
    try {
        if (server && server.players) {
            server.players.forEach(function (pl) {
                if (!pl) return;
                var n = String(pl.username);
                if (removeName && n === removeName) return;
                if (!seen[n]) {
                    seen[n] = true;
                    names.push(n);
                }
            });
        }
    } catch (e) {}
    if (addName && !seen[addName]) {
        names.push(addName);
    }
    return names;
}

function ddDcFormatRoster(names, maxP) {
    if (names.length === 0) return "Đang online: **0/" + maxP + "** *(trống)*";
    return "Đang online (**" + names.length + "/" + maxP + "**): " + names.join(", ");
}

global.doomsdayDiscordEvent = function (evId, evName, nextHourLabel, onlineCount) {
    var colorMap = {
        blood_surge: 15158332,    // đỏ
        xp_tempest: 3066993,      // xanh lá
        iron_dawn: 15844367,      // vàng kim
        lucky_harvest: 10181046   // tím
    };
    var col = colorMap[evId] || 15844367;
    ddDcSendEmbed(
        "✦ Sự kiện bắt đầu: " + evName,
        "Đang áp dụng cho **" + onlineCount + "** người chơi trong server.\nSự kiện kế tiếp lúc **" + nextHourLabel + "**.",
        col,
        false
    );
};

ServerEvents.loaded(function (event) {
    ddDcLastSummaryMs = Date.now();
    ddDcLoadWebhookUrl(true);
    var maxP = ddDcGetMaxPlayers(event.server);
    ddDcSendEmbed(
        "🟢 Server đã khởi động!",
        "Máy chủ **MODDOOMSDAY** đã sẵn sàng đón người chơi (**0/" + maxP + "**).\nSự kiện ngẫu nhiên chạy đúng các mốc giờ tròn (UTC+7).",
        3066993,
        false
    );
});

ServerEvents.unloaded(function (event) {
    ddDcSendEmbed(
        "🔴 Server đang tắt / khởi động lại",
        "Máy chủ tạm ngừng kết nối hoặc đang nạp lại script.",
        15158332,
        true
    );
});

PlayerEvents.loggedIn(function (event) {
    try {
        var name = String(event.player.username);
        var srv = event.server;
        var maxP = ddDcGetMaxPlayers(srv);
        var names = ddDcGetPlayerNames(srv, name, null);
        ddDcSendEmbed(
            "➕ " + name + " đã vào server",
            ddDcFormatRoster(names, maxP),
            5763719,
            false
        );
    } catch (e) {}
});

PlayerEvents.loggedOut(function (event) {
    try {
        var name = String(event.player.username);
        var srv = event.server;
        var maxP = ddDcGetMaxPlayers(srv);
        var names = ddDcGetPlayerNames(srv, null, name);
        ddDcSendEmbed(
            "➖ " + name + " đã rời server",
            ddDcFormatRoster(names, maxP),
            9807270,
            false
        );
    } catch (e) {}
});

ServerEvents.tick(function (event) {
    ddDcTickCounter = ddDcTickCounter + 1;
    if (ddDcTickCounter % DD_DC_CHECK_TICKS !== 0) return;

    var srv = event.server;
    if (!srv) return;

    var now = Date.now();
    if (ddDcLastSummaryMs === 0) {
        ddDcLastSummaryMs = now;
        return;
    }
    if (now - ddDcLastSummaryMs < DD_DC_INTERVAL_MS) return;

    ddDcLastSummaryMs = now;
    var names = ddDcGetPlayerNames(srv, null, null);
    if (names.length === 0) return; // Không spam khi server trống

    var maxP = ddDcGetMaxPlayers(srv);
    ddDcSendEmbed(
        "📊 Trạng thái server định kỳ",
        ddDcFormatRoster(names, maxP),
        3447003,
        false
    );
});

ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    event.register(
        Commands.literal("doomsday_discord")
            .requires(function (src) { return src.hasPermission(2); })
            .then(
                Commands.literal("reload").executes(function (ctx) {
                    var url = ddDcLoadWebhookUrl(true);
                    if (url) {
                        ctx.source.sendSuccess(Text.green("[Discord] Đã nạp lại Webhook URL thành công."), false);
                        return 1;
                    }
                    ctx.source.sendFailure(Text.red("[Discord] Chưa có Webhook URL hợp lệ trong " + DD_DC_CONFIG_PATH));
                    return 0;
                })
            )
            .then(
                Commands.literal("test").executes(function (ctx) {
                    var ok = ddDcSendEmbed(
                        "✅ Kết nối Discord thành công!",
                        "Webhook từ server **MODDOOMSDAY** đang hoạt động bình thường.",
                        3066993,
                        false
                    );
                    if (ok) {
                        ctx.source.sendSuccess(Text.green("[Discord] Đã gửi tin thử lên Discord!"), false);
                        return 1;
                    }
                    ctx.source.sendFailure(Text.red("[Discord] Chưa cấu hình URL trong " + DD_DC_CONFIG_PATH));
                    return 0;
                })
            )
            .then(
                Commands.literal("status").executes(function (ctx) {
                    var srv = ctx.source.server;
                    var names = ddDcGetPlayerNames(srv, null, null);
                    var maxP = ddDcGetMaxPlayers(srv);
                    var ok = ddDcSendEmbed(
                        "📊 Trạng thái server hiện tại",
                        ddDcFormatRoster(names, maxP),
                        3447003,
                        false
                    );
                    if (ok) {
                        ctx.source.sendSuccess(Text.green("[Discord] Đã gửi trạng thái hiện tại lên Discord!"), false);
                        return 1;
                    }
                    ctx.source.sendFailure(Text.red("[Discord] Chưa cấu hình URL trong " + DD_DC_CONFIG_PATH));
                    return 0;
                })
            )
    );
});
