// priority: 1
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Nhân hệ số Kinh Nghiệm (XP) nhận vào từ MỌI nguồn
// - Hook PlayerXpEvent$XpChange nằm ở startup_scripts/doomsday_boss_combat_hook.js
//   -> áp dụng cho TẤT CẢ điểm XP đi vào người chơi: quái, boss, đào quặng, nung lò, câu cá, nhân giống,
//      giao dịch dân làng, bình kinh nghiệm, đá mài, thưởng FTB Quests (xp points), sự kiện giờ, lệnh /xp add ... points...
// - Dùng bộ tích lũy phần lẻ theo từng người chơi để các viên 1 XP vẫn nhận đúng trung bình x2.0 (hỗ trợ cả hệ số lẻ).
// - Không nhân XP âm (lúc tiêu XP) và không nhân khi doomsday_keep_xp.js khôi phục XP lúc hồi sinh.
// - Không cần cập nhật client; cần restart server 1 lần để nạp hook startup_scripts.
// - Lệnh OP (lưu vĩnh viễn): /xpmult status | set <hệ số> | on | off | reset

var DD_XPMULT_DATA_KEY = "doomsday_xp_mult";
var DD_XPMULT_CFG_VER = 2;
var DD_XPMULT_DEFAULTS = {
    enabled: true,
    mult: 2.0
};

var DD_XPMULT_CFG = {
    enabled: DD_XPMULT_DEFAULTS.enabled,
    mult: DD_XPMULT_DEFAULTS.mult
};

var ddXpRemMap = {};
var ddXpErrLogged = false;

function ddXpMultLoadConfig(srv) {
    if (!srv || !srv.persistentData) return;
    try {
        if (!srv.persistentData.contains(DD_XPMULT_DATA_KEY)) {
            ddXpMultSaveConfig(srv);
            return;
        }
        var tag = srv.persistentData.getCompound(DD_XPMULT_DATA_KEY);
        var ver = tag.contains("cfgVer") ? Number(tag.getInt("cfgVer")) : 0;
        if (ver < DD_XPMULT_CFG_VER) {
            ddXpMultSaveConfig(srv);
            return;
        }
        if (tag.contains("enabled")) DD_XPMULT_CFG.enabled = Boolean(tag.getBoolean("enabled"));
        if (tag.contains("mult")) {
            var m = Number(tag.getDouble("mult"));
            if (!isNaN(m) && m >= 0.0 && m <= 20.0) DD_XPMULT_CFG.mult = m;
        }
    } catch (e) {}
}

function ddXpMultSaveConfig(srv) {
    if (!srv || !srv.persistentData) return;
    try {
        var tag = srv.persistentData.getCompound(DD_XPMULT_DATA_KEY);
        tag.putInt("cfgVer", DD_XPMULT_CFG_VER);
        tag.putBoolean("enabled", Boolean(DD_XPMULT_CFG.enabled));
        tag.putDouble("mult", Number(DD_XPMULT_CFG.mult));
        srv.persistentData.put(DD_XPMULT_DATA_KEY, tag);
    } catch (e) {}
}

ServerEvents.loaded(function (event) {
    ddXpMultLoadConfig(event.server);
    console.info("[DOOMSDAY-XPMULT] Loaded OK (enabled=" + DD_XPMULT_CFG.enabled + ", mult=x" + DD_XPMULT_CFG.mult.toFixed(2) + ").");
});

PlayerEvents.loggedOut(function (event) {
    try {
        if (!event || !event.player) return;
        var name = String(event.player.username || "");
        if (name && ddXpRemMap[name] !== undefined) delete ddXpRemMap[name];
    } catch (e) {}
});

global.doomsdayOnXpChange = function (event) {
    try {
        if (!DD_XPMULT_CFG.enabled || DD_XPMULT_CFG.mult === 1.0 || !event) return;
        var player = (typeof event.getEntity === "function") ? event.getEntity() : event.entity;
        if (!player) return;

        // Chỉ chạy phía server
        try {
            var lvl = (typeof player.getLevel === "function") ? player.getLevel()
                : ((typeof player.m_9236_ === "function") ? player.m_9236_() : player.level);
            if (!lvl) return;
            if (typeof lvl.isClientSide === "function" && lvl.isClientSide()) return;
            if (lvl.f_46443_ === true) return;
        } catch (le) { return; }

        var amt = Number(typeof event.getAmount === "function" ? event.getAmount() : event.amount);
        if (isNaN(amt) || amt <= 0) return;

        var name = "";
        try {
            if (typeof player.getGameProfile === "function" && player.getGameProfile()) {
                name = String(player.getGameProfile().getName() || "");
            } else if (typeof player.m_36316_ === "function" && player.m_36316_()) {
                name = String(player.m_36316_().getName() || "");
            } else if (player.username) {
                name = String(player.username);
            }
        } catch (ne) {}
        if (name && typeof global !== "undefined" && global && global.doomsdayXpIgnorePlayers && global.doomsdayXpIgnorePlayers[name]) {
            return;
        }

        var remKey = name || "_default";
        var exact = amt * DD_XPMULT_CFG.mult + Number(ddXpRemMap[remKey] || 0.0);
        var out = Math.floor(exact + 1e-9);
        ddXpRemMap[remKey] = Math.max(0.0, exact - out);
        if (out > 2147483647) out = 2147483647;
        if (out < 0) out = 0;

        if (out !== amt && typeof event.setAmount === "function") {
            event.setAmount(out);
        }
    } catch (err) {
        if (!ddXpErrLogged) {
            ddXpErrLogged = true;
            try { console.error("[DOOMSDAY-XPMULT] Error: " + err); } catch (e2) {}
        }
    }
};

ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    var Arguments = event.arguments;

    function showStatus(ctx) {
        ctx.source.sendSuccess(
            Text.gold("✦ Hệ số Kinh Nghiệm (XP): ").append(
                Text.white((DD_XPMULT_CFG.enabled ? "ĐANG BẬT" : "ĐANG TẮT")
                    + " | x" + DD_XPMULT_CFG.mult.toFixed(2)
                    + " (mọi nguồn điểm XP, giữ phần lẻ chính xác)")
            ), false
        );
        return 1;
    }

    event.register(
        Commands.literal("xpmult")
            .requires(function (src) { return src.hasPermission(2); })
            .executes(showStatus)
            .then(Commands.literal("status").executes(showStatus))
            .then(Commands.literal("on").executes(function (ctx) {
                DD_XPMULT_CFG.enabled = true;
                ddXpMultSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.green("✓ ĐÃ BẬT nhân XP x" + DD_XPMULT_CFG.mult.toFixed(2) + "."), false);
                return 1;
            }))
            .then(Commands.literal("off").executes(function (ctx) {
                DD_XPMULT_CFG.enabled = false;
                ddXpMultSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.yellow("Đã TẮT nhân XP (về x1.00)."), false);
                return 1;
            }))
            .then(Commands.literal("reset").executes(function (ctx) {
                DD_XPMULT_CFG.enabled = true;
                DD_XPMULT_CFG.mult = DD_XPMULT_DEFAULTS.mult;
                ddXpRemMap = {};
                ddXpMultSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.gold("↺ Đã đặt lại mặc định: BẬT, x2.00 XP."), false);
                return 1;
            }))
            .then(
                Commands.literal("set").then(
                    Commands.argument("he_so", Arguments.STRING.create(event)).executes(function (ctx) {
                        var raw = String(Arguments.STRING.getResult(ctx, "he_so") || "").trim().replace(",", ".");
                        var val = parseFloat(raw);
                        if (isNaN(val) || val < 0 || val > 20) {
                            ctx.source.sendFailure(Text.red("Nhập hệ số từ 0 đến 20 (VD: /xpmult set 1.5)"));
                            return 0;
                        }
                        DD_XPMULT_CFG.mult = val;
                        DD_XPMULT_CFG.enabled = true;
                        ddXpRemMap = {};
                        ddXpMultSaveConfig(ctx.source.server);
                        ctx.source.sendSuccess(Text.green("✓ Đã đặt hệ số XP = x" + val.toFixed(2) + " (áp dụng ngay)."), false);
                        return 1;
                    })
                )
            )
    );
});
