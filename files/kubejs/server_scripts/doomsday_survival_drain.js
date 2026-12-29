// priority: 1
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Điều chỉnh tốc độ đói & khát nước
// - Mặc định:
//     * Độ đói (FoodData exhaustion): giảm 3x so với vanilla (tốc độ tụt = 1/3).
//     * Độ khát (ThirstWasTaken): giảm 20x so với mặc định của mod (tốc độ tụt = 1/20).
// - Lưu ý kỹ thuật:
//     * ThirstWasTaken giới hạn sàn biome modifier = 0.5 + 0.5*mod (không thể chỉnh thấp hơn 0.5 bằng config thuần),
//       đồng thời đọc trực tiếp delta exhaustion từ FoodData nên việc giảm đói 3x đã tự kéo khát giảm 3x.
//     * Script điều chỉnh độc lập cả FoodData.exhaustionLevel và IThirst.exhaustion, tự bù trừ hệ số
//       thirstDepletionModifier đang nạp trong RAM để đạt đúng 1/20 ngay cả trước khi restart server.
// - Lệnh OP (lưu vĩnh viễn): /drain status | hunger <hệ số chia> | thirst <hệ số chia> | on | off | reset

var DD_DRAIN_DATA_KEY = "doomsday_survival_drain";
var DD_DRAIN_CFG_VER = 1;
var DD_DRAIN_DEFAULTS = {
    enabled: true,
    hungerDiv: 3.0,
    thirstDiv: 20.0
};

var DD_DRAIN_CFG = {
    enabled: DD_DRAIN_DEFAULTS.enabled,
    hungerDiv: DD_DRAIN_DEFAULTS.hungerDiv,
    thirstDiv: DD_DRAIN_DEFAULTS.thirstDiv
};

var DD_THIRST_DEFAULT_MOD = 1.2;
var DD_THIRST_CAP = null;
var DD_THIRST_CFG = null;
var ddDrainState = {};
var ddDrainErrLogged = false;

try {
    var ModCaps = Java.loadClass("dev.ghen.thirst.foundation.common.capability.ModCapabilities");
    DD_THIRST_CAP = ModCaps.PLAYER_THIRST;
} catch (e) {
    DD_THIRST_CAP = null;
}

try {
    DD_THIRST_CFG = Java.loadClass("dev.ghen.thirst.foundation.config.CommonConfig");
} catch (e) {
    DD_THIRST_CFG = null;
}

function ddDrainLoadConfig(srv) {
    if (!srv || !srv.persistentData) return;
    try {
        if (!srv.persistentData.contains(DD_DRAIN_DATA_KEY)) {
            ddDrainSaveConfig(srv);
            return;
        }
        var tag = srv.persistentData.getCompound(DD_DRAIN_DATA_KEY);
        var ver = tag.contains("cfgVer") ? Number(tag.getInt("cfgVer")) : 0;
        if (ver < DD_DRAIN_CFG_VER) {
            ddDrainSaveConfig(srv);
            return;
        }
        if (tag.contains("enabled")) DD_DRAIN_CFG.enabled = Boolean(tag.getBoolean("enabled"));
        if (tag.contains("hungerDiv")) {
            var h = Number(tag.getDouble("hungerDiv"));
            if (!isNaN(h) && h >= 0.25 && h <= 100.0) DD_DRAIN_CFG.hungerDiv = h;
        }
        if (tag.contains("thirstDiv")) {
            var t = Number(tag.getDouble("thirstDiv"));
            if (!isNaN(t) && t >= 0.25 && t <= 100.0) DD_DRAIN_CFG.thirstDiv = t;
        }
    } catch (e) {}
}

function ddDrainSaveConfig(srv) {
    if (!srv || !srv.persistentData) return;
    try {
        var tag = srv.persistentData.getCompound(DD_DRAIN_DATA_KEY);
        tag.putInt("cfgVer", DD_DRAIN_CFG_VER);
        tag.putBoolean("enabled", Boolean(DD_DRAIN_CFG.enabled));
        tag.putDouble("hungerDiv", Number(DD_DRAIN_CFG.hungerDiv));
        tag.putDouble("thirstDiv", Number(DD_DRAIN_CFG.thirstDiv));
        srv.persistentData.put(DD_DRAIN_DATA_KEY, tag);
    } catch (e) {}
}

function ddGetLoadedThirstMod() {
    try {
        if (DD_THIRST_CFG && DD_THIRST_CFG.THIRST_DEPLETION_MODIFIER) {
            var raw = Number(DD_THIRST_CFG.THIRST_DEPLETION_MODIFIER.get());
            if (!isNaN(raw) && raw > 0.001) return raw;
        }
    } catch (e) {}
    return DD_THIRST_DEFAULT_MOD;
}

function ddGetThirstExtraScale() {
    var loadedMod = ddGetLoadedThirstMod();
    // Trong ThirstHelper.getExhaustionBiomeModifier: nếu mod < 1.0 thì bị kéo sàn thành 0.5 + 0.5 * mod
    var effectiveLoaded = (loadedMod < 1.0) ? (0.5 + 0.5 * loadedMod) : loadedMod;
    var cfgComp = DD_THIRST_DEFAULT_MOD / effectiveLoaded;
    return (DD_DRAIN_CFG.hungerDiv / DD_DRAIN_CFG.thirstDiv) * cfgComp;
}

function ddGetFoodData(player) {
    if (!player) return null;
    try {
        if (typeof player.getFoodData === "function") return player.getFoodData();
        if (typeof player.m_36324_ === "function") return player.m_36324_();
        if (player.foodData) return player.foodData;
    } catch (e) {}
    return null;
}

function ddGetFoodEx(food) {
    if (!food) return NaN;
    try {
        if (typeof food.getExhaustionLevel === "function") return Number(food.getExhaustionLevel());
        if (typeof food.m_150380_ === "function") return Number(food.m_150380_());
        if (food.exhaustionLevel !== undefined) return Number(food.exhaustionLevel);
        if (food.f_38698_ !== undefined) return Number(food.f_38698_);
    } catch (e) {}
    return NaN;
}

function ddSetFoodEx(food, val) {
    if (!food) return false;
    var v = Number(val);
    if (isNaN(v) || v < 0.0) v = 0.0;
    if (v > 40.0) v = 40.0;
    try {
        if (typeof food.setExhaustion === "function") { food.setExhaustion(v); return true; }
        if (typeof food.m_150378_ === "function") { food.m_150378_(v); return true; }
        if (food.exhaustionLevel !== undefined) { food.exhaustionLevel = v; return true; }
        if (food.f_38698_ !== undefined) { food.f_38698_ = v; return true; }
    } catch (e) {}
    return false;
}

function ddGetThirstCap(player) {
    if (!player || !DD_THIRST_CAP) return null;
    try {
        var opt = player.getCapability(DD_THIRST_CAP);
        if (opt && opt.isPresent()) return opt.orElse(null);
    } catch (e) {}
    return null;
}

function ddClearPlayerDrain(player) {
    try {
        if (!player) return;
        var key = String(player.stringUUID || player.uuid || player.username || "");
        if (key && ddDrainState[key] !== undefined) delete ddDrainState[key];
    } catch (e) {}
}

ServerEvents.loaded(function (event) {
    ddDrainState = {};
    ddDrainLoadConfig(event.server);
    var loadedMod = ddGetLoadedThirstMod();
    console.info("[DOOMSDAY-DRAIN] Loaded OK (enabled=" + DD_DRAIN_CFG.enabled
        + ", hunger=/" + DD_DRAIN_CFG.hungerDiv.toFixed(2)
        + ", thirst=/" + DD_DRAIN_CFG.thirstDiv.toFixed(2)
        + ", thirstCap=" + (DD_THIRST_CAP !== null)
        + ", thirstMod=" + loadedMod.toFixed(2) + ").");
});

PlayerEvents.loggedIn(function (event) { ddClearPlayerDrain(event.player); });
PlayerEvents.loggedOut(function (event) { ddClearPlayerDrain(event.player); });
PlayerEvents.respawned(function (event) { ddClearPlayerDrain(event.player); });

PlayerEvents.tick(function (event) {
    try {
        if (!DD_DRAIN_CFG.enabled) return;
        var player = event.player;
        if (!player || player.level.isClientSide()) return;

        var key = String(player.stringUUID || player.uuid || player.username || "");
        if (!key) return;

        if (!player.isAlive() || player.isCreative() || player.isSpectator()) {
            if (ddDrainState[key] !== undefined) delete ddDrainState[key];
            return;
        }

        var st = ddDrainState[key];
        if (!st) {
            st = { food: NaN, thirst: NaN };
            ddDrainState[key] = st;
        }

        // 1. Giảm tốc độ đói (FoodData.exhaustionLevel) theo hệ số chia hungerDiv
        var food = ddGetFoodData(player);
        if (food) {
            var curFood = ddGetFoodEx(food);
            if (!isNaN(curFood)) {
                if (isNaN(st.food)) {
                    st.food = curFood;
                } else if (DD_DRAIN_CFG.hungerDiv !== 1.0) {
                    var hungerScale = 1.0 / DD_DRAIN_CFG.hungerDiv;
                    var fDelta = 0.0;
                    var fBase = st.food;

                    if (curFood >= st.food) {
                        fDelta = curFood - st.food;
                    } else if (st.food > 4.0 && (curFood + 4.0) >= (st.food - 0.001)) {
                        // Minecraft vừa trừ 4.0 exhaustion trong FoodData.tick()
                        fBase = st.food - 4.0;
                        fDelta = curFood - fBase;
                    } else {
                        // Reset tự nhiên (hồi sinh / hiệu ứng / mod khác)
                        st.food = curFood;
                        fDelta = -1.0;
                    }

                    if (fDelta > 0.000001 && fDelta <= 20.0) {
                        var newFood = fBase + fDelta * hungerScale;
                        if (newFood < 0.0) newFood = 0.0;
                        if (newFood > 40.0) newFood = 40.0;
                        if (ddSetFoodEx(food, newFood)) {
                            var readBackF = ddGetFoodEx(food);
                            st.food = isNaN(readBackF) ? newFood : readBackF;
                        } else {
                            st.food = curFood;
                        }
                    } else if (fDelta >= 0.0) {
                        st.food = curFood;
                    }
                } else {
                    st.food = curFood;
                }
            }
        }

        // 2. Giảm tốc độ khát nước (ThirstWasTaken IThirst.exhaustion) đạt đúng 1/thirstDiv so với mặc định
        var tCap = ddGetThirstCap(player);
        if (tCap) {
            var curThirst = Number(tCap.getExhaustion());
            if (!isNaN(curThirst)) {
                if (isNaN(st.thirst)) {
                    st.thirst = curThirst;
                } else {
                    var extraScale = ddGetThirstExtraScale();
                    if (Math.abs(extraScale - 1.0) > 0.0005) {
                        if (curThirst >= st.thirst) {
                            var tDelta = curThirst - st.thirst;
                            if (tDelta > 0.000001 && tDelta <= 20.0) {
                                var newThirst = st.thirst + tDelta * extraScale;
                                if (newThirst < 0.0) newThirst = 0.0;
                                if (newThirst > 40.0) newThirst = 40.0;
                                tCap.setExhaustion(newThirst);
                                var readBackT = Number(tCap.getExhaustion());
                                st.thirst = isNaN(readBackT) ? newThirst : readBackT;
                            } else {
                                st.thirst = curThirst;
                            }
                        } else {
                            // PlayerThirst.tick() đã trừ 4.0 hoặc reset
                            st.thirst = curThirst;
                        }
                    } else {
                        st.thirst = curThirst;
                    }
                }
            }
        }
    } catch (err) {
        if (!ddDrainErrLogged) {
            ddDrainErrLogged = true;
            try { console.error("[DOOMSDAY-DRAIN] Error: " + err); } catch (e2) {}
        }
    }
});

ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    var Arguments = event.arguments;

    function showStatus(ctx) {
        var loadedMod = ddGetLoadedThirstMod();
        var extraScale = ddGetThirstExtraScale();
        ctx.source.sendSuccess(
            Text.gold("✦ Tốc độ Đói & Khát Nước: ").append(
                Text.white((DD_DRAIN_CFG.enabled ? "ĐANG BẬT" : "ĐANG TẮT")
                    + " | Đói chậm x" + DD_DRAIN_CFG.hungerDiv.toFixed(2)
                    + " | Khát chậm x" + DD_DRAIN_CFG.thirstDiv.toFixed(2)
                    + " (so với mặc định game; modCfg=" + loadedMod.toFixed(2)
                    + ", extra=" + extraScale.toFixed(3) + ")")
            ), false
        );
        return 1;
    }

    event.register(
        Commands.literal("drain")
            .requires(function (src) { return src.hasPermission(2); })
            .executes(showStatus)
            .then(Commands.literal("status").executes(showStatus))
            .then(Commands.literal("on").executes(function (ctx) {
                DD_DRAIN_CFG.enabled = true;
                ddDrainState = {};
                ddDrainSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.green("✓ ĐÃ BẬT giảm tốc độ đói (x" + DD_DRAIN_CFG.hungerDiv.toFixed(2) + ") & khát (x" + DD_DRAIN_CFG.thirstDiv.toFixed(2) + ")."), false);
                return 1;
            }))
            .then(Commands.literal("off").executes(function (ctx) {
                DD_DRAIN_CFG.enabled = false;
                ddDrainState = {};
                ddDrainSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.yellow("Đã TẮT script giảm tốc độ đói & khát."), false);
                return 1;
            }))
            .then(Commands.literal("reset").executes(function (ctx) {
                DD_DRAIN_CFG.enabled = true;
                DD_DRAIN_CFG.hungerDiv = DD_DRAIN_DEFAULTS.hungerDiv;
                DD_DRAIN_CFG.thirstDiv = DD_DRAIN_DEFAULTS.thirstDiv;
                ddDrainState = {};
                ddDrainSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.gold("↺ Đã đặt lại mặc định: Đói chậm x3.00 | Khát chậm x20.00."), false);
                return 1;
            }))
            .then(
                Commands.literal("hunger").then(
                    Commands.argument("he_so", Arguments.STRING.create(event)).executes(function (ctx) {
                        var raw = String(Arguments.STRING.getResult(ctx, "he_so") || "").trim().replace(",", ".");
                        var val = parseFloat(raw);
                        if (isNaN(val) || val < 0.25 || val > 100) {
                            ctx.source.sendFailure(Text.red("Nhập hệ số chia từ 0.25 đến 100 (VD: /drain hunger 3)"));
                            return 0;
                        }
                        DD_DRAIN_CFG.hungerDiv = val;
                        DD_DRAIN_CFG.enabled = true;
                        ddDrainState = {};
                        ddDrainSaveConfig(ctx.source.server);
                        ctx.source.sendSuccess(Text.green("✓ Đã đặt độ đói chậm x" + val.toFixed(2) + " (áp dụng ngay)."), false);
                        return 1;
                    })
                )
            )
            .then(
                Commands.literal("thirst").then(
                    Commands.argument("he_so", Arguments.STRING.create(event)).executes(function (ctx) {
                        var raw = String(Arguments.STRING.getResult(ctx, "he_so") || "").trim().replace(",", ".");
                        var val = parseFloat(raw);
                        if (isNaN(val) || val < 0.25 || val > 100) {
                            ctx.source.sendFailure(Text.red("Nhập hệ số chia từ 0.25 đến 100 (VD: /drain thirst 20)"));
                            return 0;
                        }
                        DD_DRAIN_CFG.thirstDiv = val;
                        DD_DRAIN_CFG.enabled = true;
                        ddDrainState = {};
                        ddDrainSaveConfig(ctx.source.server);
                        ctx.source.sendSuccess(Text.green("✓ Đã đặt độ khát chậm x" + val.toFixed(2) + " so với mặc định game (áp dụng ngay)."), false);
                        return 1;
                    })
                )
            )
    );
});
