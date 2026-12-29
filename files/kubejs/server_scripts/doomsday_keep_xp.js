// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Giữ nguyên 100% Kinh Nghiệm (XP + Level + thanh tiến trình) khi chết
// Hỗ trợ đồng bộ với You're in Grave Danger (YIGD):
//   - Tắt mất XP & tắt cất XP vào mộ (giữ trực tiếp 100% XP khi hồi sinh)
//   - Tắt cướp mộ (graveRobbing.enabled = false) để không ai lấy được đồ mộ người khác
//   - Lưu dự phòng vào server.persistentData để không mất XP ngay cả khi restart server lúc đang chết

var ddKeepXpMap = {};

function ddApplyYigdSafeConfig() {
    try {
        var YigdConfig = Java.loadClass("com.b1n_ry.yigd.config.YigdConfig");
        var ExpDropBehaviour = Java.loadClass("com.b1n_ry.yigd.config.ExpDropBehaviour");
        var AutoConfig = Java.loadClass("me.shedaniel.autoconfig.AutoConfig");

        var yigdCls = YigdConfig.__javaObject__ ? YigdConfig.__javaObject__ : YigdConfig;
        var holder = AutoConfig.getConfigHolder(yigdCls);
        if (!holder) return;
        var ycfg = holder.getConfig();
        if (!ycfg) return;

        var changed = false;
        if (ycfg.expConfig) {
            if (!ExpDropBehaviour.PERCENTAGE.equals(ycfg.expConfig.dropBehaviour)) {
                ycfg.expConfig.dropBehaviour = ExpDropBehaviour.PERCENTAGE;
                changed = true;
            }
            if (ycfg.expConfig.dropPercentage !== 0) {
                ycfg.expConfig.dropPercentage = 0;
                changed = true;
            }
            if (ycfg.expConfig.keepPercentage !== 100) {
                ycfg.expConfig.keepPercentage = 100;
                changed = true;
            }
        }
        if (ycfg.graveConfig) {
            if (ycfg.graveConfig.storeXp !== false) {
                ycfg.graveConfig.storeXp = false;
                changed = true;
            }
            if (ycfg.graveConfig.graveRobbing && ycfg.graveConfig.graveRobbing.enabled !== false) {
                ycfg.graveConfig.graveRobbing.enabled = false;
                changed = true;
            }
        }
        if (changed) {
            holder.save();
            console.info("[DOOMSDAY-XP] Da ap dung YIGD: giu 100% XP khi chet & tat cuop mo (config/yigd.json).");
        } else {
            console.info("[DOOMSDAY-XP] YIGD config OK: giu 100% XP & tat cuop mo.");
        }
    } catch (yErr) {
        console.warn("[DOOMSDAY-XP] Khong the chinh YIGD config: " + yErr);
    }
}

ServerEvents.loaded(function (event) {
    ddApplyYigdSafeConfig();
});

// 1. Lưu lại level & XP trước khi chết (RAM + persistentData)
EntityEvents.death(function (event) {
    try {
        var kxEnt = event.entity;
        if (!kxEnt || !kxEnt.isPlayer()) return;
        var kxName = String(kxEnt.username);
        var kxLvl = 0;
        var kxProg = 0.0;

        try {
            kxLvl = Number(kxEnt.xpLevel || 0);
        } catch (kxE1) {
            try { kxLvl = Number(kxEnt.experienceLevel || 0); } catch (kxE2) { kxLvl = 0; }
        }
        try {
            kxProg = Number(kxEnt.experienceProgress || 0.0);
        } catch (kxE3) {
            try { kxProg = Number(kxEnt.f_36080_ || 0.0); } catch (kxE4) { kxProg = 0.0; }
        }

        // Tính số điểm XP lẻ đang có trong thanh của level hiện tại
        var kxNeeded = 7 + kxLvl * 2;
        if (kxLvl >= 31) {
            kxNeeded = 112 + (kxLvl - 30) * 9;
        } else if (kxLvl >= 16) {
            kxNeeded = 37 + (kxLvl - 15) * 5;
        }
        var kxPts = Math.max(0, Math.floor(kxProg * kxNeeded));
        var kxSavedObj = { lvl: Math.max(0, Math.floor(kxLvl)), pts: kxPts };

        ddKeepXpMap[kxName] = kxSavedObj;

        // Lưu bền vững vào persistentData để không mất khi server restart
        try {
            var kxSrv = event.server;
            if (kxSrv && kxSrv.persistentData) {
                var kxStore = kxSrv.persistentData.getCompound("doomsday_keep_xp");
                kxStore.putInt(kxName + "_lvl", kxSavedObj.lvl);
                kxStore.putInt(kxName + "_pts", kxSavedObj.pts);
                kxStore.putBoolean(kxName + "_has", true);
                kxSrv.persistentData.put("doomsday_keep_xp", kxStore);
            }
        } catch (kxPersistErr) {}

        console.info("[DOOMSDAY-XP] Saved XP for " + kxName + ": level=" + kxSavedObj.lvl + ", pts=" + kxSavedObj.pts);
    } catch (kxErr) {
        console.error("[DOOMSDAY-XP] Save error: " + kxErr);
    }
});

// 2. Hủy rơi ngọc XP khi người chơi chết để tránh nhân đôi XP
// (Hook LivingExperienceDropEvent được đăng ký trong startup_scripts/doomsday_boss_combat_hook.js)
global.doomsdayOnKeepXpDrop = function (event) {
    try {
        if (!event) return;
        var kxDropEnt = (typeof event.getEntity === "function") ? event.getEntity() : event.entity;
        if (!kxDropEnt) return;
        var kxIsPl = false;
        try {
            if (typeof kxDropEnt.kjs$isPlayer === "function") kxIsPl = Boolean(kxDropEnt.kjs$isPlayer());
            else if (typeof kxDropEnt.isPlayer === "function") kxIsPl = Boolean(kxDropEnt.isPlayer());
        } catch (kxPlErr) {}
        if (!kxIsPl) {
            try {
                var kxRawT = String(kxDropEnt.type || "");
                kxIsPl = (kxRawT === "minecraft:player" || kxRawT === "entity.minecraft.player");
            } catch (kxT2Err) {}
        }
        if (kxIsPl) {
            if (typeof event.setDroppedExperience === "function") event.setDroppedExperience(0);
            if (typeof event.setCanceled === "function") event.setCanceled(true);
            else if (typeof event.cancel === "function") event.cancel();
            return;
        }
        if (typeof global !== "undefined" && global && global.doomsdayOnMobLevelXpDrop) {
            global.doomsdayOnMobLevelXpDrop(event);
        }
    } catch (kxDropErr) {}
};

// 3. Khôi phục lại đúng level & XP sau khi hồi sinh
PlayerEvents.respawned(function (event) {
    try {
        var kxRespPlayer = event.player;
        var kxSrv = event.server;
        if (!kxRespPlayer || !kxSrv) return;
        var kxRName = String(kxRespPlayer.username);
        var kxSaved = ddKeepXpMap[kxRName];

        if (!kxSaved && kxSrv.persistentData) {
            try {
                var kxStoreR = kxSrv.persistentData.getCompound("doomsday_keep_xp");
                if (kxStoreR.getBoolean(kxRName + "_has")) {
                    kxSaved = {
                        lvl: Number(kxStoreR.getInt(kxRName + "_lvl") || 0),
                        pts: Number(kxStoreR.getInt(kxRName + "_pts") || 0)
                    };
                }
            } catch (kxReadErr) {}
        }
        if (!kxSaved) return;

        delete ddKeepXpMap[kxRName];
        try {
            if (kxSrv.persistentData) {
                var kxStoreC = kxSrv.persistentData.getCompound("doomsday_keep_xp");
                kxStoreC.putBoolean(kxRName + "_has", false);
                kxSrv.persistentData.put("doomsday_keep_xp", kxStoreC);
            }
        } catch (kxClrErr) {}

        kxSrv.scheduleInTicks(5, function () {
            try {
                if (typeof global !== "undefined" && global) {
                    if (!global.doomsdayXpIgnorePlayers) global.doomsdayXpIgnorePlayers = {};
                    global.doomsdayXpIgnorePlayers[kxRName] = true;
                }
                kxSrv.runCommandSilent("xp set " + kxRName + " " + kxSaved.lvl + " levels");
                if (kxSaved.pts > 0) {
                    kxSrv.runCommandSilent("xp set " + kxRName + " " + kxSaved.pts + " points");
                }
                kxSrv.scheduleInTicks(2, function () {
                    try {
                        if (typeof global !== "undefined" && global && global.doomsdayXpIgnorePlayers) {
                            delete global.doomsdayXpIgnorePlayers[kxRName];
                        }
                    } catch (igErr) {}
                });
                console.info("[DOOMSDAY-XP] Restored XP for " + kxRName + ": level=" + kxSaved.lvl + ", pts=" + kxSaved.pts);
            } catch (kxResErr) {
                console.error("[DOOMSDAY-XP] Restore error: " + kxResErr);
            }
        });
    } catch (kxOuterErr) {}
});
