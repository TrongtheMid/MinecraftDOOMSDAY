// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Tự động tắt xác thực tài khoản (online-mode=false) khi mở LAN / Singleplayer
// Cho phép bạn bè dùng TLauncher / tài khoản offline kết nối qua Radmin VPN, Hamachi hoặc LAN mà không bị lỗi
// "Các máy chủ xác thực hiện không thể truy cập được".

function ddApplyLanOffline(lanSrv) {
    if (!lanSrv) return false;
    try {
        if (typeof lanSrv.isDedicatedServer === "function" && lanSrv.isDedicatedServer()) {
            return false;
        }
    } catch (lanErrCheck) {}

    var lanApplied = false;
    try {
        lanSrv.setUsesAuthentication(false);
        lanApplied = true;
    } catch (lanErr1) {
        try {
            lanSrv.m_129985_(false);
            lanApplied = true;
        } catch (lanErr2) {
            console.error("[DOOMSDAY-LAN] Khong the tat usesAuthentication: " + lanErr1 + " | " + lanErr2);
            return false;
        }
    }

    var lanState = "unknown";
    try {
        lanState = String(lanSrv.usesAuthentication());
    } catch (lanErr3) {
        try {
            lanState = String(lanSrv.m_129797_());
        } catch (lanErr4) {}
    }

    console.info("[DOOMSDAY-LAN] Da dat online-mode=false (usesAuthentication=" + lanState + ") cho may chu LAN!");
    return lanApplied;
}

ServerEvents.loaded(function (event) {
    ddApplyLanOffline(event.server);
});
