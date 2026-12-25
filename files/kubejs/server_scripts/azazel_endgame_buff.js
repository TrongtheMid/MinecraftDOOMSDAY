// priority: 10
// Chỉ tăng máu & giáp cho Azazel cùng đội quân Cult of Azazel lên tầm End-Game (ngang Baal ~25.000 HP), giữ nguyên sát thương gốc.

const AZAZEL_ENDGAME_STATS = {
    "netherman:azazel":          { hp: 50000.0, armor: 22.0 },
    "netherman:azazel_human":    { hp: 50000.0, armor: 24.0 },
    "netherman:bell_guardian":   { hp: 30000.0, armor: 18.0 },
    "netherman:gilded_golem":    { hp:  2500.0, armor: 16.0 },
    "netherman:guardian":        { hp:  2000.0, armor: 14.0 },
    "netherman:manipulator":     { hp:  1500.0, armor: 12.0 },
    "netherman:statue_entity":   { hp:  1200.0, armor: 14.0 },
    "netherman:statue_bossunit": { hp:   800.0, armor: 10.0 },
    "netherman:believer":        { hp:   600.0, armor: 10.0 },
    "netherman:ghastly":         { hp:   500.0, armor:  8.0 },
    "netherman:welcomer":        { hp:   600.0, armor:  8.0 }
};

function ddAzazelNormalizeId(raw) {
    const s = String(raw || "");
    if (!s) return "";
    if (s.indexOf(":") !== -1) return s;
    if (s.indexOf("entity.") === 0) {
        const rest = s.substring(7);
        const dot = rest.indexOf(".");
        if (dot > 0) return rest.substring(0, dot) + ":" + rest.substring(dot + 1);
    }
    return s;
}

function ddAzazelGetEntityId(ent) {
    if (!ent) return "";
    try {
        if (typeof ent.getType === "function") {
            const gt = ent.getType();
            if (gt != null) {
                const gts = String(gt);
                if (gts.indexOf(":") !== -1 && gts.indexOf(" ") === -1) return gts;
            }
        }
    } catch (e0) {}
    try {
        if (typeof ent.kjs$getType === "function") {
            const kt = String(ent.kjs$getType() || "");
            if (kt && kt.indexOf(":") !== -1 && kt.indexOf(" ") === -1) return kt;
        }
    } catch (e1) {}
    try {
        if (ent.type != null) {
            const ts = String(ent.type);
            if (ts.indexOf(":") !== -1 && ts.indexOf(" ") === -1) return ts;
        }
    } catch (e1b) {}
    try {
        const enc = (typeof ent.getEncodeId === "function") ? ent.getEncodeId()
            : ((typeof ent.m_20078_ === "function") ? ent.m_20078_() : null);
        if (enc != null) {
            const es = String(enc);
            if (es.indexOf(":") !== -1) return es;
        }
    } catch (e1c) {}
    try {
        const et = (typeof ent.getEntityType === "function") ? ent.getEntityType()
            : ((typeof ent.m_6095_ === "function") ? ent.m_6095_() : ent.entityType);
        if (et != null && typeof et !== "string") {
            const rawEt = String(et);
            const bir = Java.tryLoadClass("net.minecraft.core.registries.BuiltInRegistries");
            if (bir != null) {
                const reg = bir.f_256780_ || bir.ENTITY_TYPE;
                if (reg != null) {
                    const rl = (typeof reg.m_7981_ === "function") ? reg.m_7981_(et) : reg.getKey(et);
                    if (rl != null) {
                        const rs = String(rl);
                        if (rs && rs.indexOf(":") !== -1 && (rs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return rs;
                    }
                }
            }
            const ets = ddAzazelNormalizeId(rawEt);
            if (ets && ets.indexOf(":") !== -1) return ets;
        }
    } catch (e2) {}
    try {
        const norm = ddAzazelNormalizeId(ent.type);
        if (norm && norm.indexOf(":") !== -1) return norm;
    } catch (e3) {}
    return "";
}

EntityEvents.spawned(event => {
    try {
        const entity = event.entity;
        if (!entity || !entity.isLiving()) return;
        const typeId = ddAzazelGetEntityId(entity);
        const cfg = AZAZEL_ENDGAME_STATS[typeId];
        if (!cfg) return;

        if (entity.persistentData.getBoolean("doomsday_azazel_25k")) return;
        entity.persistentData.putBoolean("doomsday_azazel_25k", true);

        const server = event.server;
        if (!server) return;

        server.scheduleInTicks(2, () => {
            try {
                if (!entity || !entity.isAlive()) return;
                const maxHpAttr = entity.getAttribute("minecraft:generic.max_health");
                if (maxHpAttr) {
                    maxHpAttr.setBaseValue(cfg.hp);
                }
                const armorAttr = entity.getAttribute("minecraft:generic.armor");
                if (armorAttr && armorAttr.getBaseValue() < cfg.armor) {
                    armorAttr.setBaseValue(cfg.armor);
                }
                entity.setHealth(entity.getMaxHealth());
            } catch (innerErr) {}
        });
    } catch (err) {}
});
