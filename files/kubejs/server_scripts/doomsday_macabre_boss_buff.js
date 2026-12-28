// priority: 8
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Tăng máu riêng cho 6 Boss Chính Khu Vực VII (Macabre)
// - 5 Sứ Giả Chính (Morphegor, Valamon, Gomoria, Baal, Gargamaw): ×2.0 HP (MULTIPLY_TOTAL +1.0)
// - Trùm Cuối Dead God: ×4.0 HP (MULTIPLY_TOTAL +3.0 — đã cân bằng cho tổ đội 4 người)
// - Không đụng vào 4 Boss Phụ Macabre (Kusozu Fetus, The Hollow Man, Tantrum, Meshuggeneh).
// - Dùng AttributeModifier vĩnh viễn theo UUID cố định -> chỉ áp 1 lần duy nhất, KHÔNG bao giờ nhân lặp khi reload chunk/restart!

var DD_MAC_HP_UUID_STR = "d7a4c9e1-7777-4b22-8f11-00000000a001";
var DD_MAC_HP_MOD_NAME = "ashfall_macabre_main_boss_hp";

var DD_MAC_BOSS_MULT = {
    "macabre:morphegor":       1.0, // MULTIPLY_TOTAL +1.0 => ×2.0 HP
    "macabre:morphegor_split": 1.0, // MULTIPLY_TOTAL +1.0 => ×2.0 HP
    "macabre:valamon":         1.0, // MULTIPLY_TOTAL +1.0 => ×2.0 HP
    "macabre:gomoria":         1.0, // MULTIPLY_TOTAL +1.0 => ×2.0 HP
    "macabre:baal":            1.0, // MULTIPLY_TOTAL +1.0 => ×2.0 HP
    "macabre:gargamaw":        1.0, // MULTIPLY_TOTAL +1.0 => ×2.0 HP
    "macabre:dead_god":        3.0  // MULTIPLY_TOTAL +3.0 => ×4.0 HP
};

var ddMacClsTried = false;
var ddMacHpUuid = null;
var ddMacAttrModCls = null;
var ddMacAttrOpCls = null;
var ddMacMaxHpAttr = null;

function ddMacEnsureClasses() {
    if (ddMacClsTried) return (ddMacHpUuid != null && ddMacAttrModCls != null && ddMacAttrOpCls != null);
    ddMacClsTried = true;
    try {
        var UUID = Java.loadClass("java.util.UUID");
        ddMacHpUuid = UUID.fromString(DD_MAC_HP_UUID_STR);
        ddMacAttrModCls = Java.loadClass("net.minecraft.world.entity.ai.attributes.AttributeModifier");
        ddMacAttrOpCls = Java.loadClass("net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation");
        try {
            var Attrs = Java.loadClass("net.minecraft.world.entity.ai.attributes.Attributes");
            ddMacMaxHpAttr = Attrs.MAX_HEALTH || Attrs.f_22276_ || null;
        } catch (e1) {
            ddMacMaxHpAttr = null;
        }
        console.info("[LUCGIOI-MACABRE-HP] Loaded OK (5 Prophets x2, Dead God x4).");
        return true;
    } catch (e) {
        console.error("[LUCGIOI-MACABRE-HP] Failed to load classes: " + e);
        return false;
    }
}

function ddMacGetEntityId(ent) {
    if (!ent) return "";
    try {
        if (typeof ent.getType === "function") {
            var gt = ent.getType();
            if (gt != null) {
                var gts = String(gt);
                if (gts.indexOf(":") !== -1 && gts.indexOf(" ") === -1) return gts;
            }
        }
    } catch (e0) {}
    try {
        if (typeof ent.kjs$getType === "function") {
            var kt = String(ent.kjs$getType() || "");
            if (kt && kt.indexOf(":") !== -1 && kt.indexOf(" ") === -1) return kt;
        }
    } catch (e1) {}
    try {
        if (ent.type != null) {
            var ts = String(ent.type);
            if (ts.indexOf(":") !== -1 && ts.indexOf(" ") === -1) return ts;
        }
    } catch (e2) {}
    try {
        var enc = (typeof ent.getEncodeId === "function") ? ent.getEncodeId()
            : ((typeof ent.m_20078_ === "function") ? ent.m_20078_() : null);
        if (enc != null) {
            var es = String(enc);
            if (es.indexOf(":") !== -1) return es;
        }
    } catch (e3) {}
    return "";
}

function ddMacGetMaxHpAttr(ent) {
    try {
        if (typeof ent.getAttribute === "function") {
            var a1 = ent.getAttribute("minecraft:generic.max_health");
            if (a1 != null) return a1;
        }
    } catch (e1) {}
    if (ddMacMaxHpAttr != null) {
        try {
            if (typeof ent.m_21051_ === "function") {
                var a2 = ent.m_21051_(ddMacMaxHpAttr);
                if (a2 != null) return a2;
            }
        } catch (e2) {}
    }
    return null;
}

function ddMacHasMod(attr, uuid) {
    try { if (typeof attr.getModifier === "function") return attr.getModifier(uuid) != null; } catch (e1) {}
    try { if (typeof attr.m_22111_ === "function") return attr.m_22111_(uuid) != null; } catch (e2) {}
    return false;
}

function ddMacAddPermMod(attr, mod) {
    try {
        if (typeof attr.addPermanentModifier === "function") {
            attr.addPermanentModifier(mod);
            return true;
        }
    } catch (e1) {}
    try {
        if (typeof attr.m_22125_ === "function") {
            attr.m_22125_(mod);
            return true;
        }
    } catch (e2) {}
    return false;
}

EntityEvents.spawned(function (event) {
    try {
        var ent = event.entity;
        if (!ent || !ent.level || ent.level.isClientSide()) return;
        if (!ent.isLiving()) return;

        var typeId = ddMacGetEntityId(ent);
        var addTotal = DD_MAC_BOSS_MULT[typeId];
        if (addTotal === undefined) return;

        if (ent.persistentData && ent.persistentData.getBoolean("dd_mac_t7_hp_done")) return;
        if (!ddMacEnsureClasses()) return;

        var srv = event.server;
        if (!srv) return;
        if (ent.persistentData) ent.persistentData.putBoolean("dd_mac_t7_hp_done", true);

        // Chờ 1 tick để MacabreBossHealth (+600, x36) và Majrusz (x1.2/x2.0/x2.8) áp xong trước,
        // và chạy TRƯỚC doomsday_boss_hp_scale.js (tick +2)!
        srv.scheduleInTicks(1, function () {
            try {
                if (!ent || !ent.isAlive()) return;
                var attr = ddMacGetMaxHpAttr(ent);
                if (!attr || ddMacHasMod(attr, ddMacHpUuid)) return;

                var oldMax = Number(typeof ent.getMaxHealth === "function" ? ent.getMaxHealth() : ent.m_21233_());
                var mod = new ddMacAttrModCls(ddMacHpUuid, DD_MAC_HP_MOD_NAME, Number(addTotal), ddMacAttrOpCls.MULTIPLY_TOTAL);
                if (ddMacAddPermMod(attr, mod)) {
                    var newMax = Number(typeof ent.getMaxHealth === "function" ? ent.getMaxHealth() : ent.m_21233_());
                    if (newMax > 0 && !isNaN(newMax)) {
                        if (typeof ent.setHealth === "function") ent.setHealth(newMax);
                        else if (typeof ent.m_21153_ === "function") ent.m_21153_(newMax);
                    }
                    console.info("[LUCGIOI-MACABRE-HP] Buffed " + typeId + " x" + (1 + addTotal) + ": " + Math.round(oldMax) + " -> " + Math.round(newMax) + " HP");
                }
            } catch (ie) {
                console.error("[LUCGIOI-MACABRE-HP] Apply error on " + typeId + ": " + ie);
            }
        });
    } catch (err) {
        console.error("[LUCGIOI-MACABRE-HP] Spawn error: " + err);
    }
});
