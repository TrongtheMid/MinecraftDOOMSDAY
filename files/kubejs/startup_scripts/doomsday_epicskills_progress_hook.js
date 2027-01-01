// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Hiển thị tiến độ nhiệm vụ trực tiếp bên trong Epic Fight Skill Tree
// - Gắn nút [Tiến độ (X/30)] ở thanh trên cùng (giữa màn hình) -> bấm mở bảng tổng hợp /tiendo.
// - Khi rê chuột vào bất kỳ ô kỹ năng bị khóa nào -> hiện hộp tiến độ nổi (x/y, thanh phần trăm màu) dùng dữ liệu live từ server!

(function () {
    var isClient = false;
    try {
        isClient = Boolean(Platform.isClientEnvironment());
    } catch (e0) {
        try {
            var FMLEnv = Java.loadClass("net.minecraftforge.fml.loading.FMLEnvironment");
            isClient = Boolean(FMLEnv.dist && FMLEnv.dist.isClient());
        } catch (e1) {
            isClient = false;
        }
    }
    if (!isClient) return;

    var SCREEN_CLS = "com.yesman.epicskills.client.gui.screen.SkillTreeScreen";
    var NODE_CLS = "com.yesman.epicskills.client.gui.screen.SkillTreeScreen$TreePage$NodeButton";

    var SKILL_REQS = {
        "epicfight:meteor_slam":        [{ t: "kill", id: "minecraft:ender_dragon", min: 1, label: "Ender Dragon" }],
        "wom:spider_techniques":        [{ t: "kill", id: "minecraft:spider", min: 100, label: "Nhện" }],
        "wom:natural_sprinter":         [
            { t: "kill", id: "wom:lycanth", min: 5, label: "Lycanth" },
            { t: "custom", id: "minecraft:sprint_one_cm", min: 2000000, label: "Chạy nước rút", isCm: true }
        ],
        "wom:aqua_maneuvre":            [
            { t: "kill", id: "minecraft:elder_guardian", min: 6, label: "Elder Guardian" },
            { t: "custom", id: "minecraft:swim_one_cm", min: 600000, label: "Bơi lội", isCm: true }
        ],
        "wom:precise_roll":             [{ t: "custom", id: "minecraft:sprint_one_cm", min: 800000, label: "Chạy nước rút", isCm: true }],
        "wom:arrow_tenacity":           [{ t: "kill", id: "minecraft:skeleton", min: 10, label: "Bộ Xương" }],
        "wom:shooting_style":           [{ t: "kill", id: "minecraft:enderman", min: 5, label: "Enderman" }],
        "wom:punishment_kick":          [{ t: "kill", id: "minecraft:enderman", min: 50, label: "Enderman" }],
        "wom:dodge_master":             [{ t: "kill", id: "minecraft:skeleton", min: 100, label: "Bộ Xương" }],
        "wom:dopamine":                 [{ t: "kill", id: "wom:lycanth", min: 54, label: "Lycanth" }],
        "wom:ender_step":               [{ t: "kill", id: "minecraft:enderman", min: 100, label: "Enderman" }],
        "wom:critical_knowledge":       [
            { t: "kill", id: "minecraft:creeper", min: 100, label: "Creeper" },
            { t: "custom", id: "minecraft:mob_kills", min: 300, label: "Tổng quái" }
        ],
        "wom:dancing_blade":            [
            { t: "kill", id: "minecraft:witch", min: 10, label: "Phù Thủy" },
            { t: "custom", id: "minecraft:mob_kills", min: 300, label: "Tổng quái" }
        ],
        "wom:bull_charge":              [{ t: "kill", id: "minecraft:ravager", min: 40, label: "Ravager" }],
        "wom:lethal_focus":             [
            { t: "kill", id: "wom:evil_skeleton", min: 20, label: "Evil Skeleton" },
            { t: "custom", id: "minecraft:mob_kills", min: 900, label: "Tổng quái" }
        ],
        "wom:lunatic_vivacity":         [{ t: "kill", id: "minecraft:ghast", min: 18, label: "Ghast" }],
        "wom:shulker_cloak":            [{ t: "kill", id: "minecraft:shulker", min: 72, label: "Shulker" }],
        "wom:soul_protection":          [{ t: "kill", id: "minecraft:wither_skeleton", min: 120, label: "Wither Skeleton" }],
        "wom:vampirize":                [{ t: "kill", id: "wom:evil_skeleton", min: 40, label: "Evil Skeleton" }],
        "wom:buster_parade":            [{ t: "kill", id: "wom:hollow", min: 20, label: "Hollow" }],
        "wom:ender_obscuris":           [{ t: "kill", id: "minecraft:enderman", min: 500, label: "Enderman" }],
        "wom:voodoo_magic":             [{ t: "kill", id: "minecraft:evoker", min: 20, label: "Evoker" }],
        "wom:manipulator":              [{ t: "kill", id: "wom:saulomonk", min: 13, label: "Saulomonk" }],
        "wom:perfect_bulwark":          [{ t: "kill", id: "minecraft:guardian", min: 100, label: "Guardian" }],
        "wom:time_travel":              [{ t: "kill", id: "minecraft:enderman", min: 2000, label: "Enderman" }],
        "wom:shadow_step":              [{ t: "kill", id: "minecraft:wither", min: 1, label: "Wither" }],
        "wom:inner_growth":             [{ t: "kill", id: "minecraft:ender_dragon", min: 1, label: "Ender Dragon" }],
        "wom:avatar_of_might":          [{ t: "kill", id: "wom:hollow", min: 100, label: "Hollow" }],
        "wom:all_eyes_on_you":          [{ t: "kill", id: "wom:evil_skeleton", min: 200, label: "Evil Skeleton" }],
        "wom:all_eyes_on_me":           [{ t: "kill", id: "wom:saulomonk", min: 200, label: "Saulomonk" }]
    };

    var SKILL_KEYS = Object.keys(SKILL_REQS);
    var hoverField = null;
    var hoverFieldTried = false;
    var progressBtn = null;
    var lastBtnCount = -1;
    var loggedRenderErr = false;

    function ddMakeComp(str, fmtName) {
        var Comp = Java.loadClass("net.minecraft.network.chat.Component");
        var c = null;
        try { c = Comp.literal(str); } catch (e1) { c = Comp.m_237113_(str); }
        try {
            var ChatFmt = Java.loadClass("net.minecraft.ChatFormatting");
            var f = ChatFmt[fmtName || "GOLD"];
            try { return c.withStyle(f); } catch (es1) {}
            try { return c.m_130940_(f); } catch (es2) {}
        } catch (e2) {}
        return c;
    }

    function ddGetStats() {
        if (typeof global !== "undefined" && global && global.ddEsStats) return global.ddEsStats;
        return { kills: {}, custom: {} };
    }

    function ddCountDone(snap) {
        var done = 0;
        for (var i = 0; i < SKILL_KEYS.length; i++) {
            var reqs = SKILL_REQS[SKILL_KEYS[i]];
            var ok = true;
            for (var j = 0; j < reqs.length; j++) {
                var r = reqs[j];
                var cur = (r.t === "kill") ? Number(snap.kills[r.id] || 0) : Number(snap.custom[r.id] || 0);
                if (cur < r.min) { ok = false; break; }
            }
            if (ok) done++;
        }
        return done;
    }

    function ddSendRequestStats() {
        try {
            if (typeof Client !== "undefined" && Client && Client.player) {
                Client.player.sendData("dd_es_req", {});
            }
        } catch (e) {}
    }

    function ddRunTiendoCommand() {
        try {
            var Mc = Java.loadClass("net.minecraft.client.Minecraft");
            var mc = null;
            try { mc = Mc.getInstance(); } catch (em1) { mc = Mc.m_91087_(); }
            if (!mc) return;
            var p = null;
            try { p = mc.player; } catch (ep1) {}
            if (!p) { try { p = mc.f_91074_; } catch (ep2) {} }
            if (!p) return;
            var conn = null;
            try { conn = p.connection; } catch (ec1) {}
            if (!conn) { try { conn = p.f_108617_; } catch (ec2) {} }
            if (!conn) return;
            try { conn.sendCommand("tiendo"); return; } catch (es1) {}
            try { conn.m_246623_("tiendo"); return; } catch (es2) {}
        } catch (e) {}
    }

    function ddFill(gg, x1, y1, x2, y2, argb) {
        var c = argb | 0;
        try { gg.m_280509_(x1 | 0, y1 | 0, x2 | 0, y2 | 0, c); return; } catch (e1) {}
        try { gg.fill(x1 | 0, y1 | 0, x2 | 0, y2 | 0, c); } catch (e2) {}
    }

    function ddDrawStr(gg, font, str, x, y, argb) {
        var c = argb | 0;
        try { gg.m_280488_(font, String(str), x | 0, y | 0, c); return; } catch (e1) {}
        try { gg.drawString(font, String(str), x | 0, y | 0, c); } catch (e2) {}
    }

    function ddStrW(font, str) {
        try { return Number(font.m_92895_(String(str))) || 0; } catch (e1) {}
        try { return Number(font.width(String(str))) || 0; } catch (e2) {}
        return String(str).length * 6;
    }

    function ddGetScreenSize(screen) {
        var w = 640, h = 360;
        try { if (screen.width > 0) w = Number(screen.width); } catch (e1) {}
        if (w <= 0) { try { w = Number(screen.f_96543_); } catch (e2) {} }
        try { if (screen.height > 0) h = Number(screen.height); } catch (e3) {}
        if (h <= 0) { try { h = Number(screen.f_96544_); } catch (e4) {} }
        return { w: w, h: h };
    }

    function ddGetFont() {
        var Mc = Java.loadClass("net.minecraft.client.Minecraft");
        var mc = null;
        try { mc = Mc.getInstance(); } catch (em1) { mc = Mc.m_91087_(); }
        if (!mc) return null;
        try { if (mc.font) return mc.font; } catch (ef1) {}
        try { return mc.f_91062_; } catch (ef2) {}
        return null;
    }

    function ddGetHoveredSkillId(screen) {
        if (!hoverFieldTried) {
            hoverFieldTried = true;
            try {
                hoverField = screen.getClass().getDeclaredField("hoveringWidget");
                hoverField.setAccessible(true);
            } catch (e) {
                hoverField = null;
            }
        }
        if (!hoverField) return "";
        var w = hoverField.get(screen);
        if (!w) return "";
        if (String(w.getClass().getName()) !== NODE_CLS) return "";
        var sk = w.getSkill();
        if (!sk) return "";
        var rn = sk.getRegistryName();
        return rn ? String(rn.toString()) : "";
    }

    ForgeEvents.onEvent("net.minecraftforge.client.event.ScreenEvent$Init$Post", function (event) {
        try {
            var screen = event.getScreen();
            if (!screen || String(screen.getClass().getName()) !== SCREEN_CLS) return;
            ddSendRequestStats();
            var sz = ddGetScreenSize(screen);
            var done = ddCountDone(ddGetStats());
            lastBtnCount = done;

            var Button = Java.loadClass("net.minecraft.client.gui.components.Button");
            var label = ddMakeComp("Tiến độ (" + done + "/" + SKILL_KEYS.length + ")", "GOLD");
            var onPressFn = function () { ddRunTiendoCommand(); };
            var bw = 104, bh = 18;
            var bx = Math.floor((sz.w - bw) / 2);
            var by = 6;
            var builder = null;
            try { builder = Button.builder(label, onPressFn); } catch (eb1) { builder = Button.m_253074_(label, onPressFn); }
            try { builder.bounds(bx, by, bw, bh); } catch (eb2) { builder.m_252987_(bx, by, bw, bh); }
            try {
                var Tooltip = Java.loadClass("net.minecraft.client.gui.components.Tooltip");
                var ttxt = ddMakeComp("Xem toàn bộ 30 nhiệm vụ mở khóa kỹ năng", "YELLOW");
                var tip = null;
                try { tip = Tooltip.create(ttxt); } catch (et1) { tip = Tooltip.m_257550_(ttxt); }
                try { builder.tooltip(tip); } catch (et2) { builder.m_257505_(tip); }
            } catch (et0) {}
            progressBtn = null;
            try { progressBtn = builder.build(); } catch (eb3) { progressBtn = builder.m_253136_(); }
            event.addListener(progressBtn);
        } catch (e) {
            console.error("[DOOMSDAY-ES-UI] init error: " + e);
        }
    });

    ForgeEvents.onEvent("net.minecraftforge.client.event.ScreenEvent$Render$Post", function (event) {
        try {
            var screen = event.getScreen();
            if (!screen || String(screen.getClass().getName()) !== SCREEN_CLS) return;
            var snap = ddGetStats();

            // Cập nhật số (X/30) trên nút khi có snapshot mới từ server
            if (progressBtn) {
                var doneNow = ddCountDone(snap);
                if (doneNow !== lastBtnCount) {
                    lastBtnCount = doneNow;
                    var newLbl = ddMakeComp("Tiến độ (" + doneNow + "/" + SKILL_KEYS.length + ")", "GOLD");
                    try { progressBtn.setMessage(newLbl); } catch (em1) { try { progressBtn.m_93666_(newLbl); } catch (em2) {} }
                }
            }

            var skillId = ddGetHoveredSkillId(screen);
            if (!skillId) return;
            var reqs = SKILL_REQS[skillId];
            if (!reqs) return;

            var gg = event.getGuiGraphics();
            var font = ddGetFont();
            if (!gg || !font) return;

            var sz = ddGetScreenSize(screen);
            var mx = Number(event.getMouseX()) || 0;
            var my = Number(event.getMouseY()) || 0;

            // Chuẩn bị dòng hiển thị
            var rows = [];
            var maxW = ddStrW(font, "✦ Tiến độ mở khóa");
            for (var i = 0; i < reqs.length; i++) {
                var r = reqs[i];
                var cur = (r.t === "kill") ? Number(snap.kills[r.id] || 0) : Number(snap.custom[r.id] || 0);
                var done = (cur >= r.min);
                var pct = r.min > 0 ? Math.min(1, cur / r.min) : 1;
                var valTxt = r.isCm ? ((cur / 100000).toFixed(2) + "/" + (r.min / 100000).toFixed(2) + " km") : (cur + "/" + r.min);
                var txt = (done ? "✓ " : "• ") + r.label + ": " + valTxt + " (" + Math.round(pct * 100) + "%)";
                var w = ddStrW(font, txt);
                if (w > maxW) maxW = w;
                rows.push({ txt: txt, pct: pct, done: done, cur: cur });
                if (r.realId) {
                    var realVal = Number(snap.kills[r.realId] || 0);
                    var nt = "  (đã giết " + r.realId + ": " + realVal + ")";
                    var nw = ddStrW(font, nt);
                    if (nw > maxW) maxW = nw;
                    rows.push({ txt: nt, pct: -1, done: false, note: true });
                }
            }

            var pad = 6;
            var boxW = Math.max(150, maxW + pad * 2);
            var boxH = 14 + pad * 2;
            for (var k = 0; k < rows.length; k++) boxH += rows[k].note ? 11 : 18;

            // Đặt hộp phía dưới-phải con trỏ (né tooltip gốc của Epic Skills)
            var bx = mx + 12;
            var by = my + 24;
            if (bx + boxW > sz.w - 6) bx = Math.max(6, sz.w - boxW - 6);
            if (by + boxH > sz.h - 6) by = Math.max(6, my - boxH - 12);

            var pose = null;
            try { pose = gg.m_280168_(); } catch (ep1) { try { pose = gg.pose(); } catch (ep2) {} }
            if (pose) {
                try { pose.m_85836_(); } catch (pp1) { try { pose.pushPose(); } catch (pp2) {} }
                try { pose.m_85837_(0, 0, 500); } catch (pt1) { try { pose.translate(0, 0, 500); } catch (pt2) {} }
            }

            // Khung tối viền tím-vàng
            ddFill(gg, bx - 1, by - 1, bx + boxW + 1, by + boxH + 1, 0xFF8B5CF6);
            ddFill(gg, bx, by, bx + boxW, by + boxH, 0xF2141020);
            ddFill(gg, bx, by, bx + boxW, by + 1, 0xFFFBBF24);

            ddDrawStr(gg, font, "✦ Tiến độ mở khóa", bx + pad, by + pad, 0xFFFBBF24);
            var cy = by + pad + 13;
            var barW = boxW - pad * 2;
            for (var ri = 0; ri < rows.length; ri++) {
                var row = rows[ri];
                if (row.note) {
                    ddDrawStr(gg, font, row.txt, bx + pad, cy, 0xFFEF4444);
                    cy += 11;
                    continue;
                }
                var col = row.done ? 0xFF4ADE80 : (row.cur > 0 ? 0xFFFDE047 : 0xFFD1D5DB);
                ddDrawStr(gg, font, row.txt, bx + pad, cy, col);
                cy += 11;
                // Thanh tiến độ
                ddFill(gg, bx + pad, cy, bx + pad + barW, cy + 4, 0xFF2E2640);
                var fw = Math.round(barW * row.pct);
                if (fw > 0) ddFill(gg, bx + pad, cy, bx + pad + fw, cy + 4, row.done ? 0xFF22C55E : 0xFFF59E0B);
                cy += 7;
            }

            if (pose) {
                try { pose.m_85849_(); } catch (po1) { try { pose.popPose(); } catch (po2) {} }
            }
        } catch (e) {
            if (!loggedRenderErr) {
                loggedRenderErr = true;
                console.error("[DOOMSDAY-ES-UI] render error: " + e);
            }
        }
    });
})();
