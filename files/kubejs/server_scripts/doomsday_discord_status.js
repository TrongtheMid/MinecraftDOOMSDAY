// priority: 5
// Biên Niên Sử Tro Tàn — Bảng trạng thái Server trực tiếp trên Discord (tự cập nhật 1 tin nhắn cố định mỗi 30 giây!)
// An toàn & siêu nhẹ:
// - Đọc Webhook URL từ config/doomsday_discord.txt (KHÔNG đẩy lên GitHub công khai).
// - Lưu ID tin nhắn bảng trạng thái tại config/doomsday_discord_msgid.txt (tự sửa đúng 1 tin bằng PATCH, không spam kênh).
// - Dùng java.net.http.HttpClient (Java 17) trên luồng riêng (Thread) nên hỗ trợ PATCH chuẩn và không lag TPS.
// Lệnh OP:
//   /doomsday_discord test    (gửi tin thử lên Discord)
//   /doomsday_discord status  (cập nhật bảng trạng thái cố định ngay lập tức)
//   /doomsday_discord reset   (tạo lại 1 bảng trạng thái cố định mới nếu bảng cũ bị xóa)
//   /doomsday_discord reload  (nạp lại URL từ config/doomsday_discord.txt)

var DD_DC_CONFIG_PATH = "config/doomsday_discord.txt";
var DD_DC_MSGID_PATH = "config/doomsday_discord_msgid.txt";
var DD_DC_INTERVAL_MS = 30 * 1000;           // Tự cập nhật bảng trạng thái mỗi 30 giây
var DD_DC_TZ_OFFSET_MS = 7 * 60 * 60 * 1000; // UTC+7 (giờ Việt Nam)
var DD_DC_CHECK_TICKS = 20;

var ddDcFilesCls = null;
var ddDcPathsCls = null;
var ddDcStringCls = null;
var ddDcCharsetCls = null;
var ddDcThreadCls = null;
var ddDcHttpClientCls = null;
var ddDcHttpReqCls = null;
var ddDcBodyPubCls = null;
var ddDcBodyHdlCls = null;
var ddDcUriCls = null;
var ddDcDurationCls = null;
var ddDcRuntimeCls = null;
var ddDcMgmtCls = null;
var ddDcUtf8 = null;
var ddDcHttpClient = null;
var ddDcClassesTried = false;

var ddDcWebhookUrl = "";
var ddDcConfigLoaded = false;
var ddDcWarnedMissing = false;
var ddDcBoardMsgId = "";
var ddDcMsgIdLoaded = false;
var ddDcBoardBusy = false;
var ddDcTickCounter = 0;
var ddDcLastBoardMs = 0;
var ddDcLastEventName = "";
var ddDcLastEventAtStr = "";

function ddDcEnsureClasses() {
    if (ddDcClassesTried) {
        return (ddDcHttpClient != null && ddDcFilesCls != null && ddDcPathsCls != null && ddDcThreadCls != null);
    }
    ddDcClassesTried = true;
    try {
        ddDcFilesCls = Java.loadClass("java.nio.file.Files");
        ddDcPathsCls = Java.loadClass("java.nio.file.Paths");
        ddDcStringCls = Java.loadClass("java.lang.String");
        ddDcCharsetCls = Java.loadClass("java.nio.charset.StandardCharsets");
        ddDcThreadCls = Java.loadClass("java.lang.Thread");
        ddDcHttpClientCls = Java.loadClass("java.net.http.HttpClient");
        ddDcHttpReqCls = Java.loadClass("java.net.http.HttpRequest");
        ddDcBodyPubCls = Java.loadClass("java.net.http.HttpRequest$BodyPublishers");
        ddDcBodyHdlCls = Java.loadClass("java.net.http.HttpResponse$BodyHandlers");
        ddDcUriCls = Java.loadClass("java.net.URI");
        ddDcDurationCls = Java.loadClass("java.time.Duration");
        try { ddDcRuntimeCls = Java.loadClass("java.lang.Runtime"); } catch (rErr) { ddDcRuntimeCls = null; }
        try { ddDcMgmtCls = Java.loadClass("java.lang.management.ManagementFactory"); } catch (mErr) { ddDcMgmtCls = null; }
        ddDcUtf8 = ddDcCharsetCls.UTF_8;
        ddDcHttpClient = ddDcHttpClientCls.newBuilder()
            .connectTimeout(ddDcDurationCls.ofSeconds(5))
            .build();
        return true;
    } catch (e) {
        console.error("[DOOMSDAY-DISCORD] Cannot load Java 17 HttpClient classes: " + e);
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
                // Bỏ phần query string (?wait=true...) nếu người dùng lỡ dán thừa
                var qIdx = s.indexOf("?");
                if (qIdx >= 0) s = s.substring(0, qIdx);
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

function ddDcLoadMsgId() {
    if (ddDcMsgIdLoaded) return ddDcBoardMsgId;
    ddDcMsgIdLoaded = true;
    ddDcBoardMsgId = "";
    if (!ddDcEnsureClasses()) return "";
    try {
        var p = ddDcPathsCls.get(DD_DC_MSGID_PATH);
        if (ddDcFilesCls.exists(p)) {
            var raw = String(new ddDcStringCls(ddDcFilesCls.readAllBytes(p), "UTF-8")).trim();
            if (/^\d+$/.test(raw)) {
                ddDcBoardMsgId = raw;
            }
        }
    } catch (e) {
        console.warn("[DOOMSDAY-DISCORD] Loi doc message id: " + e);
    }
    return ddDcBoardMsgId;
}

function ddDcSaveMsgId(id) {
    ddDcBoardMsgId = String(id || "").trim();
    ddDcMsgIdLoaded = true;
    if (!ddDcEnsureClasses()) return;
    try {
        var p = ddDcPathsCls.get(DD_DC_MSGID_PATH);
        var bytes = new ddDcStringCls(ddDcBoardMsgId).getBytes("UTF-8");
        ddDcFilesCls.write(p, bytes);
    } catch (e) {
        console.warn("[DOOMSDAY-DISCORD] Loi luu message id: " + e);
    }
}

function ddDcFormatClockVN(ms, withSec) {
    var shifted = ms + DD_DC_TZ_OFFSET_MS;
    var dayMs = 24 * 60 * 60 * 1000;
    var msInDay = ((shifted % dayMs) + dayMs) % dayMs;
    var hh = Math.floor(msInDay / 3600000);
    var mm = Math.floor((msInDay % 3600000) / 60000);
    var ss = Math.floor((msInDay % 60000) / 1000);
    var out = (hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm;
    if (withSec) out += ":" + (ss < 10 ? "0" : "") + ss;
    return out + " (UTC+7)";
}

function ddDcFormatRemainingShort(ms) {
    if (ms <= 0) return "ngay bây giờ";
    var totalSec = Math.ceil(ms / 1000);
    var mins = Math.floor(totalSec / 60);
    var secs = totalSec % 60;
    if (mins > 0) return mins + "p " + secs + "s";
    return secs + "s";
}

function ddDcHttpSend(method, urlStr, jsonPayload, timeoutSec) {
    try {
        var req = ddDcHttpReqCls.newBuilder()
            .uri(ddDcUriCls.create(urlStr))
            .timeout(ddDcDurationCls.ofSeconds(timeoutSec))
            .header("Content-Type", "application/json; charset=UTF-8")
            .header("User-Agent", "MODDOOMSDAY-Server/1.0")
            .method(method, ddDcBodyPubCls.ofString(jsonPayload, ddDcUtf8))
            .build();
        var resp = ddDcHttpClient.send(req, ddDcBodyHdlCls.ofString(ddDcUtf8));
        return {
            status: Number(resp.statusCode()),
            body: String(resp.body() || "")
        };
    } catch (e) {
        console.warn("[DOOMSDAY-DISCORD] HTTP " + method + " error: " + e);
        return { status: -1, body: "" };
    }
}

function ddDcRunAsync(fn) {
    try {
        var worker = new ddDcThreadCls(fn);
        worker.setDaemon(true);
        worker.setName("DoomsdayDiscordWebhook");
        worker.start();
        return true;
    } catch (e) {
        console.warn("[DOOMSDAY-DISCORD] Khong tao duoc thread: " + e);
        return false;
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
                footer: { text: "MODDOOMSDAY • " + ddDcFormatClockVN(Date.now(), false) }
            }
        ]
    });

    if (syncMode) {
        var r = ddDcHttpSend("POST", urlStr, payload, 3);
        return (r.status >= 200 && r.status < 300);
    }
    return ddDcRunAsync(function () {
        var r = ddDcHttpSend("POST", urlStr, payload, 5);
        if (r.status < 200 || r.status >= 300) {
            console.warn("[DOOMSDAY-DISCORD] POST embed HTTP " + r.status);
        }
    });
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

function ddDcGetSystemStats() {
    var ramLine = "";
    var ramPct = 0;
    var cpuLine = "";
    try {
        if (ddDcRuntimeCls != null) {
            var rt = ddDcRuntimeCls.getRuntime();
            var maxB = Number(rt.maxMemory());
            var usedB = Number(rt.totalMemory()) - Number(rt.freeMemory());
            if (maxB > 0) {
                ramPct = Math.round((usedB * 100.0) / maxB);
                var usedGb = (usedB / 1073741824.0).toFixed(2);
                var maxGb = (maxB / 1073741824.0).toFixed(2);
                ramLine = "`" + usedGb + " / " + maxGb + " GB` (" + ramPct + "%)";
            }
        }
    } catch (eRam) {}

    try {
        if (ddDcMgmtCls != null) {
            var osBean = ddDcMgmtCls.getOperatingSystemMXBean();
            var pLoad = -1;
            var sLoad = -1;
            var cores = 0;
            try { if (typeof osBean.getProcessCpuLoad === "function") pLoad = Number(osBean.getProcessCpuLoad()); } catch (eC1) {}
            try { if (typeof osBean.getCpuLoad === "function") sLoad = Number(osBean.getCpuLoad()); } catch (eC2) {}
            try { if (typeof osBean.getAvailableProcessors === "function") cores = Number(osBean.getAvailableProcessors()) || 0; } catch (eC3) {}
            var load = (pLoad >= 0 && !isNaN(pLoad)) ? pLoad : ((sLoad >= 0 && !isNaN(sLoad)) ? sLoad : -1);
            if (load >= 0) {
                var cpuPct = (load * 100.0).toFixed(1);
                cpuLine = "`" + cpuPct + "%`" + (cores > 0 ? (" (" + cores + " luồng)") : "");
            } else {
                cpuLine = "`Đang đo...`" + (cores > 0 ? (" (" + cores + " luồng)") : "");
            }
        }
    } catch (eCpu) {}

    return {
        ramLine: ramLine,
        ramPct: ramPct,
        cpuLine: cpuLine
    };
}

function ddDcBuildBoardPayload(isOnline, names, maxP) {
    var lines = [];
    var embedColor = isOnline ? 3066993 : 15158332;
    if (isOnline) {
        lines.push("**Trạng thái:** 🟢 ONLINE");
        if (names.length === 0) {
            lines.push("**Người chơi:** `0/" + maxP + "` *(server đang trống)*");
        } else {
            lines.push("**Người chơi:** `" + names.length + "/" + maxP + "` — " + names.join(", "));
        }
        var sys = ddDcGetSystemStats();
        if (sys.ramLine) {
            lines.push("**RAM:** " + sys.ramLine);
            if (sys.ramPct >= 93) embedColor = 15158332;      // đỏ cảnh báo
            else if (sys.ramPct >= 85) embedColor = 15105570; // cam cảnh báo
        }
        if (sys.cpuLine) {
            lines.push("**CPU:** " + sys.cpuLine);
        }
        try {
            if (typeof global !== "undefined" && global && global.doomsdayGetNextEventInfo) {
                var info = global.doomsdayGetNextEventInfo();
                if (info && info.enabled) {
                    lines.push("**Sự kiện kế tiếp:** `" + info.hourLabel + "` *(còn " + ddDcFormatRemainingShort(info.remainMs) + ")*");
                } else {
                    lines.push("**Sự kiện:** Đang tắt");
                }
            }
        } catch (evErr) {}
        if (ddDcLastEventName) {
            lines.push("**Sự kiện gần nhất:** " + ddDcLastEventName + (ddDcLastEventAtStr ? (" *(lúc " + ddDcLastEventAtStr + ")*") : ""));
        }
    } else {
        lines.push("**Trạng thái:** 🔴 OFFLINE / Đang khởi động lại");
        lines.push("**Người chơi:** `0/" + maxP + "`");
    }

    return JSON.stringify({
        username: "Biên Niên Sử Tro Tàn",
        embeds: [
            {
                title: "📡 TRẠNG THÁI SERVER MODDOOMSDAY",
                description: lines.join("\n"),
                color: embedColor,
                footer: { text: "Tự cập nhật mỗi 30 giây • " + ddDcFormatClockVN(Date.now(), true) }
            }
        ]
    });
}

function ddDcPushBoard(urlStr, payload, syncMode) {
    var timeoutSec = syncMode ? 3 : 5;
    var msgId = ddDcLoadMsgId();
    if (msgId) {
        var patchRes = ddDcHttpSend("PATCH", urlStr + "/messages/" + msgId, payload, timeoutSec);
        if (patchRes.status >= 200 && patchRes.status < 300) {
            return;
        }
        if (patchRes.status === 404) {
            // Bảng trạng thái cũ đã bị xóa trên Discord -> tạo bảng mới
            ddDcSaveMsgId("");
        } else {
            console.warn("[DOOMSDAY-DISCORD] PATCH board HTTP " + patchRes.status);
            return;
        }
    }

    var postRes = ddDcHttpSend("POST", urlStr + "?wait=true", payload, timeoutSec);
    if (postRes.status >= 200 && postRes.status < 300 && postRes.body) {
        try {
            var parsed = JSON.parse(postRes.body);
            if (parsed && parsed.id) {
                ddDcSaveMsgId(String(parsed.id));
                console.info("[DOOMSDAY-DISCORD] Da tao bang trang thai co dinh (message_id=" + parsed.id + ").");
            }
        } catch (jErr) {
            console.warn("[DOOMSDAY-DISCORD] Khong parse duoc message_id tu Discord: " + jErr);
        }
    } else {
        console.warn("[DOOMSDAY-DISCORD] POST board HTTP " + postRes.status);
    }
}

function ddDcUpdateBoard(server, isOnline, addName, removeName, syncMode) {
    var urlStr = ddDcLoadWebhookUrl(false);
    if (!urlStr) return false;

    var maxP = ddDcGetMaxPlayers(server);
    var names = isOnline ? ddDcGetPlayerNames(server, addName, removeName) : [];
    var payload = ddDcBuildBoardPayload(isOnline, names, maxP);
    ddDcLastBoardMs = Date.now();

    if (syncMode) {
        ddDcPushBoard(urlStr, payload, true);
        return true;
    }

    if (ddDcBoardBusy) return false;
    ddDcBoardBusy = true;
    var started = ddDcRunAsync(function () {
        try {
            ddDcPushBoard(urlStr, payload, false);
        } finally {
            ddDcBoardBusy = false;
        }
    });
    if (!started) ddDcBoardBusy = false;
    return started;
}

global.doomsdayDiscordEvent = function (evId, evName, nextHourLabel, onlineCount) {
    ddDcLastEventName = String(evName || "");
    ddDcLastEventAtStr = ddDcFormatClockVN(Date.now(), false).replace(" (UTC+7)", "");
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
    ddDcLoadWebhookUrl(true);
    ddDcUpdateBoard(event.server, true, null, null, false);
});

ServerEvents.unloaded(function (event) {
    ddDcUpdateBoard(event.server, false, null, null, true);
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
        ddDcUpdateBoard(srv, true, name, null, false);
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
        ddDcUpdateBoard(srv, true, null, name, false);
    } catch (e) {}
});

ServerEvents.tick(function (event) {
    ddDcTickCounter = ddDcTickCounter + 1;
    if (ddDcTickCounter % DD_DC_CHECK_TICKS !== 0) return;

    var srv = event.server;
    if (!srv) return;

    var now = Date.now();
    if (ddDcLastBoardMs === 0) {
        ddDcUpdateBoard(srv, true, null, null, false);
        return;
    }
    if (now - ddDcLastBoardMs < DD_DC_INTERVAL_MS) return;

    ddDcUpdateBoard(srv, true, null, null, false);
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
                        "Webhook từ server **MODDOOMSDAY** đang hoạt động bình thường (bảng trạng thái tự sửa mỗi 30 giây).",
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
                    var ok = ddDcUpdateBoard(ctx.source.server, true, null, null, false);
                    if (ok) {
                        ctx.source.sendSuccess(Text.green("[Discord] Đã cập nhật bảng trạng thái ngay lập tức!"), false);
                        return 1;
                    }
                    ctx.source.sendFailure(Text.red("[Discord] Chưa cấu hình URL (hoặc đang bận cập nhật)."));
                    return 0;
                })
            )
            .then(
                Commands.literal("reset").executes(function (ctx) {
                    ddDcSaveMsgId("");
                    var ok = ddDcUpdateBoard(ctx.source.server, true, null, null, false);
                    if (ok) {
                        ctx.source.sendSuccess(Text.green("[Discord] Đã tạo bảng trạng thái cố định mới trên Discord!"), false);
                        return 1;
                    }
                    ctx.source.sendFailure(Text.red("[Discord] Chưa cấu hình URL trong " + DD_DC_CONFIG_PATH));
                    return 0;
                })
            )
    );
});
