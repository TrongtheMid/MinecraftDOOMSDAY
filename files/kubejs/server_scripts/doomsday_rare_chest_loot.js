// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Tỉ lệ rớt kho báu hiếm đa mod trong toàn bộ rương (tương thích Lootr 6 người)
// Nguyên tắc cân bằng:
// - Không bao giờ chèn vật phẩm khóa cổng / triệu hồi boss cốt truyện chính (Boss Stem Cell, Sacrificial Dirk, Perturbation...)
// - Chia tầng hiếm theo chiều không gian (Overworld / Nether / The Aether / The End & Macabre) để không làm vỡ tiến trình game.

LootJS.modifiers(event => {
    // =========================================================================
    // 1. TẦNG 1 — NGUYÊN LIỆU & VẬT PHẨM ĐA MOD HIẾM (38% mỗi rương, 1–2 món)
    // =========================================================================
    event.addLootTypeModifier(LootType.CHEST).pool(pool => {
        pool.randomChance(0.38);
        pool.addWeightedLoot([1, 2], [
            // Iron's Spells: mực phép, tinh chất, rune cổ
            LootEntry.of("irons_spellbooks:common_ink", 2).withWeight(14),
            LootEntry.of("irons_spellbooks:uncommon_ink", 1).withWeight(10),
            LootEntry.of("irons_spellbooks:rare_ink", 1).withWeight(5),
            LootEntry.of("irons_spellbooks:arcane_essence", 3).withWeight(14),
            LootEntry.of("irons_spellbooks:blank_rune", 1).withWeight(9),
            LootEntry.of("irons_spellbooks:fire_rune", 1).withWeight(5),
            LootEntry.of("irons_spellbooks:ice_rune", 1).withWeight(5),
            LootEntry.of("irons_spellbooks:lightning_rune", 1).withWeight(5),
            LootEntry.of("irons_spellbooks:blood_rune", 1).withWeight(4),
            LootEntry.of("irons_spellbooks:holy_rune", 1).withWeight(4),
            LootEntry.of("irons_spellbooks:evocation_rune", 1).withWeight(4),
            LootEntry.of("irons_spellbooks:ender_rune", 1).withWeight(4),

            // Terramity: đá quý cơ bản & nguyên liệu sớm
            LootEntry.of("terramity:ruby", 1).withWeight(9),
            LootEntry.of("terramity:sapphire", 1).withWeight(9),
            LootEntry.of("terramity:onyx", 1).withWeight(8),
            LootEntry.of("terramity:topaz", 1).withWeight(9),
            LootEntry.of("terramity:dimlite_ingot", 1).withWeight(6),
            LootEntry.of("terramity:fairy_dust", 2).withWeight(7),
            LootEntry.of("terramity:lost_soul", 1).withWeight(6),

            // Marium's Soulslike Weaponry
            LootEntry.of("soulsweapons:moonstone", 2).withWeight(10),
            LootEntry.of("soulsweapons:verglas", 2).withWeight(9),
            LootEntry.of("soulsweapons:lost_soul", 1).withWeight(7),
            LootEntry.of("soulsweapons:blood_vial", 1).withWeight(7),
            LootEntry.of("soulsweapons:chungus_emerald", 1).withWeight(6),

            // Apotheosis: bụi ngọc, mảnh nâng cấp & ấn phù
            LootEntry.of("apotheosis:gem_dust", 2).withWeight(12),
            LootEntry.of("apotheosis:common_material", 2).withWeight(11),
            LootEntry.of("apotheosis:uncommon_material", 1).withWeight(8),
            LootEntry.of("apotheosis:rare_material", 1).withWeight(5),
            LootEntry.of("apotheosis:sigil_of_socketing", 1).withWeight(4),
            LootEntry.of("apotheosis:sigil_of_withdrawal", 1).withWeight(4),

            // Mahou Tsukai
            LootEntry.of("mahoutsukai:powdered_diamond", 1).withWeight(7),
            LootEntry.of("mahoutsukai:powdered_emerald", 1).withWeight(7),
            LootEntry.of("mahoutsukai:powdered_ender", 1).withWeight(7),
            LootEntry.of("mahoutsukai:attuned_diamond", 1).withWeight(4),

            // Dungeons and Combat
            LootEntry.of("dungeons_and_combat:silver_ingot", 2).withWeight(9),
            LootEntry.of("dungeons_and_combat:steel_ingot", 2).withWeight(8),
            LootEntry.of("dungeons_and_combat:cursed_soul", 1).withWeight(5),

            // Enigmatic Legacy
            LootEntry.of("enigmaticlegacy:recall_potion", 1).withWeight(8),
            LootEntry.of("enigmaticlegacy:mending_mixture", 1).withWeight(6),
            LootEntry.of("enigmaticlegacy:astral_dust", 1).withWeight(5),
            LootEntry.of("enigmaticlegacy:tattered_tome", 1).withWeight(5),

            // Legendary Monsters: Mắt định vị công trình Overworld cực hiếm
            LootEntry.of("legendary_monsters:eye_of_moss", 1).withWeight(2),
            LootEntry.of("legendary_monsters:eye_of_frost", 1).withWeight(2),
            LootEntry.of("legendary_monsters:eye_of_sandstorm", 1).withWeight(2),
            LootEntry.of("legendary_monsters:eye_of_ghost", 1).withWeight(2)
        ]);
    });

    // =========================================================================
    // 2. TẦNG 2 — CỔ VẬT, RELIC & TRANG SỨC CỰC HIẾM (16% mỗi rương, 1 món)
    // =========================================================================
    event.addLootTypeModifier(LootType.CHEST).pool(pool => {
        pool.randomChance(0.16);
        pool.addWeightedLoot(1, [
            // Artifacts
            LootEntry.of("artifacts:cloud_in_a_bottle").withWeight(6),
            LootEntry.of("artifacts:cross_necklace").withWeight(5),
            LootEntry.of("artifacts:crystal_heart").withWeight(5),
            LootEntry.of("artifacts:digging_claws").withWeight(6),
            LootEntry.of("artifacts:feral_claws").withWeight(5),
            LootEntry.of("artifacts:flame_pendant").withWeight(5),
            LootEntry.of("artifacts:flippers").withWeight(6),
            LootEntry.of("artifacts:lucky_scarf").withWeight(5),
            LootEntry.of("artifacts:night_vision_goggles").withWeight(6),
            LootEntry.of("artifacts:obsidian_skull").withWeight(5),
            LootEntry.of("artifacts:panic_necklace").withWeight(6),
            LootEntry.of("artifacts:running_shoes").withWeight(6),
            LootEntry.of("artifacts:shock_pendant").withWeight(5),
            LootEntry.of("artifacts:steadfast_spikes").withWeight(5),
            LootEntry.of("artifacts:thorn_pendant").withWeight(5),
            LootEntry.of("artifacts:universal_attractor").withWeight(6),
            LootEntry.of("artifacts:bunny_hoppers").withWeight(6),
            LootEntry.of("artifacts:antidote_vessel").withWeight(5),
            LootEntry.of("artifacts:charm_of_sinking").withWeight(5),

            // Relics
            LootEntry.of("relics:aqua_walker").withWeight(5),
            LootEntry.of("relics:amphibian_boot").withWeight(5),
            LootEntry.of("relics:arrow_quiver").withWeight(5),
            LootEntry.of("relics:drowned_belt").withWeight(5),
            LootEntry.of("relics:hunter_belt").withWeight(5),
            LootEntry.of("relics:ice_skates").withWeight(6),
            LootEntry.of("relics:leather_belt").withWeight(6),
            LootEntry.of("relics:magma_walker").withWeight(4),
            LootEntry.of("relics:reflection_necklace").withWeight(4),
            LootEntry.of("relics:roller_skates").withWeight(5),
            LootEntry.of("relics:spore_sack").withWeight(5),
            LootEntry.of("relics:wool_mitten").withWeight(5),
            LootEntry.of("relics:spatial_sign").withWeight(4),

            // Iron's Spells Curios
            LootEntry.of("irons_spellbooks:cooldown_ring").withWeight(5),
            LootEntry.of("irons_spellbooks:mana_ring").withWeight(5),
            LootEntry.of("irons_spellbooks:cast_time_ring").withWeight(5),
            LootEntry.of("irons_spellbooks:amethyst_resonance_charm").withWeight(5),
            LootEntry.of("irons_spellbooks:concentration_amulet").withWeight(4),

            // Terramity Curios
            LootEntry.of("terramity:agility_ring").withWeight(5),
            LootEntry.of("terramity:band_of_power").withWeight(5),
            LootEntry.of("terramity:angel_feather").withWeight(5),
            LootEntry.of("terramity:lucky_dice").withWeight(4),
            LootEntry.of("terramity:crystal_heart").withWeight(4),

            // Enigmatic Legacy Curios
            LootEntry.of("enigmaticlegacy:magnet_ring").withWeight(5),
            LootEntry.of("enigmaticlegacy:mining_charm").withWeight(5),
            LootEntry.of("enigmaticlegacy:monster_charm").withWeight(4),
            LootEntry.of("enigmaticlegacy:golem_heart").withWeight(4),
            LootEntry.of("enigmaticlegacy:angel_blessing").withWeight(3)
        ]);
    });

    // =========================================================================
    // 3. TẦNG 3A — KHO BÁU HIẾM RIÊNG TRONG NETHER (24% mỗi rương, 1 món)
    // =========================================================================
    event.addLootTypeModifier(LootType.CHEST)
        .anyDimension("minecraft:the_nether")
        .pool(pool => {
            pool.randomChance(0.24);
            pool.addWeightedLoot(1, [
                LootEntry.of("irons_spellbooks:epic_ink", 1).withWeight(9),
                LootEntry.of("irons_spellbooks:arcane_ingot", 1).withWeight(8),
                LootEntry.of("irons_spellbooks:upgrade_orb", 1).withWeight(4),
                LootEntry.of("terramity:virentium_alloy_ingot", 1).withWeight(8),
                LootEntry.of("terramity:hellspec_alloy", 1).withWeight(6),
                LootEntry.of("terramity:iridium", 1).withWeight(7),
                LootEntry.of("terramity:spiteful_soul", 1).withWeight(7),
                LootEntry.of("soulsweapons:crimson_ingot", 1).withWeight(8),
                LootEntry.of("soulsweapons:soul_ingot", 1).withWeight(7),
                LootEntry.of("soulsweapons:demon_heart", 1).withWeight(5),
                LootEntry.of("apotheosis:epic_material", 1).withWeight(8),
                LootEntry.of("apotheosis:sigil_of_rebirth", 1).withWeight(5),
                LootEntry.of("apotheosis:improved_scrap_tome", 1).withWeight(5),
                LootEntry.of("dungeons_and_combat:blazing_ingot", 1).withWeight(8),
                LootEntry.of("dungeons_and_combat:blazing_core", 1).withWeight(5),
                LootEntry.of("enigmaticlegacy:blazing_core", 1).withWeight(4),
                LootEntry.of("enigmaticlegacy:withered_tome", 1).withWeight(6),
                LootEntry.of("legendary_monsters:molten_metal_ingot", 1).withWeight(7),
                LootEntry.of("legendary_monsters:eye_of_magma", 1).withWeight(3),
                LootEntry.of("legendary_monsters:eye_of_soul", 1).withWeight(3),
                LootEntry.of("legendary_monsters:eye_of_many_ribs", 1).withWeight(3),
                LootEntry.of("relics:bastion_ring", 1).withWeight(3),
                LootEntry.of("relics:blazing_flask", 1).withWeight(3),
                LootEntry.of("artifacts:fire_gauntlet", 1).withWeight(3)
            ]);
        });

    // =========================================================================
    // 4. TẦNG 3B — KHO BÁU HIẾM RIÊNG TRONG THE AETHER (24% mỗi rương, 1 món)
    // =========================================================================
    event.addLootTypeModifier(LootType.CHEST)
        .anyDimension("aether:the_aether")
        .pool(pool => {
            pool.randomChance(0.24);
            pool.addWeightedLoot(1, [
                LootEntry.of("irons_spellbooks:epic_ink", 1).withWeight(9),
                LootEntry.of("irons_spellbooks:arcane_ingot", 1).withWeight(8),
                LootEntry.of("irons_spellbooks:upgrade_orb", 1).withWeight(5),
                LootEntry.of("terramity:cosmilite_ingot", 1).withWeight(7),
                LootEntry.of("terramity:iridium", 1).withWeight(7),
                LootEntry.of("terramity:prismatic_jewel", 1).withWeight(4),
                LootEntry.of("apotheosis:epic_material", 1).withWeight(8),
                LootEntry.of("apotheosis:sigil_of_enhancement", 1).withWeight(5),
                LootEntry.of("apotheosis:extraction_tome", 1).withWeight(5),
                LootEntry.of("mahoutsukai:attuned_emerald", 1).withWeight(7),
                LootEntry.of("mahoutsukai:fae_essence", 1).withWeight(7),
                LootEntry.of("mahoutsukai:mana_circuit", 1).withWeight(5),
                LootEntry.of("enigmaticlegacy:angel_blessing", 1).withWeight(4),
                LootEntry.of("enigmaticlegacy:earth_heart", 1).withWeight(4),
                LootEntry.of("enigmaticlegacy:eye_of_nebula", 1).withWeight(4),
                LootEntry.of("relics:elytra_booster", 1).withWeight(3),
                LootEntry.of("relics:shadow_glaive", 1).withWeight(3)
            ]);
        });

    // =========================================================================
    // 5. TẦNG 3C — KHO BÁU THẦN THOẠI TRONG THE END & MACABRE (28% mỗi rương)
    // =========================================================================
    event.addLootTypeModifier(LootType.CHEST)
        .anyDimension("minecraft:the_end", "macabre:the_pit", "macabre:limbo")
        .pool(pool => {
            pool.randomChance(0.28);
            pool.addWeightedLoot(1, [
                LootEntry.of("irons_spellbooks:legendary_ink", 1).withWeight(8),
                LootEntry.of("irons_spellbooks:upgrade_orb", 1).withWeight(6),
                LootEntry.of("irons_spellbooks:arcane_ingot", 2).withWeight(7),
                LootEntry.of("terramity:exodium_superalloy", 1).withWeight(6),
                LootEntry.of("terramity:black_matter", 1).withWeight(6),
                LootEntry.of("terramity:prismatic_jewel", 1).withWeight(5),
                LootEntry.of("terramity:cracked_microcosm", 1).withWeight(4),
                LootEntry.of("terramity:warden_soul", 1).withWeight(5),
                LootEntry.of("soulsweapons:arkenstone", 1).withWeight(5),
                LootEntry.of("soulsweapons:essence_of_eventide", 1).withWeight(5),
                LootEntry.of("soulsweapons:withered_demon_heart", 1).withWeight(5),
                LootEntry.of("apotheosis:mythic_material", 1).withWeight(8),
                LootEntry.of("apotheosis:sigil_of_enhancement", 1).withWeight(6),
                LootEntry.of("apotheosis:extraction_tome", 1).withWeight(5),
                LootEntry.of("enigmaticlegacy:etherium_ingot", 1).withWeight(5),
                LootEntry.of("enigmaticlegacy:corrupted_tome", 1).withWeight(5),
                LootEntry.of("dungeons_and_combat:imposing_soul", 1).withWeight(4),
                LootEntry.of("dungeons_and_combat:blessed_beetle", 1).withWeight(4),
                LootEntry.of("legendary_monsters:eye_of_chorus", 1).withWeight(3),
                LootEntry.of("legendary_monsters:eye_of_shulker", 1).withWeight(3),
                LootEntry.of("legendary_monsters:eye_of_annihilation", 1).withWeight(3),
                LootEntry.of("relics:chorus_inhibitor", 1).withWeight(3),
                LootEntry.of("relics:enders_hand", 1).withWeight(3),
                LootEntry.of("relics:space_dissector", 1).withWeight(3)
            ]);
        });
});
