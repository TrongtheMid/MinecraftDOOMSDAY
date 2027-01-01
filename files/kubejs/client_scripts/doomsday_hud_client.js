// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — HUD nhiệm vụ cố định GÓC TRÊN BÊN PHẢI (tự co giãn khít 100% theo chữ)
// Dùng font.width() của Minecraft để đo đúng độ rộng thực tế từng dòng (tự thu gọn/nở rộng theo nhiệm vụ).
// Đồng thời đặt dưới thanh FPS góc trên phải (baseY = 13) để không bao giờ bị đè chữ FPS.

var hcPainterCls = null;
var hcTagCls = null;
var hcMcCls = null;
var hcClassesTried = false;
var hcState = null;
var hcLastW = -1;
var hcPrevHasL3 = false;
var hcDrawnIds = {};
var hcIds = [
    "dd_hud_header_bg",
    "dd_hud_header_txt",
    "dd_hud_bg",
    "dd_hud_top",
    "dd_hud_left",
    "dd_hud_div",
    "dd_hud_stage",
    "dd_hud_title",
    "dd_hud_line1",
    "dd_hud_line2",
    "dd_hud_line3",
    "dd_hud_footer"
];

function hcEnsureClasses() {
    if (hcClassesTried) return (hcPainterCls != null && hcTagCls != null);
    hcClassesTried = true;
    try {
        hcPainterCls = Java.loadClass("dev.latvian.mods.kubejs.client.painter.Painter");
        hcTagCls = Java.loadClass("net.minecraft.nbt.CompoundTag");
        try { hcMcCls = Java.loadClass("net.minecraft.client.Minecraft"); } catch (hcMcErr) { hcMcCls = null; }
        console.info("[DOOMSDAY-HUD-CLI] Loaded Painter + CompoundTag OK.");
        return true;
    } catch (hcErr) {
        console.error("[DOOMSDAY-HUD-CLI] Failed to load Painter classes: " + hcErr);
        return false;
    }
}

function hcClearPaint() {
    if (!hcEnsureClasses()) return;
    try {
        var rmRoot = new hcTagCls();
        var any = false;
        for (var i = 0; i < hcIds.length; i++) {
            var id = hcIds[i];
            if (!hcDrawnIds[id]) continue;
            var rmObj = new hcTagCls();
            rmObj.putBoolean("remove", true);
            rmRoot.put(id, rmObj);
            delete hcDrawnIds[id];
            any = true;
        }
        if (any) hcPainterCls.INSTANCE.paint(rmRoot);
    } catch (hcClrErr) {}
}

function hcMakeRect(x, y, w, h, color, z) {
    var r = new hcTagCls();
    r.putString("type", "rectangle");
    r.putInt("x", x);
    r.putInt("y", y);
    r.putInt("w", w);
    r.putInt("h", h);
    r.putString("alignX", "left");
    r.putString("alignY", "top");
    r.putString("color", color);
    r.putString("draw", "ingame");
    r.putInt("z", z);
    return r;
}

function hcMakeText(txt, x, y, scale, color, z, centered) {
    var t = new hcTagCls();
    t.putString("type", "text");
    t.putString("text", String(txt || ""));
    t.putInt("x", x);
    t.putInt("y", y);
    t.putFloat("scale", scale);
    t.putBoolean("shadow", false);
    t.putBoolean("centered", Boolean(centered));
    t.putString("color", color);
    t.putString("alignX", "left");
    t.putString("alignY", "top");
    t.putString("draw", "ingame");
    t.putInt("z", z);
    return t;
}

function hcGetScaledW() {
    try {
        if (typeof Client === "undefined" || !Client || !Client.window) return 0;
        if (typeof Client.window.getGuiScaledWidth === "function") {
            return Number(Client.window.getGuiScaledWidth()) || 0;
        }
        if (typeof Client.window.m_85445_ === "function") {
            return Number(Client.window.m_85445_()) || 0;
        }
    } catch (hcWErr) {}
    return 0;
}

function hcGetFont() {
    try {
        if (typeof Client !== "undefined" && Client && Client.font) return Client.font;
    } catch (hcFErr1) {}
    try {
        if (hcMcCls != null) {
            var inst = null;
            if (typeof hcMcCls.getInstance === "function") inst = hcMcCls.getInstance();
            else if (typeof hcMcCls.m_91087_ === "function") inst = hcMcCls.m_91087_();
            if (inst != null) {
                if (inst.font) return inst.font;
                if (inst.f_91062_) return inst.f_91062_;
            }
        }
    } catch (hcFErr2) {}
    return null;
}

// Ước lượng độ rộng theo đúng tỉ lệ chữ Minecraft (fallback nếu không lấy được font object)
function hcEstimateWidth(raw) {
    var s = String(raw || "");
    var w = 0;
    var bold = false;
    for (var i = 0; i < s.length; i++) {
        var ch = s.charAt(i);
        if (ch === "§" && i + 1 < s.length) {
            var code = s.charAt(i + 1).toLowerCase();
            if (code === "l") bold = true;
            else if (code === "r" || "0123456789abcdef".indexOf(code) >= 0) bold = false;
            i++;
            continue;
        }
        var cw = 5.4;
        if ("i!.,:;|'".indexOf(ch) >= 0) cw = 2;
        else if ("l`".indexOf(ch) >= 0) cw = 3;
        else if ("It []()".indexOf(ch) >= 0) cw = 4;
        else if ("fk<>".indexOf(ch) >= 0) cw = 5;
        else if ("→•".indexOf(ch) >= 0) cw = 5;
        else if ("—✦".indexOf(ch) >= 0) cw = 7;
        else if (ch === " ") cw = 3.5;
        w += cw + (bold ? 1 : 0);
    }
    return w;
}

// Đo độ rộng pixel thực tế bằng Font.width() của Minecraft (tự co giãn chính xác tuyệt đối)
function hcMeasureScaled(raw, scale) {
    var s = String(raw || "");
    if (s.length === 0) return 0;
    var font = hcGetFont();
    var px = -1;
    if (font != null) {
        try {
            if (typeof font.width === "function") px = Number(font.width(s));
            else if (typeof font.m_92895_ === "function") px = Number(font.m_92895_(s));
        } catch (hcMwErr) {
            px = -1;
        }
    }
    if (px <= 0 || isNaN(px)) {
        px = hcEstimateWidth(s);
    }
    return px * scale;
}

function hcDrawTopRight() {
    if (!hcEnsureClasses()) return;
    if (!hcState || hcState.hidden || hcState.mode === "sidebar") {
        hcClearPaint();
        return;
    }

    var sw = hcGetScaledW();
    if (sw <= 0) return;
    hcLastW = sw;

    // Tỉ lệ ~80% chuẩn gọn, TỰ CO GIÃN sát khít theo đúng độ dài chữ từng nhiệm vụ
    var sHeader = 0.80;
    var sStage = 0.76;
    var sTitle = 0.80;
    var sLine = 0.73;
    var sFooter = 0.70;

    var headerTxt = "§6§l✦ NHIỆM VỤ CHÍNH ✦";
    var stageTxt = "§l" + hcState.stage;
    var titleTxt = "§f§l" + hcState.title;
    var line1Txt = "§7" + hcState.line1;
    var line2Txt = "§7" + hcState.line2;
    var hasL3 = hcState.line3 && hcState.line3.length > 0;
    var line3Txt = hasL3 ? ("§7" + hcState.line3) : "";
    var footerTxt = "§e/hud §8ẩn | §b/phim §8nút | §6] §7sách";

    var maxW = Math.max(
        hcMeasureScaled(headerTxt, sHeader),
        hcMeasureScaled(stageTxt, sStage),
        hcMeasureScaled(titleTxt, sTitle),
        hcMeasureScaled(line1Txt, sLine),
        hcMeasureScaled(line2Txt, sLine),
        hasL3 ? hcMeasureScaled(line3Txt, sLine) : 0,
        hcMeasureScaled(footerTxt, sFooter)
    );

    // Chừa đúng 4px lề trái + 4px lề phải, không bao giờ thừa đen hay tràn chữ
    var padX = 4;
    var boxW = Math.min(Math.max(80, sw - 6), Math.ceil(maxW) + padX * 2);
    var baseX = Math.max(2, sw - boxW - 2);
    var textX = baseX + padX;
    // Đặt ngay dưới bộ đếm FPS góc trên phải (y = 13)
    var baseY = 13;
    var headerH = 11;
    var rowH = 9;
    var bodyY = baseY + headerH;
    var accent = hcState.accent || "#FFFFD700";

    // Tính vị trí Y từng dòng trước để chiều cao box ôm sát dòng cuối cùng (không thừa đáy)
    var divY = bodyY + 1;
    var y = bodyY + 4;
    var yStage = y; y += rowH;
    var yTitle = y; y += rowH;
    var yLine1 = y; y += rowH;
    var yLine2 = y; y += rowH;
    var yLine3 = y;
    if (hasL3) y += rowH;
    y += 4; // khoảng trống nhỏ trước dòng phím tắt
    var yFooter = y;
    var footerPxH = Math.ceil(9 * sFooter);
    var bodyH = (yFooter - bodyY) + footerPxH + 2;

    try {
        var root = new hcTagCls();

        // Thanh tiêu đề (#66000000 giống Scoreboard Sidebar gốc)
        root.put("dd_hud_header_bg", hcMakeRect(baseX, baseY, boxW, headerH, "#66000000", 0));
        hcDrawnIds["dd_hud_header_bg"] = true;
        root.put("dd_hud_header_txt", hcMakeText(headerTxt, Math.round(baseX + boxW / 2), baseY + 2, sHeader, "#FFFFAA00", 2, true));
        hcDrawnIds["dd_hud_header_txt"] = true;

        // Thân bảng bán trong suốt (#4D000000) ôm khít chiều rộng & chiều cao
        root.put("dd_hud_bg", hcMakeRect(baseX, bodyY, boxW, bodyH, "#4D000000", 0));
        hcDrawnIds["dd_hud_bg"] = true;

        // Đường kẻ mảnh tự co giãn đúng bằng bề rộng khung
        root.put("dd_hud_div", hcMakeRect(baseX + padX, divY, Math.max(10, boxW - padX * 2), 1, "#55AAAAAA", 2));
        hcDrawnIds["dd_hud_div"] = true;

        root.put("dd_hud_stage", hcMakeText(stageTxt, textX, yStage, sStage, accent, 2, false));
        hcDrawnIds["dd_hud_stage"] = true;
        root.put("dd_hud_title", hcMakeText(titleTxt, textX, yTitle, sTitle, "#FFFFFFFF", 2, false));
        hcDrawnIds["dd_hud_title"] = true;
        root.put("dd_hud_line1", hcMakeText(line1Txt, textX, yLine1, sLine, "#FFAAAAAA", 2, false));
        hcDrawnIds["dd_hud_line1"] = true;
        root.put("dd_hud_line2", hcMakeText(line2Txt, textX, yLine2, sLine, "#FFAAAAAA", 2, false));
        hcDrawnIds["dd_hud_line2"] = true;
        if (hasL3) {
            root.put("dd_hud_line3", hcMakeText(line3Txt, textX, yLine3, sLine, "#FFAAAAAA", 2, false));
            hcDrawnIds["dd_hud_line3"] = true;
        } else if (hcDrawnIds["dd_hud_line3"]) {
            var rm3 = new hcTagCls();
            rm3.putBoolean("remove", true);
            root.put("dd_hud_line3", rm3);
            delete hcDrawnIds["dd_hud_line3"];
        }
        hcPrevHasL3 = hasL3;
        root.put("dd_hud_footer", hcMakeText(footerTxt, textX, yFooter, sFooter, "#FFAAAAAA", 2, false));
        hcDrawnIds["dd_hud_footer"] = true;

        hcPainterCls.INSTANCE.paint(root);
    } catch (hcDrawErr) {
        console.error("[DOOMSDAY-HUD-CLI] Draw error: " + hcDrawErr);
    }
}

NetworkEvents.dataReceived("doomsday_hud_data", function (event) {
    try {
        var d = event.data;
        if (!d) return;
        hcState = {
            stage: String(d.getString("stage") || ""),
            title: String(d.getString("title") || ""),
            line1: String(d.getString("line1") || ""),
            line2: String(d.getString("line2") || ""),
            line3: String(d.getString("line3") || ""),
            accent: String(d.getString("accent") || "#FFFFD700"),
            hidden: Boolean(d.getBoolean("hidden")),
            mode: String(d.getString("mode") || "topright")
        };
        hcDrawTopRight();
    } catch (hcRecvErr) {
        console.error("[DOOMSDAY-HUD-CLI] Receive error: " + hcRecvErr);
    }
});

var hcTickCounter = 0;
ClientEvents.tick(function (event) {
    hcTickCounter = hcTickCounter + 1;
    if (hcTickCounter % 20 !== 0) return;
    if (!hcState || hcState.hidden || hcState.mode === "sidebar") return;
    var curW = hcGetScaledW();
    if (curW > 0 && curW !== hcLastW) {
        hcDrawTopRight();
    }
});

ClientEvents.loggedOut(function (event) {
    hcState = null;
    hcLastW = -1;
    hcPrevHasL3 = false;
    hcClearPaint();
});
