// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Xử lý phía Client:
// 1. Tự động đóng màn hình sách nhiệm vụ / túi đồ khi đoạn thoại cốt truyện bắt đầu (chỉ đóng 1 lần, sau đó người chơi tự do).
// 2. Điều khiển góc nhìn mượt 60 FPS cho cutscene thức tỉnh khi nhân vật lần đầu bước vào thế giới.
// 3. Bắt phím F8 để bật / tắt nhanh bảng theo dõi nhiệm vụ cốt truyện chính trên màn hình.

let introCamActive = false;
let introCamTick = 0;
const INTRO_CAM_TOTAL_TICKS = 76; // ~3.8 giây ngước nhìn từ mặt đất lên bầu trời rồi trả tự do hoàn toàn
let introBaseYaw = 0;

let _keyApiChecked = false;
let _InputConstants = null;
let _GLFW = null;
let _prevF8Down = false;
const KEY_F8 = 297; // GLFW_KEY_F8

function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

function easeInOutSine(t) {
    return -(Math.cos(3.141592653589793 * t) - 1) / 2;
}

NetworkEvents.dataReceived("doomsday_close_screen", event => {
    try {
        if (typeof Client !== "undefined" && Client && Client.screen != null) {
            Client.setScreen(null);
        }
    } catch (e) {}
});

NetworkEvents.dataReceived("doomsday_intro_cam", event => {
    try {
        if (typeof Client === "undefined" || !Client) return;
        if (Client.screen != null) {
            Client.setScreen(null);
        }
        const player = Client.player;
        if (!player) return;

        introBaseYaw = Number(player.yRot) || 0;
        introCamTick = 0;
        introCamActive = true;

        // Bắt đầu bằng góc nhìn cúi xuống nền tro
        player.setXRot(74.0);
        player.xRotO = 74.0;
    } catch (e) {
        introCamActive = false;
    }
});

ClientEvents.tick(event => {
    // 1. Phím F8 bật / tắt bảng nhiệm vụ cốt truyện chính (chỉ nhận khi không mở màn hình GUI/chat)
    try {
        if (typeof Client !== "undefined" && Client && Client.player && Client.screen == null && Client.window) {
            if (!_keyApiChecked) {
                _keyApiChecked = true;
                try { _InputConstants = Java.loadClass("com.mojang.blaze3d.platform.InputConstants"); } catch (e) { _InputConstants = null; }
                try { _GLFW = Java.loadClass("org.lwjgl.glfw.GLFW"); } catch (e) { _GLFW = null; }
            }
            const winHandle = (typeof Client.window.window === "number")
                ? Client.window.window
                : (typeof Client.window.getWindow === "function" ? Client.window.getWindow() : 0);
            if (winHandle) {
                let isDown = false;
                if (_InputConstants) {
                    isDown = Boolean(_InputConstants.isKeyDown(winHandle, KEY_F8));
                } else if (_GLFW) {
                    isDown = (_GLFW.glfwGetKey(winHandle, KEY_F8) === 1);
                }
                if (isDown && !_prevF8Down) {
                    Client.player.sendData("doomsday_toggle_hud", {});
                }
                _prevF8Down = isDown;
            }
        } else {
            _prevF8Down = false;
        }
    } catch (e) {
        _prevF8Down = false;
    }

    // 2. Cutscene camera thức tỉnh
    if (!introCamActive) return;
    try {
        if (typeof Client === "undefined" || !Client || !Client.player) {
            introCamActive = false;
            return;
        }
        const player = Client.player;
        introCamTick++;

        if (introCamTick <= 52) {
            // 0 -> 2.6s: Chầm chậm ngẩng đầu từ mặt đất (+74°) lên bầu trời tro (-18°)
            const t = introCamTick / 52.0;
            const e = easeInOutSine(t);
            const pitch = 74.0 + (-18.0 - 74.0) * e;
            const yaw = introBaseYaw + 24.0 * easeOutCubic(t);
            player.setXRot(pitch);
            player.setYRot(yaw);
        } else if (introCamTick <= INTRO_CAM_TOTAL_TICKS) {
            // 2.6s -> 3.8s: Hạ nhẹ tầm mắt từ bầu trời (-18°) về ngang chân trời (0°) rồi trả tự do hoàn toàn
            const t = (introCamTick - 52) / (INTRO_CAM_TOTAL_TICKS - 52);
            const e = easeInOutSine(t);
            const pitch = -18.0 + (0.0 - (-18.0)) * e;
            const yaw = introBaseYaw + 24.0 - 12.0 * e;
            player.setXRot(pitch);
            player.setYRot(yaw);
        } else {
            introCamActive = false;
        }
    } catch (e) {
        introCamActive = false;
    }
});
