// priority: 10
// MODDOOMSDAY — Giảm toàn bộ dòng & ngọc đánh theo % máu của Apotheosis xuống 0.5% - 1.0%
// Chạy 100% server-side qua ServerEvents.highPriorityData (Apotheosis tự động đồng bộ datapack & tooltip xuống Client khi vào server).
//
// Các nguồn đã giảm:
//   1. Affix Giant Slaying (vũ khí nặng, attributeslib:current_hp_damage):
//      Gốc: 5%-20% máu hiện tại -> Mới: 0.5%-0.6% (Common), 0.5%-0.7% (Uncommon), 0.6%-0.8% (Rare), 0.7%-0.9% (Epic), 0.8%-1.0% (Mythic), 0.9%-1.0% (Ancient).
//   2. Ngọc Tyrannical (apotheosis:gems/core/tyrannical, bonus heavy_weapon):
//      Gốc: 2.5%-25% máu hiện tại -> Mới: 0.5% / 0.6% / 0.7% / 0.8% / 0.9% / 1.0% (Common -> Ancient).
//      (Giữ nguyên 100% toàn bộ các bonus khác của ngọc trên kiếm, giáp, khiên, cung).
//   3. Affix Executing (vũ khí nặng, kết liễu tức thì theo % máu còn lại):
//      Gốc: 5%-15% máu tối đa -> Mới: 0.5%-0.7% (Epic), 0.7%-0.9% (Mythic), 0.8%-1.0% (Ancient).

ServerEvents.highPriorityData(function (event) {
    // 1. Giant Slaying (0.5% - 1.0% current HP damage)
    event.addJson("apotheosis:affixes/heavy_weapon/attribute/giant_slaying", {
        type: "apotheosis:attribute",
        attribute: "attributeslib:current_hp_damage",
        operation: "ADDITION",
        values: {
            common:   { min: 0.005, steps: 1, step: 0.001 },
            uncommon: { min: 0.005, steps: 2, step: 0.001 },
            rare:     { min: 0.006, steps: 2, step: 0.001 },
            epic:     { min: 0.007, steps: 2, step: 0.001 },
            mythic:   { min: 0.008, steps: 2, step: 0.001 },
            ancient:  { min: 0.009, steps: 1, step: 0.001 }
        },
        types: [
            "heavy_weapon"
        ]
    });

    // 2. Ngọc Tyrannical (chỉ giảm bonus heavy_weapon current_hp_damage xuống 0.5% - 1.0%, giữ nguyên các bonus khác)
    event.addJson("apotheosis:gems/core/tyrannical", {
        variant: "tyrannical",
        weight: 10,
        quality: 0,
        unique: true,
        dimensions: [],
        bonuses: [
            {
                type: "apotheosis:attribute",
                gem_class: {
                    key: "heavy_weapon",
                    types: ["heavy_weapon"]
                },
                attribute: "attributeslib:current_hp_damage",
                operation: "ADDITION",
                values: {
                    common: 0.005,
                    uncommon: 0.006,
                    rare: 0.007,
                    epic: 0.008,
                    mythic: 0.009,
                    ancient: 0.01
                }
            },
            {
                type: "apotheosis:attribute",
                gem_class: {
                    key: "light_weapon",
                    types: ["sword", "trident"]
                },
                attribute: "minecraft:generic.attack_knockback",
                operation: "ADDITION",
                values: {
                    common: 0.5,
                    uncommon: 1,
                    rare: 1.5,
                    epic: 2,
                    mythic: 3,
                    ancient: 3.5
                }
            },
            {
                type: "apotheosis:attribute",
                gem_class: {
                    key: "core_armor",
                    types: ["chestplate", "leggings"]
                },
                attribute: "minecraft:generic.armor_toughness",
                operation: "ADDITION",
                values: {
                    common: 0.5,
                    uncommon: 1,
                    rare: 1.5,
                    epic: 2.5,
                    mythic: 4,
                    ancient: 6
                }
            },
            {
                type: "apotheosis:attribute",
                gem_class: {
                    key: "shield",
                    types: ["shield"]
                },
                attribute: "minecraft:generic.armor_toughness",
                operation: "MULTIPLY_TOTAL",
                values: {
                    common: 0.05,
                    uncommon: 0.10,
                    rare: 0.15,
                    epic: 0.225,
                    mythic: 0.3,
                    ancient: 0.425
                }
            },
            {
                type: "apotheosis:mob_effect",
                gem_class: {
                    key: "ranged_weapon",
                    types: ["bow", "crossbow"]
                },
                mob_effect: "attributeslib:bleeding",
                stack_on_reapply: true,
                target: "arrow_target",
                values: {
                    mythic: {
                        duration: 160,
                        amplifier: 0,
                        cooldown: 40
                    },
                    ancient: {
                        duration: 160,
                        amplifier: 1,
                        cooldown: 40
                    }
                }
            }
        ]
    });

    // 3. Executing (kết liễu tức thì theo % máu còn lại: 5%-15% -> 0.5%-1.0%)
    event.addJson("apotheosis:affixes/heavy_weapon/special/executing", {
        type: "apotheosis:executing",
        values: {
            epic:    { min: 0.005, steps: 2, step: 0.001 },
            mythic:  { min: 0.007, steps: 2, step: 0.001 },
            ancient: { min: 0.008, steps: 2, step: 0.001 }
        }
    });

    console.info("[DOOMSDAY-PCTHP] Applied Apotheosis %HP datapack nerfs: giant_slaying (0.5%-1.0%), tyrannical (0.5%-1.0%), executing (0.5%-1.0%).");
});
