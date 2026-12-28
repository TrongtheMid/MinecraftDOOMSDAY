// priority: 5
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Cầu nối KubeJS -> Mod Forge server-only "Doomsday Discord Bridge"
// Lý do: KubeJS 1.20.1 chặn java.net / java.nio / java.lang.Thread qua ClassFilter,
// nên toàn bộ Webhook HTTP PATCH, đọc file config/doomsday_discord.txt, đo RAM/CPU/TPS,
// thông báo vào/ra và lệnh /doomsday_discord đều do mod server-only
// doomsday_discord_bridge-1.0.0.jar đảm nhiệm (bạn bè không cần cài mod trên client).
// File này chỉ chuyển tiếp thông tin sự kiện mỗi giờ sang mod (an toàn, 0 lỗi ở singleplayer).

var DD_DC_BRIDGE_CLASS = "com.doomsday.discord.DoomsdayDiscordBridge";
var DD_DC_NOTIFY_EVENTS = false; // Tắt gửi tin nhắn thông báo mỗi khi sự kiện bắt đầu (chỉ giữ bảng trạng thái & vào/ra)
var ddDcBridgeTried = false;
var ddDcBridgeCls = null;

function ddDcGetBridge() {
    if (ddDcBridgeTried) return ddDcBridgeCls;
    ddDcBridgeTried = true;
    try {
        ddDcBridgeCls = Java.tryLoadClass(DD_DC_BRIDGE_CLASS);
        if (ddDcBridgeCls != null) {
            console.info("[DOOMSDAY-DISCORD] Connected to DoomsdayDiscordBridge Forge mod OK.");
        }
    } catch (e) {
        ddDcBridgeCls = null;
    }
    return ddDcBridgeCls;
}

global.doomsdaySyncEventInfo = function (enabled, nextHourLabel, nextAtMs) {
    var bridge = ddDcGetBridge();
    if (bridge == null) return;
    try {
        bridge.updateNextEvent(Boolean(enabled), String(nextHourLabel || ""), Number(nextAtMs) || 0);
    } catch (e) {
        console.warn("[DOOMSDAY-DISCORD] syncEventInfo failed: " + e);
    }
};

global.doomsdayDiscordEvent = function (evId, evName, nextHourLabel, onlineCount) {
    if (!DD_DC_NOTIFY_EVENTS) return;
    var bridge = ddDcGetBridge();
    if (bridge == null) return;
    try {
        var countInt = Math.floor(Number(onlineCount) || 0);
        bridge.notifyEvent(String(evId || ""), String(evName || ""), String(nextHourLabel || ""), countInt);
    } catch (e) {
        console.warn("[DOOMSDAY-DISCORD] notifyEvent failed: " + e);
    }
};
