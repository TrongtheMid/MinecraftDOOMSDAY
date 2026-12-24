// priority: 10
// MODDOOMSDAY — Hook Forge LivingAttackEvent để chặn PvP khi đang đánh Boss
// Chạy 100% phía server (chỉ lắng nghe sự kiện, không đăng ký block/item -> client không cần cài thêm).
// Logic thực tế nằm ở kubejs/server_scripts/doomsday_boss_no_pvp.js để có thể /reload bất kỳ lúc nào.

var ddBossNoPvpHookErrLogged = false;

ForgeEvents.onEvent("net.minecraftforge.event.entity.living.LivingAttackEvent", function (event) {
    try {
        if (typeof global !== "undefined" && global && global.doomsdayOnBossNoPvpAttack) {
            global.doomsdayOnBossNoPvpAttack(event);
        }
    } catch (e) {
        if (!ddBossNoPvpHookErrLogged) {
            ddBossNoPvpHookErrLogged = true;
            try { console.error("[DOOMSDAY-BOSSPVP] Hook error: " + e); } catch (e2) {}
        }
    }
});
