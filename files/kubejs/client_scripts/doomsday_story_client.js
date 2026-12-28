// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Hiển thị thoại cốt truyện màu trắng lệch trái bằng KubeJS Painter
// Chữ nhỏ gọn, tự xuống dòng bằng Font.width() (không bao giờ mất chữ), có nền tối mờ + vạch vàng
// nên luôn đọc rõ ngay cả trên nền tuyết trắng và không che nhân vật ở giữa màn hình.

var dsPainterCls = null;
var dsTagCls = null;
var dsMcCls = null;
var dsClassesTried = false;

var dsFullText = "";
var dsLines = [];
var dsTotalChars = 0;
var dsVisibleChars = 0;
var dsCharsPerTick = 2;
var dsTicksLeft = 0;
var dsLastW = -1;
var dsLastH = -1;
var dsPaintedIds = {};

var dsAllIds = [
    "dd_story_bg",
    "dd_story_bar",
    "dd_story_l1",
    "dd_story_l2",
    "dd_story_l3",
    "dd_story_l4",
    "dd_story_l5"
];

function dsEnsureClasses() {
    if (dsClassesTried) return (dsPainterCls != null && dsTagCls != null);
    dsClassesTried = true;
    try {
        dsPainterCls = Java.loadClass("dev.latvian.mods.kubejs.client.painter.Painter");
        dsTagCls = Java.loadClass("net.minecraft.nbt.CompoundTag");
        try { dsMcCls = Java.loadClass("net.minecraft.client.Minecraft"); } catch (dsMcErr) { dsMcCls = null; }
        console.info("[DOOMSDAY-STORY-CLI] Loaded Painter + CompoundTag OK.");
        return true;
    } catch (dsErr) {
        console.error("[DOOMSDAY-STORY-CLI] Failed to load Painter classes: " + dsErr);
        return false;
    }
}

function dsGetScaledW() {
    try {
        if (typeof Client === "undefined" || !Client || !Client.window) return 0;
        if (typeof Client.window.getGuiScaledWidth === "function") {
            return Number(Client.window.getGuiScaledWidth()) || 0;
        }
        if (typeof Client.window.m_85445_ === "function") {
            return Number(Client.window.m_85445_()) || 0;
        }
    } catch (dsWErr) {}
    return 0;
}

function dsGetScaledH() {
    try {
        if (typeof Client === "undefined" || !Client || !Client.window) return 0;
        if (typeof Client.window.getGuiScaledHeight === "function") {
            return Number(Client.window.getGuiScaledHeight()) || 0;
        }
        if (typeof Client.window.m_85446_ === "function") {
            return Number(Client.window.m_85446_()) || 0;
        }
    } catch (dsHErr) {}
    return 0;
}

function dsGetFont() {
    try {
        if (typeof Client !== "undefined" && Client && Client.font) return Client.font;
    } catch (dsFErr1) {}
    try {
        if (dsMcCls != null) {
            var inst = null;
            if (typeof dsMcCls.getInstance === "function") inst = dsMcCls.getInstance();
            else if (typeof dsMcCls.m_91087_ === "function") inst = dsMcCls.m_91087_();
            if (inst != null) {
                if (inst.font) return inst.font;
                if (inst.f_91062_) return inst.f_91062_;
            }
        }
    } catch (dsFErr2) {}
    return null;
}

function dsEstimateWidth(raw) {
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

function dsMeasureScaled(raw, scale) {
    var s = String(raw || "");
    if (s.length === 0) return 0;
    var font = dsGetFont();
    var px = -1;
    if (font != null) {
        try {
            if (typeof font.width === "function") px = Number(font.width(s));
            else if (typeof font.m_92895_ === "function") px = Number(font.m_92895_(s));
        } catch (dsMwErr) {
            px = -1;
        }
    }
    if (px <= 0 || isNaN(px)) {
        px = dsEstimateWidth(s);
    }
    return px * scale;
}

function dsWrapText(text, maxPx, scale) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    if (clean.length === 0) return [];
    var words = clean.split(" ");
    var lines = [];
    var current = "";

    for (var i = 0; i < words.length; i++) {
        var word = words[i];
        if (!word) continue;

        var candidate = current.length > 0 ? (current + " " + word) : word;
        if (dsMeasureScaled("§o" + candidate, scale) <= maxPx) {
            current = candidate;
            continue;
        }

        if (current.length > 0) {
            lines.push(current);
            current = "";
            if (lines.length >= 4) {
                // Dòng cuối cùng (tối đa 5 dòng): nối phần còn lại để không bao giờ mất chữ
                var rest = words.slice(i).join(" ");
                lines.push(rest);
                return lines;
            }
        }

        if (dsMeasureScaled("§o" + word, scale) <= maxPx) {
            current = word;
        } else {
            // Từ đơn quá dài: tách cứng theo độ rộng tối đa để không tràn màn hình
            var chunk = "";
            for (var c = 0; c < word.length; c++) {
                var ch = word.charAt(c);
                var nextChunk = chunk + ch;
                if (chunk.length > 0 && dsMeasureScaled("§o" + nextChunk, scale) > maxPx) {
                    lines.push(chunk);
                    chunk = ch;
                    if (lines.length >= 4) {
                        lines.push(chunk + word.substring(c + 1));
                        return lines;
                    }
                } else {
                    chunk = nextChunk;
                }
            }
            current = chunk;
        }
    }

    if (current.length > 0) {
        lines.push(current);
    }
    return lines;
}

function dsClearPaint() {
    if (!dsEnsureClasses()) return;
    var hasAny = false;
    var rmRoot = new dsTagCls();
    for (var i = 0; i < dsAllIds.length; i++) {
        var id = dsAllIds[i];
        if (dsPaintedIds[id]) {
            var rmObj = new dsTagCls();
            rmObj.putBoolean("remove", true);
            rmRoot.put(id, rmObj);
            delete dsPaintedIds[id];
            hasAny = true;
        }
    }
    if (!hasAny) return;
    try {
        dsPainterCls.INSTANCE.paint(rmRoot);
    } catch (dsClrErr) {}
}

function dsResetState() {
    dsFullText = "";
    dsLines = [];
    dsTotalChars = 0;
    dsVisibleChars = 0;
    dsTicksLeft = 0;
    dsLastW = -1;
    dsLastH = -1;
    dsClearPaint();
}

function dsMakeRect(x, y, w, h, color, z) {
    var r = new dsTagCls();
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

function dsMakeText(txt, x, y, scale, color, z) {
    var t = new dsTagCls();
    t.putString("type", "text");
    t.putString("text", String(txt || ""));
    t.putInt("x", x);
    t.putInt("y", y);
    t.putFloat("scale", scale);
    t.putBoolean("shadow", true);
    t.putBoolean("centered", false);
    t.putString("color", color);
    t.putString("alignX", "left");
    t.putString("alignY", "top");
    t.putString("draw", "ingame");
    t.putInt("z", z);
    return t;
}

function dsComputeWrapped(sw) {
    var scale = 0.85;
    var maxTextW = Math.min(250, Math.max(135, Math.round(sw * 0.40)));
    dsLines = dsWrapText(dsFullText, maxTextW, scale);
    var total = 0;
    for (var i = 0; i < dsLines.length; i++) {
        total += dsLines[i].length;
    }
    dsTotalChars = total;
}

function dsDrawStory() {
    if (!dsEnsureClasses()) return;
    if (dsTicksLeft <= 0 || dsLines.length === 0) {
        dsClearPaint();
        return;
    }

    var sw = dsGetScaledW();
    var sh = dsGetScaledH();
    if (sw <= 0 || sh <= 0) return;

    var scale = 0.85;
    var baseX = 8;
    var padL = 8;
    var padR = 6;
    var rowH = 10;

    var maxLineW = 0;
    for (var i = 0; i < dsLines.length; i++) {
        var lw = dsMeasureScaled("§o" + dsLines[i], scale);
        if (lw > maxLineW) maxLineW = lw;
    }

    var maxBoxW = Math.max(134, sw - baseX - 10);
    var boxW = Math.min(maxBoxW, Math.ceil(maxLineW) + padL + padR);
    var boxH = dsLines.length * rowH + 8;
    var baseY = Math.max(118, Math.round(sh * 0.44));
    baseY = Math.min(baseY, Math.max(118, sh - boxH - 78));

    try {
        var root = new dsTagCls();
        var nextActive = {};

        root.put("dd_story_bg", dsMakeRect(baseX, baseY, boxW, boxH, "#80000000", 10));
        nextActive["dd_story_bg"] = true;

        root.put("dd_story_bar", dsMakeRect(baseX, baseY, 2, boxH, "#FFE8B931", 11));
        nextActive["dd_story_bar"] = true;

        var remaining = dsVisibleChars;
        for (var j = 0; j < 5; j++) {
            var lineId = "dd_story_l" + (j + 1);
            if (j < dsLines.length && remaining > 0) {
                var fullLine = dsLines[j];
                var take = Math.min(fullLine.length, remaining);
                var slice = fullLine.substring(0, take);
                remaining -= fullLine.length;
                if (slice.length > 0) {
                    root.put(lineId, dsMakeText("§o" + slice, baseX + padL, baseY + 4 + j * rowH, scale, "#FFF8F8F8", 12));
                    nextActive[lineId] = true;
                }
            }
        }

        // Chỉ gửi remove cho những ID thực sự đang được vẽ trước đó (tránh spam log Unknown Painter type)
        for (var k = 0; k < dsAllIds.length; k++) {
            var oldId = dsAllIds[k];
            if (dsPaintedIds[oldId] && !nextActive[oldId]) {
                var rmObj = new dsTagCls();
                rmObj.putBoolean("remove", true);
                root.put(oldId, rmObj);
            }
        }

        dsPaintedIds = nextActive;
        dsLastW = sw;
        dsLastH = sh;
        dsPainterCls.INSTANCE.paint(root);
    } catch (dsDrawErr) {
        console.error("[DOOMSDAY-STORY-CLI] Draw error: " + dsDrawErr);
    }
}

NetworkEvents.dataReceived("doomsday_story_line", function (event) {
    try {
        var d = event.data;
        if (!d) return;
        var text = String(d.getString("text") || "").trim();
        var ticks = 0;
        try { ticks = Number(d.getInt("ticks")) || 0; } catch (dsTkErr) { ticks = 0; }

        if (text.length === 0 || ticks <= 0) {
            dsResetState();
            return;
        }

        var sw = dsGetScaledW();
        var sh = dsGetScaledH();
        if (sw <= 0) sw = 427;
        if (sh <= 0) sh = 240;

        dsFullText = text;
        dsComputeWrapped(sw);
        if (dsLines.length === 0 || dsTotalChars <= 0) {
            dsResetState();
            return;
        }

        dsVisibleChars = 0;
        dsCharsPerTick = Math.max(2, Math.ceil(dsTotalChars / 26));
        dsTicksLeft = Math.max(40, ticks);
        dsLastW = sw;
        dsLastH = sh;
        dsDrawStory();
    } catch (dsRecvErr) {
        console.error("[DOOMSDAY-STORY-CLI] Receive error: " + dsRecvErr);
    }
});

ClientEvents.tick(function (event) {
    if (dsTicksLeft <= 0) return;

    dsTicksLeft = dsTicksLeft - 1;
    if (dsTicksLeft <= 0) {
        dsResetState();
        return;
    }

    var needDraw = false;
    var sw = dsGetScaledW();
    var sh = dsGetScaledH();
    if (sw > 0 && sh > 0 && (sw !== dsLastW || sh !== dsLastH)) {
        var wasComplete = (dsVisibleChars >= dsTotalChars);
        dsComputeWrapped(sw);
        if (wasComplete) {
            dsVisibleChars = dsTotalChars;
        } else if (dsVisibleChars > dsTotalChars) {
            dsVisibleChars = dsTotalChars;
        }
        needDraw = true;
    }

    if (dsVisibleChars < dsTotalChars) {
        dsVisibleChars = Math.min(dsTotalChars, dsVisibleChars + dsCharsPerTick);
        needDraw = true;
    }

    if (needDraw) {
        dsDrawStory();
    }
});

ClientEvents.loggedOut(function (event) {
    dsResetState();
});
