// priority: 10
// MODDOOMSDAY — Hook Forge LivingHurtEvent / LivingDamageEvent / LivingHealEvent
// cho hệ thống Cân Bằng Sát Thương Boss (x3 dame + xuyên giáp tối thiểu cận chiến + giảm hồi/hút máu).
// Chạy 100% phía server (không đăng ký block/item -> client không cần cài thêm).
// Logic thực tế nằm ở kubejs/server_scripts/doomsday_boss_combat.js để có thể /reload bất kỳ lúc nào.

var ddBossCombatErrLogged = {};

function ddBossCombatLogOnce(key, err) {
    if (ddBossCombatErrLogged[key]) return;
    ddBossCombatErrLogged[key] = true;
    try { console.error("[DOOMSDAY-BOSSDMG] Hook error (" + key + "): " + err); } catch (e) {}
}

ForgeEvents.onEvent("net.minecraftforge.event.entity.living.LivingAttackEvent", function (event) {
    try {
        if (typeof global !== "undefined" && global && global.doomsdayOnBossPreAttack) {
            global.doomsdayOnBossPreAttack(event);
        }
    } catch (e) {
        ddBossCombatLogOnce("attack", e);
    }
});

ForgeEvents.onEvent("net.minecraftforge.event.entity.living.LivingHurtEvent", function (event) {
    try {
        if (typeof global !== "undefined" && global && global.doomsdayOnBossHurt) {
            global.doomsdayOnBossHurt(event);
        }
    } catch (e) {
        ddBossCombatLogOnce("hurt", e);
    }
});

ForgeEvents.onEvent("net.minecraftforge.event.entity.living.LivingDamageEvent", function (event) {
    try {
        if (typeof global !== "undefined" && global && global.doomsdayOnBossDamage) {
            global.doomsdayOnBossDamage(event);
        }
    } catch (e) {
        ddBossCombatLogOnce("damage", e);
    }
});

ForgeEvents.onEvent("net.minecraftforge.event.entity.living.LivingHealEvent", function (event) {
    try {
        if (typeof global !== "undefined" && global && global.doomsdayOnBossHeal) {
            global.doomsdayOnBossHeal(event);
        }
    } catch (e) {
        ddBossCombatLogOnce("heal", e);
    }
});

ForgeEvents.onEvent("net.minecraftforge.event.entity.living.LivingExperienceDropEvent", function (event) {
    try {
        if (typeof global !== "undefined" && global && global.doomsdayOnKeepXpDrop) {
            global.doomsdayOnKeepXpDrop(event);
        }
    } catch (e) {
        ddBossCombatLogOnce("xpdrop", e);
    }
});

ForgeEvents.onEvent("net.minecraftforge.event.entity.player.PlayerXpEvent$XpChange", function (event) {
    try {
        if (typeof global !== "undefined" && global && global.doomsdayOnXpChange) {
            global.doomsdayOnXpChange(event);
        }
    } catch (e) {
        ddBossCombatLogOnce("xpchange", e);
    }
});
