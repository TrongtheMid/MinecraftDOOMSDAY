// priority: 5
// Biên Niên Sử Tro Tàn — Maid tự động đánh trả người chơi khác khi bị đánh (trừ chủ nhân)
// Chạy hoàn toàn phía Server (KubeJS ES5 + đầy đủ fallback SRG Forge 1.20.1).

var DD_MAID_MEM_CLS = null;
var DD_MAID_HAND_CLS = null;
var DD_MAID_ATTACK_MEM = null;
var DD_MAID_MAIN_HAND = null;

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

var DD_MAID_RETALIATE_MAP = {};
var DD_MAID_RETALIATE_TICKS = 300; // Đuổi đánh trong 15 giây sau đòn đánh cuối
var DD_MAID_ATTACK_COOLDOWN = 16;  // Tốc độ chém (~0.8 giây / hit)
var DD_MAID_MAX_CHASE_SQ = 28 * 28; // Tầm đuổi tối đa 28 block
var ddMaidTickCount = 0;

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

function ddMaidSwingAndHurt(maid, target) {
    if (DD_MAID_MAIN_HAND != null) {
        try {
            if (typeof maid.swing === "function") maid.swing(DD_MAID_MAIN_HAND);
            else if (typeof maid.m_6674_ === "function") maid.m_6674_(DD_MAID_MAIN_HAND);
        } catch (e1) {}
    }
    try {
        if (typeof maid.doHurtTarget === "function") maid.doHurtTarget(target);
        else if (typeof maid.m_7327_ === "function") maid.m_7327_(target);
    } catch (e2) {}
}

function ddMaidDistSq(maid, target) {
    try {
        if (typeof maid.distanceToSqr === "function") return Number(maid.distanceToSqr(target));
        if (typeof maid.m_20280_ === "function") return Number(maid.m_20280_(target));
    } catch (e) {}
    try {
        var dx = Number(maid.x) - Number(target.x);
        var dy = Number(maid.y) - Number(target.y);
        var dz = Number(maid.z) - Number(target.z);
        return dx * dx + dy * dy + dz * dz;
    } catch (e2) {}
    return 999999;
}

function ddMaidFindPlayerByUuid(server, uuidStr) {
    if (!server || !uuidStr) return null;
    try {
        var players = server.players;
        for (var i = 0; i < players.length; i++) {
            var p = players[i];
            if (p && String(p.uuid) === uuidStr) {
                return p;
            }
        }
    } catch (e) {}
    return null;
}

function ddMaidIsPlayerExempt(p) {
    try {
        if (typeof p.isCreative === "function" && p.isCreative()) return true;
        if (typeof p.isSpectator === "function" && p.isSpectator()) return true;
    } catch (e) {}
    return false;
}

function ddMaidClearState(maid, key) {
    if (maid && ddMaidIsAlive(maid)) {
        ddMaidSetBrainTarget(maid, null);
        ddMaidSetTarget(maid, null);
    }
    delete DD_MAID_RETALIATE_MAP[key];
}

// 1. Khi Maid bị người chơi khác đánh (trừ chủ nhân) -> kích hoạt phản công
EntityEvents.hurt(function (event) {
    try {
        if (typeof DD_GLOBAL_PVP_ENABLED !== "undefined" && !DD_GLOBAL_PVP_ENABLED) return;
        var maid = event.entity;
        if (!maid || String(maid.type) !== "touhou_little_maid:maid") return;
        if (!ddMaidIsAlive(maid) || ddMaidIsSitting(maid)) return;

        var src = event.source;
        if (!src) return;
        var attacker = src.player || src.actual || null;
        if (!attacker || typeof attacker.isPlayer !== "function" || !attacker.isPlayer()) return;
        if (ddMaidIsPlayerExempt(attacker)) return;

        var ownerUuid = ddMaidGetOwnerUuidStr(maid);
        var attackerUuid = String(attacker.uuid);
        if (ownerUuid && ownerUuid === attackerUuid) return; // Bảo vệ chủ nhân

        var maidKey = String(maid.uuid);
        var existing = DD_MAID_RETALIATE_MAP[maidKey];
        var isNewAggro = (!existing || existing.targetUUID !== attackerUuid);

        DD_MAID_RETALIATE_MAP[maidKey] = {
            maid: maid,
            targetUUID: attackerUuid,
            expireTick: ddMaidTickCount + DD_MAID_RETALIATE_TICKS,
            nextAttackTick: existing ? existing.nextAttackTick : ddMaidTickCount
        };

        ddMaidSetBrainTarget(maid, attacker);
        ddMaidSetTarget(maid, attacker);

        if (isNewAggro) {
            console.info("[DOOMSDAY-MAID-PVP] Maid " + maidKey.substring(0, 8) + " retaliating against " + String(attacker.username));
        }
    } catch (err) {
        console.warn("[DOOMSDAY-MAID-PVP] Hurt error: " + err);
    }
});

// 2. Điều khiển Maid đuổi theo và chém người chơi đang trong danh sách phản công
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
                String(target.level.dimension) !== String(maid.level.dimension)) {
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

            // Quay mặt và di chuyển về phía người chơi
            ddMaidLookAt(maid, target);
            if (distSq > 4.0) {
                ddMaidMoveTo(maid, target, 1.25);
            }

            // Chém bằng vũ khí & chỉ số thật của Maid (tính cả Enchant, Apotheosis, Maid Upgrades)
            if (distSq <= 9.0 && ddMaidTickCount >= state.nextAttackTick) {
                state.nextAttackTick = ddMaidTickCount + DD_MAID_ATTACK_COOLDOWN;
                ddMaidSwingAndHurt(maid, target);
            }
        }
    } catch (err) {
        console.warn("[DOOMSDAY-MAID-PVP] Tick error: " + err);
    }
});

console.info("[DOOMSDAY-MAID-PVP] Loaded maid_retaliate_pvp.js OK (attackMem=" + (DD_MAID_ATTACK_MEM != null) + ", mainHand=" + (DD_MAID_MAIN_HAND != null) + ").");
