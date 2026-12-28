// priority: 5
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Hệ thống Maid PvP tự động (server-only, KubeJS ES5 + đầy đủ fallback SRG Forge 1.20.1)
// Kích hoạt trong cả 3 trường hợp (khi PvP đang BẬT và không ở gần Boss 64 block):
//   1. Người chơi khác đánh vào Maid -> Maid đó phản công trong 15 giây.
//   2. Người chơi khác đánh vào Chủ nhân -> mọi Maid (không ngồi) của chủ trong 24 block lao vào bảo vệ chủ.
//   3. Chủ nhân đánh người chơi khác -> mọi Maid (không ngồi) của chủ trong 24 block hỗ trợ chủ đánh người đó.
// Luôn bảo vệ chủ nhân (không bao giờ đánh chủ), bỏ qua Creative/Spectator, tự dừng khi ra quá 28 block hoặc hết 15 giây.

var DD_MAID_MEM_CLS = null;
var DD_MAID_HAND_CLS = null;
var DD_MAID_AABB_CLS = null;
var DD_MAID_ATTR_CLS = null;
var DD_MAID_ATTACK_MEM = null;
var DD_MAID_MAIN_HAND = null;
var DD_MAID_ATK_ATTR = null;

try {
    DD_MAID_MEM_CLS = (typeof Java.tryLoadClass === "function")
        ? Java.tryLoadClass("net.minecraft.world.entity.ai.memory.MemoryModuleType")
        : Java.loadClass("net.minecraft.world.entity.ai.memory.MemoryModuleType");
    if (DD_MAID_MEM_CLS != null) {
        DD_MAID_ATTACK_MEM = DD_MAID_MEM_CLS.ATTACK_TARGET || DD_MAID_MEM_CLS.f_26372_ || null;
    }
} catch (ddMaidInitErr1) {}

try {
    DD_MAID_HAND_CLS = (typeof Java.tryLoadClass === "function")
        ? Java.tryLoadClass("net.minecraft.world.InteractionHand")
        : Java.loadClass("net.minecraft.world.InteractionHand");
    if (DD_MAID_HAND_CLS != null) {
        DD_MAID_MAIN_HAND = DD_MAID_HAND_CLS.MAIN_HAND || null;
    }
} catch (ddMaidInitErr2) {}

try {
    DD_MAID_AABB_CLS = (typeof Java.tryLoadClass === "function")
        ? Java.tryLoadClass("net.minecraft.world.phys.AABB")
        : Java.loadClass("net.minecraft.world.phys.AABB");
} catch (ddMaidInitErr3) {}

try {
    DD_MAID_ATTR_CLS = (typeof Java.tryLoadClass === "function")
        ? Java.tryLoadClass("net.minecraft.world.entity.ai.attributes.Attributes")
        : Java.loadClass("net.minecraft.world.entity.ai.attributes.Attributes");
    if (DD_MAID_ATTR_CLS != null) {
        DD_MAID_ATK_ATTR = DD_MAID_ATTR_CLS.ATTACK_DAMAGE || DD_MAID_ATTR_CLS.f_22281_ || null;
    }
} catch (ddMaidInitErr4) {}

var DD_MAID_RETALIATE_MAP = {};
var DD_MAID_RETALIATE_TICKS = 300;   // Đuổi đánh trong 15 giây sau đòn đánh cuối
var DD_MAID_ATTACK_COOLDOWN = 16;    // Tốc độ chém (~0.8 giây / hit)
var DD_MAID_MAX_CHASE_SQ = 28 * 28;  // Tầm đuổi tối đa 28 block
var DD_MAID_ASSIST_RADIUS = 24.0;    // Bán kính gọi Maid của chủ vào bảo vệ / hỗ trợ
var DD_MAID_MELEE_RANGE_SQ = 10.24;  // Tầm chém cận chiến (~3.2 block)
var ddMaidTickCount = 0;

function ddMaidIsEntityMaid(ent) {
    if (!ent) return false;
    try {
        var clsName = String(ent.getClass().getName() || "");
        if (clsName.indexOf("EntityMaid") !== -1) return true;
    } catch (e0) {}
    try {
        if (typeof ent.kjs$getType === "function" && String(ent.kjs$getType()) === "touhou_little_maid:maid") return true;
    } catch (e1) {}
    try {
        if (String(ent.type) === "touhou_little_maid:maid") return true;
    } catch (e2) {}
    return false;
}

function ddMaidIsPlayer(ent) {
    if (!ent) return false;
    try {
        if (typeof ent.isPlayer === "function") return Boolean(ent.isPlayer());
    } catch (e0) {}
    try {
        if (typeof ent.kjs$isPlayer === "function") return Boolean(ent.kjs$isPlayer());
    } catch (e1) {}
    try {
        var cn = String(ent.getClass().getName() || "");
        if (cn.indexOf("ServerPlayer") !== -1 || cn.indexOf("Player") !== -1) return true;
    } catch (e2) {}
    return false;
}

function ddMaidGetUuidStr(ent) {
    if (!ent) return "";
    try {
        if (typeof ent.getUUID === "function") {
            var u1 = ent.getUUID();
            if (u1 != null) return String(u1);
        }
    } catch (e1) {}
    try {
        if (typeof ent.m_20148_ === "function") {
            var u2 = ent.m_20148_();
            if (u2 != null) return String(u2);
        }
    } catch (e2) {}
    try {
        if (ent.uuid != null) return String(ent.uuid);
    } catch (e3) {}
    return "";
}

function ddMaidGetPlayerName(p) {
    if (!p) return "?";
    try {
        if (p.username) return String(p.username);
    } catch (e1) {}
    try {
        if (typeof p.getScoreboardName === "function") return String(p.getScoreboardName());
    } catch (e2) {}
    try {
        if (typeof p.m_6302_ === "function") return String(p.m_6302_());
    } catch (e3) {}
    return "?";
}

function ddMaidIsAlive(ent) {
    if (!ent) return false;
    try {
        if (typeof ent.isRemoved === "function" && ent.isRemoved()) return false;
        if (typeof ent.m_213877_ === "function" && ent.m_213877_()) return false;
    } catch (e0) {}
    try {
        if (typeof ent.isAlive === "function") return Boolean(ent.isAlive());
        if (typeof ent.m_6084_ === "function") return Boolean(ent.m_6084_());
    } catch (e1) {}
    return false;
}

function ddMaidGetOwnerUuidStr(maid) {
    try {
        if (typeof maid.getOwnerUUID === "function") {
            var u1 = maid.getOwnerUUID();
            if (u1 != null) return String(u1);
        }
    } catch (e1) {}
    try {
        if (typeof maid.m_21805_ === "function") {
            var u2 = maid.m_21805_();
            if (u2 != null) return String(u2);
        }
    } catch (e2) {}
    return "";
}

function ddMaidIsSitting(maid) {
    try {
        if (typeof maid.isMaidInSittingPose === "function") return Boolean(maid.isMaidInSittingPose());
    } catch (e0) {}
    try {
        if (typeof maid.isInSittingPose === "function") return Boolean(maid.isInSittingPose());
        if (typeof maid.m_21825_ === "function") return Boolean(maid.m_21825_());
    } catch (e1) {}
    return false;
}

function ddMaidGetCoord(ent, prop, srg, getter) {
    try {
        if (typeof ent[getter] === "function") return Number(ent[getter]());
    } catch (e1) {}
    try {
        if (typeof ent[srg] === "function") return Number(ent[srg]());
    } catch (e2) {}
    try {
        return Number(ent[prop]);
    } catch (e3) {}
    return 0;
}

function ddMaidGetLevel(ent) {
    if (!ent) return null;
    try {
        if (typeof ent.getLevel === "function") return ent.getLevel();
    } catch (e1) {}
    try {
        if (typeof ent.m_9236_ === "function") return ent.m_9236_();
    } catch (e2) {}
    try {
        return ent.level || null;
    } catch (e3) {}
    return null;
}

function ddMaidGetDimStr(ent) {
    var lvl = ddMaidGetLevel(ent);
    if (!lvl) return "";
    try {
        if (typeof lvl.dimension === "function") {
            var dk = lvl.dimension();
            if (dk && typeof dk.location === "function") return String(dk.location());
            if (dk && typeof dk.m_135782_ === "function") return String(dk.m_135782_());
        }
    } catch (e1) {}
    try {
        if (typeof lvl.m_46472_ === "function") {
            var dk2 = lvl.m_46472_();
            if (dk2 && typeof dk2.m_135782_ === "function") return String(dk2.m_135782_());
            if (dk2 && typeof dk2.location === "function") return String(dk2.location());
        }
    } catch (e2) {}
    try {
        if (lvl.dimension) return String(lvl.dimension);
    } catch (e3) {}
    return "";
}

function ddMaidIsPlayerExempt(p) {
    try {
        if (typeof p.isCreative === "function" && p.isCreative()) return true;
        if (typeof p.m_7500_ === "function" && p.m_7500_()) return true;
        if (typeof p.isSpectator === "function" && p.isSpectator()) return true;
        if (typeof p.m_5833_ === "function" && p.m_5833_()) return true;
    } catch (e) {}
    return false;
}

function ddMaidSetTarget(maid, target) {
    try {
        if (typeof maid.setTarget === "function") {
            maid.setTarget(target);
            return;
        }
    } catch (e1) {}
    try {
        if (typeof maid.m_6710_ === "function") {
            maid.m_6710_(target);
        }
    } catch (e2) {}
}

function ddMaidSetBrainTarget(maid, target) {
    if (!DD_MAID_ATTACK_MEM) return;
    try {
        var brain = null;
        if (typeof maid.getBrain === "function") brain = maid.getBrain();
        else if (typeof maid.m_6274_ === "function") brain = maid.m_6274_();
        if (!brain) return;
        if (target != null) {
            if (typeof brain.setMemory === "function") brain.setMemory(DD_MAID_ATTACK_MEM, target);
            else if (typeof brain.m_21879_ === "function") brain.m_21879_(DD_MAID_ATTACK_MEM, target);
        } else {
            if (typeof brain.eraseMemory === "function") brain.eraseMemory(DD_MAID_ATTACK_MEM);
            else if (typeof brain.m_21936_ === "function") brain.m_21936_(DD_MAID_ATTACK_MEM);
        }
    } catch (e) {}
}

function ddMaidLookAt(maid, target) {
    try {
        var lc = (typeof maid.getLookControl === "function") ? maid.getLookControl()
            : ((typeof maid.m_21563_ === "function") ? maid.m_21563_() : null);
        if (!lc) return;
        if (typeof lc.setLookAt === "function") lc.setLookAt(target, 30.0, 30.0);
        else if (typeof lc.m_24960_ === "function") lc.m_24960_(target, 30.0, 30.0);
    } catch (e) {}
}

function ddMaidMoveTo(maid, target, speed) {
    try {
        var nav = (typeof maid.getNavigation === "function") ? maid.getNavigation()
            : ((typeof maid.m_21573_ === "function") ? maid.m_21573_() : null);
        if (!nav) return;
        if (typeof nav.moveTo === "function") nav.moveTo(target, speed);
        else if (typeof nav.m_5624_ === "function") nav.m_5624_(target, speed);
    } catch (e) {}
}

function ddMaidGetAttackDamage(maid) {
    var dmg = 4.0;
    if (DD_MAID_ATK_ATTR != null) {
        try {
            if (typeof maid.getAttributeValue === "function") {
                dmg = Number(maid.getAttributeValue(DD_MAID_ATK_ATTR));
            } else if (typeof maid.m_21133_ === "function") {
                dmg = Number(maid.m_21133_(DD_MAID_ATK_ATTR));
            }
        } catch (e) {}
    }
    if (!dmg || dmg < 1.0) dmg = 4.0;
    return dmg;
}

function ddMaidSwingAndHurt(maid, target, state) {
    if (DD_MAID_MAIN_HAND != null) {
        try {
            if (typeof maid.swing === "function") maid.swing(DD_MAID_MAIN_HAND);
            else if (typeof maid.m_6674_ === "function") maid.m_6674_(DD_MAID_MAIN_HAND);
        } catch (e1) {}
    }

    var hurtOk = false;
    try {
        if (typeof maid.doHurtTarget === "function") hurtOk = Boolean(maid.doHurtTarget(target));
        else if (typeof maid.m_7327_ === "function") hurtOk = Boolean(maid.m_7327_(target));
    } catch (e2) {
        console.warn("[DOOMSDAY-MAID-PVP] doHurtTarget err: " + e2);
    }

    if (hurtOk) return true;

    // Fallback nếu EntityMaid.doHurtTarget bị chặn bởi isAlliedTo / AoeFriendlyFireGuard
    try {
        var lvl = ddMaidGetLevel(maid);
        var ds = null;
        if (lvl) {
            var dss = (typeof lvl.damageSources === "function") ? lvl.damageSources()
                : ((typeof lvl.m_269111_ === "function") ? lvl.m_269111_() : null);
            if (dss) {
                if (typeof dss.mobAttack === "function") ds = dss.mobAttack(maid);
                else if (typeof dss.m_269333_ === "function") ds = dss.m_269333_(maid);
            }
        }
        if (ds != null) {
            var dmg = ddMaidGetAttackDamage(maid);
            var fbOk = false;
            if (typeof target.hurt === "function") fbOk = Boolean(target.hurt(ds, dmg));
            else if (typeof target.m_6469_ === "function") fbOk = Boolean(target.m_6469_(ds, dmg));
            if (state && !state.loggedFallback) {
                state.loggedFallback = true;
                console.info("[DOOMSDAY-MAID-PVP] doHurtTarget=false -> fallback mobAttack(" + dmg.toFixed(1) + ") ok=" + fbOk + " target=" + ddMaidGetPlayerName(target));
            }
            return fbOk;
        }
    } catch (e3) {
        console.warn("[DOOMSDAY-MAID-PVP] Fallback hurt err: " + e3);
    }
    return false;
}

function ddMaidDistSq(maid, target) {
    try {
        if (typeof maid.distanceToSqr === "function") return Number(maid.distanceToSqr(target));
        if (typeof maid.m_20280_ === "function") return Number(maid.m_20280_(target));
    } catch (e) {}
    var dx = ddMaidGetCoord(maid, "x", "m_20185_", "getX") - ddMaidGetCoord(target, "x", "m_20185_", "getX");
    var dy = ddMaidGetCoord(maid, "y", "m_20186_", "getY") - ddMaidGetCoord(target, "y", "m_20186_", "getY");
    var dz = ddMaidGetCoord(maid, "z", "m_20189_", "getZ") - ddMaidGetCoord(target, "z", "m_20189_", "getZ");
    return dx * dx + dy * dy + dz * dz;
}

function ddMaidFindPlayerByUuid(server, uuidStr) {
    if (!server || !uuidStr) return null;
    try {
        var players = server.players;
        for (var i = 0; i < players.length; i++) {
            var p = players[i];
            if (p && ddMaidGetUuidStr(p) === uuidStr) {
                return p;
            }
        }
    } catch (e) {}
    return null;
}

function ddMaidClearState(maid, key) {
    if (maid && ddMaidIsAlive(maid)) {
        ddMaidSetBrainTarget(maid, null);
        ddMaidSetTarget(maid, null);
    }
    delete DD_MAID_RETALIATE_MAP[key];
}

function ddMaidRegisterTarget(maid, targetPlayer, reason) {
    if (!maid || !targetPlayer) return false;
    if (!ddMaidIsEntityMaid(maid)) return false;
    if (!ddMaidIsAlive(maid) || ddMaidIsSitting(maid)) return false;
    if (!ddMaidIsPlayer(targetPlayer) || ddMaidIsPlayerExempt(targetPlayer)) return false;

    var ownerUuid = ddMaidGetOwnerUuidStr(maid);
    var targetUuid = ddMaidGetUuidStr(targetPlayer);
    if (!targetUuid) return false;
    if (ownerUuid && ownerUuid === targetUuid) return false; // Tuyệt đối bảo vệ chủ nhân

    var maidKey = ddMaidGetUuidStr(maid);
    if (!maidKey) return false;

    var existing = DD_MAID_RETALIATE_MAP[maidKey];
    var isNewAggro = (!existing || existing.targetUUID !== targetUuid);

    DD_MAID_RETALIATE_MAP[maidKey] = {
        maid: maid,
        targetUUID: targetUuid,
        targetName: ddMaidGetPlayerName(targetPlayer),
        reason: reason || "retaliate",
        expireTick: ddMaidTickCount + DD_MAID_RETALIATE_TICKS,
        nextAttackTick: existing ? existing.nextAttackTick : ddMaidTickCount,
        loggedFallback: existing ? existing.loggedFallback : false
    };

    ddMaidSetBrainTarget(maid, targetPlayer);
    ddMaidSetTarget(maid, targetPlayer);

    if (isNewAggro) {
        console.info("[DOOMSDAY-MAID-PVP] Maid " + maidKey.substring(0, 8) + " -> " + ddMaidGetPlayerName(targetPlayer) + " (" + (reason || "retaliate") + ")");
    }
    return true;
}

function ddMaidRallyOwnerMaids(ownerPlayer, targetPlayer, level, reason) {
    if (!ownerPlayer || !targetPlayer || !level || !DD_MAID_AABB_CLS) return 0;
    var ownerUuid = ddMaidGetUuidStr(ownerPlayer);
    var targetUuid = ddMaidGetUuidStr(targetPlayer);
    if (!ownerUuid || !targetUuid || ownerUuid === targetUuid) return 0;
    if (ddMaidIsPlayerExempt(targetPlayer)) return 0;

    var ox = ddMaidGetCoord(ownerPlayer, "x", "m_20185_", "getX");
    var oy = ddMaidGetCoord(ownerPlayer, "y", "m_20186_", "getY");
    var oz = ddMaidGetCoord(ownerPlayer, "z", "m_20189_", "getZ");
    var r = DD_MAID_ASSIST_RADIUS;
    var box = new DD_MAID_AABB_CLS(ox - r, oy - 12.0, oz - r, ox + r, oy + 12.0, oz + r);

    var list = null;
    try {
        if (typeof level.getEntities === "function") list = level.getEntities(null, box);
        else if (typeof level.m_45933_ === "function") list = level.m_45933_(null, box);
    } catch (e1) {}
    if (!list) return 0;

    var count = 0;
    var size = (typeof list.size === "function") ? list.size() : (list.length || 0);
    for (var i = 0; i < size; i++) {
        try {
            var ent = (typeof list.get === "function") ? list.get(i) : list[i];
            if (!ddMaidIsEntityMaid(ent)) continue;
            if (ddMaidGetOwnerUuidStr(ent) !== ownerUuid) continue;
            if (ddMaidRegisterTarget(ent, targetPlayer, reason)) {
                count = count + 1;
            }
        } catch (e2) {}
    }
    return count;
}

function ddMaidResolveSourcePlayer(src) {
    if (!src) return null;
    try {
        if (src.player && ddMaidIsPlayer(src.player)) return src.player;
    } catch (e0) {}
    try {
        if (src.actual && ddMaidIsPlayer(src.actual)) return src.actual;
    } catch (e1) {}
    try {
        if (typeof src.getEntity === "function") {
            var e = src.getEntity();
            if (e && ddMaidIsPlayer(e)) return e;
        }
    } catch (e2) {}
    try {
        if (typeof src.m_7639_ === "function") {
            var e2 = src.m_7639_();
            if (e2 && ddMaidIsPlayer(e2)) return e2;
        }
    } catch (e3) {}
    return null;
}

// Hook 1: Được gọi từ doomsday_boss_no_pvp.js ở tầng LivingAttackEvent (bắt sớm ngay cả khi bị khiên/bảo vệ chặn)
global.doomsdayOnMaidDirectAttack = function (event) {
    try {
        if (typeof DD_GLOBAL_PVP_ENABLED !== "undefined" && !DD_GLOBAL_PVP_ENABLED) return;
        var victim = (typeof event.getEntity === "function") ? event.getEntity() : event.entity;
        if (!ddMaidIsEntityMaid(victim)) return;

        var lvl = ddMaidGetLevel(victim);
        if (!lvl || (typeof lvl.isClientSide === "function" && lvl.isClientSide()) || (typeof lvl.m_5776_ === "function" && lvl.m_5776_())) return;

        var src = (typeof event.getSource === "function") ? event.getSource() : event.source;
        var attacker = ddMaidResolveSourcePlayer(src);
        if (!attacker) return;

        ddMaidRegisterTarget(victim, attacker, "maid_hit");
    } catch (err) {
        console.warn("[DOOMSDAY-MAID-PVP] DirectAttack hook err: " + err);
    }
};

// Hook 2: Được gọi từ doomsday_boss_no_pvp.js sau khi xác nhận PvP giữa 2 người chơi là hợp lệ (không tắt PvP, không gần Boss)
global.doomsdayOnPlayerPvpForMaids = function (attacker, victim, level, server) {
    try {
        if (typeof DD_GLOBAL_PVP_ENABLED !== "undefined" && !DD_GLOBAL_PVP_ENABLED) return;
        // Maid của nạn nhân bảo vệ chủ -> đánh người tấn công
        ddMaidRallyOwnerMaids(victim, attacker, level, "defend_owner");
        // Maid của người tấn công hỗ trợ chủ -> đánh nạn nhân
        ddMaidRallyOwnerMaids(attacker, victim, level, "assist_owner");
    } catch (err) {
        console.warn("[DOOMSDAY-MAID-PVP] OwnerPvp hook err: " + err);
    }
};

// Dự phòng EntityEvents.hurt khi Maid bị đánh trực tiếp
EntityEvents.hurt(function (event) {
    try {
        if (typeof DD_GLOBAL_PVP_ENABLED !== "undefined" && !DD_GLOBAL_PVP_ENABLED) return;
        var maid = event.entity;
        if (!ddMaidIsEntityMaid(maid)) return;
        var attacker = ddMaidResolveSourcePlayer(event.source);
        if (!attacker) return;
        ddMaidRegisterTarget(maid, attacker, "maid_hurt");
    } catch (err) {
        console.warn("[DOOMSDAY-MAID-PVP] Hurt error: " + err);
    }
});

// Vòng lặp điều khiển Maid đuổi theo & đánh người chơi trong danh sách mục tiêu
ServerEvents.tick(function (event) {
    ddMaidTickCount = ddMaidTickCount + 1;
    if (ddMaidTickCount % 2 !== 0) return;

    try {
        var keys = Object.keys(DD_MAID_RETALIATE_MAP);
        if (keys.length === 0) return;

        var pvpOff = (typeof DD_GLOBAL_PVP_ENABLED !== "undefined" && !DD_GLOBAL_PVP_ENABLED);
        var srv = event.server;

        for (var i = 0; i < keys.length; i++) {
            var key = keys[i];
            var state = DD_MAID_RETALIATE_MAP[key];
            if (!state) {
                delete DD_MAID_RETALIATE_MAP[key];
                continue;
            }
            var maid = state.maid;

            if (pvpOff || !ddMaidIsAlive(maid) || ddMaidIsSitting(maid) || ddMaidTickCount > state.expireTick) {
                ddMaidClearState(maid, key);
                continue;
            }

            var target = ddMaidFindPlayerByUuid(srv, state.targetUUID);
            if (!target || !ddMaidIsAlive(target) || ddMaidIsPlayerExempt(target) ||
                ddMaidGetDimStr(target) !== ddMaidGetDimStr(maid)) {
                ddMaidClearState(maid, key);
                continue;
            }

            var distSq = ddMaidDistSq(maid, target);
            if (distSq > DD_MAID_MAX_CHASE_SQ) {
                ddMaidClearState(maid, key);
                continue;
            }

            // Giữ mục tiêu trong Brain (hỗ trợ cả phép / cung / kiếm)
            ddMaidSetBrainTarget(maid, target);
            ddMaidSetTarget(maid, target);

            // Quay mặt và chạy về phía mục tiêu
            ddMaidLookAt(maid, target);
            if (distSq > 4.0) {
                ddMaidMoveTo(maid, target, 1.3);
            }

            // Chém bằng vũ khí & chỉ số thật của Maid (có fallback mobAttack nếu bị chặn)
            if (distSq <= DD_MAID_MELEE_RANGE_SQ && ddMaidTickCount >= state.nextAttackTick) {
                state.nextAttackTick = ddMaidTickCount + DD_MAID_ATTACK_COOLDOWN;
                ddMaidSwingAndHurt(maid, target, state);
            }
        }
    } catch (err) {
        console.warn("[DOOMSDAY-MAID-PVP] Tick error: " + err);
    }
});

// Lệnh OP kiểm tra nhanh trạng thái Maid PvP: /maidpvp status
ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    event.register(
        Commands.literal("maidpvp")
            .requires(function (src) { return src.hasPermission(2); })
            .executes(function (ctx) {
                var keys = Object.keys(DD_MAID_RETALIATE_MAP);
                var summary = keys.map(function (k) {
                    var st = DD_MAID_RETALIATE_MAP[k];
                    return k.substring(0, 6) + "->" + (st ? st.targetName + "(" + st.reason + ")" : "?");
                }).join(", ");
                ctx.source.sendSuccess(Text.gold("✦ Maid PvP: ").append(Text.white("active=" + keys.length + (summary ? " [" + summary + "]" : " (không có Maid đang phản công)"))), false);
                return 1;
            })
    );
});

console.info("[DOOMSDAY-MAID-PVP] Loaded v2 maid_retaliate_pvp.js OK (attackMem=" + (DD_MAID_ATTACK_MEM != null) + ", mainHand=" + (DD_MAID_MAIN_HAND != null) + ", aabb=" + (DD_MAID_AABB_CLS != null) + ", atkAttr=" + (DD_MAID_ATK_ATTR != null) + ").");
