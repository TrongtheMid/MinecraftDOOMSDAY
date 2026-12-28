// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Sắp xếp trang chọn Skill Tree (3 nhánh gốc ở trên, 4 nhánh mới ở dưới)
// + Gắn nút [Tẩy điểm (-20%)] ngay trên CẢ màn hình chọn nhánh lẫn bên trong từng trang Skill Tree.
// Bấm lần 1 -> chuyển sang đỏ [Xác nhận tẩy (-20%)?] (tự hủy sau 5s)
// Bấm lần 2 -> tẩy toàn bộ kỹ năng, mất 20% tổng điểm (giống hệt Amnesia Scroll), đồng bộ tức thì.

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

    var TOP_ORDER = ["alchemist", "cook", "hunter"];
    var BOTTOM_ORDER = ["soldier", "mage", "guardian", "prospector"];
    var confirmUntilMs = 0;

    function ddMakeComp(str, isDanger) {
        var c = null;
        try {
            var Comp = Java.loadClass("net.minecraft.network.chat.Component");
            c = Comp.literal(str);
        } catch (e1) {
            try {
                var Comp2 = Java.loadClass("net.minecraft.network.chat.Component");
                c = Comp2.m_237113_(str);
            } catch (e2) {
                return Text.of(str);
            }
        }
        try {
            var ChatFmt = Java.loadClass("net.minecraft.ChatFormatting");
            var fmt = isDanger ? ChatFmt.RED : ChatFmt.GOLD;
            try { return c.withStyle(fmt); } catch (es1) {}
            try { return c.m_130940_(fmt); } catch (es2) {}
        } catch (e3) {}
        return c;
    }

    function ddSetMsg(btn, comp) {
        try { btn.setMessage(comp); return; } catch (e1) {}
        try { btn.m_93666_(comp); return; } catch (e2) {}
    }

    function ddGetScreenSize(screen) {
        var w = 640, h = 360;
        try { if (screen.width > 0) w = Number(screen.width); } catch (e1) {}
        if (w <= 0) { try { w = Number(screen.f_96543_); } catch (e2) {} }
        try { if (screen.height > 0) h = Number(screen.height); } catch (e3) {}
        if (h <= 0) { try { h = Number(screen.f_96544_); } catch (e4) {} }
        return { w: w, h: h };
    }

    function ddGetWidgetDim(w, isWidth, fallback) {
        try { return Number(isWidth ? w.getWidth() : w.getHeight()); } catch (e1) {}
        try { return Number(isWidth ? w.m_5711_() : w.m_93694_()); } catch (e2) {}
        try { return Number(isWidth ? w.f_93618_ : w.f_93619_); } catch (e3) {}
        return fallback;
    }

    function ddSetWidgetPos(w, x, y) {
        var xi = Math.round(x);
        var yi = Math.round(y);
        try { w.setX(xi); w.setY(yi); return; } catch (e1) {}
        try { w.m_252865_(xi); w.m_253211_(yi); return; } catch (e2) {}
        try { w.setPosition(xi, yi); return; } catch (e3) {}
        try { w.f_93620_ = xi; w.f_93621_ = yi; } catch (e4) {}
    }

    function ddGetChildren(screen) {
        try { return screen.children(); } catch (e1) {}
        try { return screen.m_6702_(); } catch (e2) {}
        return null;
    }

    function ddGetTreePath(btn) {
        try {
            var f = btn.getClass().getDeclaredField("skillTreeId");
            f.setAccessible(true);
            var id = f.get(btn);
            if (!id) return "";
            try { return String(id.getPath()); } catch (ep1) {}
            try { return String(id.m_135815_()); } catch (ep2) {}
            var s = String(id);
            var colon = s.indexOf(":");
            return (colon >= 0) ? s.substring(colon + 1) : s;
        } catch (e) {
            return "";
        }
    }

    function ddSendRespecConfirm() {
        try {
            if (typeof Client !== "undefined" && Client && Client.player) {
                try { Client.player.sendData("dd_respec_confirm", {}); return; } catch (ed1) {}
            }
        } catch (ed0) {}
        try {
            var Mc = Java.loadClass("net.minecraft.client.Minecraft");
            var mc = null;
            try { mc = Mc.getInstance(); } catch (em1) { mc = Mc.m_91087_(); }
            if (!mc) return;
            var player = null;
            try { player = mc.player; } catch (ep1) {}
            if (!player) { try { player = mc.f_91074_; } catch (ep2) {} }
            if (!player) return;
            var conn = null;
            try { conn = player.connection; } catch (ec1) {}
            if (!conn) { try { conn = player.f_108617_; } catch (ec2) {} }
            if (!conn) return;
            try { conn.sendCommand("taydiem confirm"); return; } catch (es1) {}
            try { conn.m_246623_("taydiem confirm"); return; } catch (es2) {}
        } catch (e) {
            console.error("[LUCGIOI-RESPEC-UI] sendConfirm error: " + e);
        }
    }

    function ddAddResetButton(event, bx, by, bw, bh) {
        var Button = Java.loadClass("net.minecraft.client.gui.components.Button");
        var onPressFn = function (b) {
            var now = Date.now();
            if (now > confirmUntilMs) {
                confirmUntilMs = now + 5000;
                ddSetMsg(b, ddMakeComp("Xác nhận tẩy (-20%)?", true));
            } else {
                confirmUntilMs = 0;
                ddSetMsg(b, ddMakeComp("Tẩy điểm (-20%)", false));
                ddSendRespecConfirm();
            }
        };

        var label = ddMakeComp("Tẩy điểm (-20%)", false);
        var builder = null;
        try { builder = Button.builder(label, onPressFn); } catch (eb1) { builder = Button.m_253074_(label, onPressFn); }
        try { builder.bounds(bx, by, bw, bh); } catch (eb2) { builder.m_252987_(bx, by, bw, bh); }

        try {
            var Tooltip = Java.loadClass("net.minecraft.client.gui.components.Tooltip");
            var tipTxt = ddMakeComp("Tẩy toàn bộ kỹ năng, mất 20% tổng điểm (bấm 2 lần)", false);
            var tip = null;
            try { tip = Tooltip.create(tipTxt); } catch (et1) { tip = Tooltip.m_257550_(tipTxt); }
            try { builder.tooltip(tip); } catch (et2) { builder.m_257505_(tip); }
        } catch (et0) {}

        var btn = null;
        try { btn = builder.build(); } catch (eb3) { btn = builder.m_253136_(); }
        event.addListener(btn);
    }

    function ddArrangeSelectionButtons(screen, sw, sh) {
        var kids = ddGetChildren(screen);
        if (!kids) return null;

        var topMap = {};
        var botMap = {};
        var topExtras = [];
        var botExtras = [];
        var allBtns = [];

        var size = Number(kids.size());
        for (var i = 0; i < size; i++) {
            var w = kids.get(i);
            if (!w) continue;
            var cname = String(w.getClass().getName());
            if (cname !== "daripher.skilltree.client.widget.SkillTreeSelectionButton") continue;
            var path = ddGetTreePath(w);
            allBtns.push(w);
            if (TOP_ORDER.indexOf(path) !== -1) {
                topMap[path] = w;
            } else if (BOTTOM_ORDER.indexOf(path) !== -1) {
                botMap[path] = w;
            } else {
                botExtras.push(w);
            }
        }
        if (allBtns.length === 0) return null;

        var topRow = [];
        for (var t = 0; t < TOP_ORDER.length; t++) {
            if (topMap[TOP_ORDER[t]]) topRow.push(topMap[TOP_ORDER[t]]);
        }
        for (var te = 0; te < topExtras.length; te++) topRow.push(topExtras[te]);

        var botRow = [];
        for (var b = 0; b < BOTTOM_ORDER.length; b++) {
            if (botMap[BOTTOM_ORDER[b]]) botRow.push(botMap[BOTTOM_ORDER[b]]);
        }
        for (var be = 0; be < botExtras.length; be++) botRow.push(botExtras[be]);

        var bw = ddGetWidgetDim(allBtns[0], true, 38);
        var bh = ddGetWidgetDim(allBtns[0], false, 38);
        var gapX = 12;
        var gapY = 12;

        // Căn giữa 2 hàng đúng giữa màn hình (nút Tẩy điểm đã đưa lên góc trên bên trái)
        var totalH = bh * 2 + gapY;
        var topY = Math.floor((sh - totalH) / 2);
        var botY = topY + bh + gapY;

        if (topRow.length > 0) {
            var topW = topRow.length * bw + (topRow.length - 1) * gapX;
            var topStartX = Math.floor((sw - topW) / 2);
            for (var ti = 0; ti < topRow.length; ti++) {
                ddSetWidgetPos(topRow[ti], topStartX + ti * (bw + gapX), topY);
            }
        }
        if (botRow.length > 0) {
            var botW = botRow.length * bw + (botRow.length - 1) * gapX;
            var botStartX = Math.floor((sw - botW) / 2);
            for (var bi = 0; bi < botRow.length; bi++) {
                ddSetWidgetPos(botRow[bi], botStartX + bi * (bw + gapX), botY);
            }
        }
        return botY + bh;
    }

    ForgeEvents.onEvent("net.minecraftforge.client.event.ScreenEvent$Init$Post", function (event) {
        try {
            var screen = event.getScreen();
            if (!screen) return;
            var clsName = String(screen.getClass().getName());
            if (clsName !== "daripher.skilltree.client.screen.SkillTreeSelectionScreen"
                && clsName !== "daripher.skilltree.client.screen.SkillTreeScreen") {
                return;
            }

            confirmUntilMs = 0;
            var sz = ddGetScreenSize(screen);
            var btnW = 132;
            var btnH = 20;
            var bx = 10;
            var by = 8;

            if (clsName === "daripher.skilltree.client.screen.SkillTreeSelectionScreen") {
                ddArrangeSelectionButtons(screen, sz.w, sz.h);
            }
            ddAddResetButton(event, bx, by, btnW, btnH);
        } catch (e) {
            console.error("[LUCGIOI-RESPEC-UI] init error: " + e);
        }
    });
})();
