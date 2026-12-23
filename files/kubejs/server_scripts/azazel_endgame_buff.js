// priority: 10
// Chỉ tăng máu & giáp cho Azazel cùng đội quân Cult of Azazel lên tầm End-Game (ngang Baal ~25.000 HP), giữ nguyên sát thương gốc.

const AZAZEL_ENDGAME_STATS = {
    "netherman:azazel":          { hp: 25000.0, armor: 22.0 },
    "netherman:azazel_human":    { hp: 25000.0, armor: 24.0 },
    "netherman:bell_guardian":   { hp: 15000.0, armor: 18.0 },
    "netherman:gilded_golem":    { hp:  2500.0, armor: 16.0 },
    "netherman:guardian":        { hp:  2000.0, armor: 14.0 },
    "netherman:manipulator":     { hp:  1500.0, armor: 12.0 },
    "netherman:statue_entity":   { hp:  1200.0, armor: 14.0 },
    "netherman:statue_bossunit": { hp:   800.0, armor: 10.0 },
    "netherman:believer":        { hp:   600.0, armor: 10.0 },
    "netherman:ghastly":         { hp:   500.0, armor:  8.0 },
    "netherman:welcomer":        { hp:   600.0, armor:  8.0 }
};

EntityEvents.spawned(event => {
    try {
        const entity = event.entity;
        if (!entity || !entity.isLiving()) return;
        const typeId = String(entity.type);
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
