// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Kiến trúc "Sảnh Lữ Khách" ở Spawn + 6 NPC thương nhân theo cốt truyện (Easy NPC)
// Đại Thánh Đường Lục Giới (Grand Gothic Cathedral 49x49, cao 38 block) — tự chia chunk fill an toàn, 0 lag PikaMC, không phá hủy công trình khi chưa gọi lệnh.
//
// Lệnh OP:
//   /doomsday_hub build spawn    — Xây Sảnh Lữ Khách ngay tại World Spawn (-80, 64, 160 / spawn hiện tại)
//   /doomsday_hub build here     — Xây Sảnh Lữ Khách tại vị trí đang đứng (tâm quảng trường ở chân người chơi)
//   /doomsday_hub npcs           — Triệu hồi lại đúng 6 NPC thương nhân tại vị trí Sảnh Hội đã lưu
//   /doomsday_hub remove_npcs    — Gỡ bỏ riêng 6 NPC Sảnh Lữ Khách (không đụng maid/pet/NPC khác)
//   /doomsday_hub clear          — Xóa toàn bộ công trình + 6 NPC, san phẳng bãi cỏ tại y=0 (không tạo hố sâu)
//   /doomsday_hub status         — Xem tọa độ Sảnh Hội đã lưu và số NPC đang tồn tại

var DD_HUB_TAG = "doomsday_spawn_hub_npc";
var DD_HUB_DATA_KEY = "doomsday_hub_anchor";

function ddHubFill(server, cx, by, cz, x1, y1, z1, x2, y2, z2, block) {
    var minX = x1 < x2 ? x1 : x2;
    var maxX = x1 > x2 ? x1 : x2;
    var minY = y1 < y2 ? y1 : y2;
    var maxY = y1 > y2 ? y1 : y2;
    var minZ = z1 < z2 ? z1 : z2;
    var maxZ = z1 > z2 ? z1 : z2;
    var dx = maxX - minX + 1;
    var dz = maxZ - minZ + 1;
    var dy = maxY - minY + 1;
    if (dx * dy * dz <= 28000) {
        server.runCommandSilent(
            "execute in minecraft:overworld run fill " +
            (cx + minX) + " " + (by + minY) + " " + (cz + minZ) + " " +
            (cx + maxX) + " " + (by + maxY) + " " + (cz + maxZ) + " " + block
        );
        return;
    }
    var stepY = Math.max(1, Math.floor(28000 / (dx * dz)));
    for (var y = minY; y <= maxY; y += stepY) {
        var yEnd = (y + stepY - 1 < maxY) ? (y + stepY - 1) : maxY;
        server.runCommandSilent(
            "execute in minecraft:overworld run fill " +
            (cx + minX) + " " + (by + y) + " " + (cz + minZ) + " " +
            (cx + maxX) + " " + (by + yEnd) + " " + (cz + maxZ) + " " + block
        );
    }
}

function ddHubSet(server, cx, by, cz, x, y, z, block) {
    var cmd = "execute in minecraft:overworld run setblock " +
        (cx + x) + " " + (by + y) + " " + (cz + z) + " " + block;
    server.runCommandSilent(cmd);
}

function ddHubSnbtStr(str) {
    var s = String(str || "");
    s = s.replace(/\\/g, "\\\\");
    s = s.replace(/"/g, "\\\"");
    s = s.replace(/\r/g, "");
    s = s.replace(/\n/g, " ");
    return "\"" + s + "\"";
}

function ddHubItemSnbt(id, count, extraTag) {
    var s = "{id:\"" + id + "\",Count:" + count + "b";
    if (extraTag) s += ",tag:" + extraTag;
    s += "}";
    return s;
}

function ddHubTradeSnbt(buyId, buyCount, sellId, sellCount, buyBId, buyBCount, sellTag) {
    var buyB = buyBId
        ? ddHubItemSnbt(buyBId, buyBCount || 1, null)
        : "{id:\"minecraft:air\",Count:-1b}";
    return "{" +
        "buy:" + ddHubItemSnbt(buyId, buyCount, null) + "," +
        "buyB:" + buyB + "," +
        "sell:" + ddHubItemSnbt(sellId, sellCount, sellTag || null) + "," +
        "uses:0,maxUses:99999,demand:0,specialPrice:0,priceMultiplier:0.0f,rewardExp:1b,xp:1" +
        "}";
}

function ddHubArmorSnbt(boots, legs, chest, helm) {
    var arr = [boots, legs, chest, helm];
    var parts = [];
    for (var i = 0; i < 4; i++) {
        parts.push(arr[i] ? ddHubItemSnbt(arr[i], 1, "{Damage:0}") : "{}");
    }
    return "[" + parts.join(",") + "]";
}

function ddHubHandsSnbt(mainId, offId) {
    var m = mainId ? ddHubItemSnbt(mainId, 1, null) : "{}";
    var o = offId ? ddHubItemSnbt(offId, 1, null) : "{}";
    return "[" + m + "," + o + "]";
}

var DD_HUB_NPCS = [
    {
        id: "kaelen",
        entity: "easy_npc:humanoid",
        variant: "KNIGHT_01",
        name: "Kaelen — Đại Kiếm Sĩ",
        color: "#E6C26E",
        dx: -11, dy: 2, dz: 3,
        yaw: -90,
        mainHand: "dungeons_and_combat:crimson_blood_fire_katana",
        offHand: "dungeons_and_combat:blazing_shield",
        armor: ["minecraft:iron_boots", "minecraft:chainmail_leggings", "minecraft:iron_chestplate", null],
        greeting: "Lưỡi kiếm chưa từng cùn dù tro bụi phủ khắp đất trời. Ở đây có danh kiếm cổ đại, bí kíp chiến kỹ và quân lương cho kẻ dám bước ra ngoài màn sương.",
        loreTitle: "Ký Ức Của Kaelen",
        loreText: "Từ đêm Ấn Tín Bình Minh vỡ nát, ta đã mỏi gối nên dừng lại bên mái đá này. Lưỡi kiếm vẫn sứt, nhưng đừng bao giờ quay lưng lại trước đòn chém đầu tiên.",
        trades: [
            ["minecraft:emerald", 2, "farmersdelight:honey_glazed_ham", 3],
            ["minecraft:emerald", 2, "farmersdelight:roast_chicken", 3],
            ["minecraft:emerald", 3, "minecraft:golden_apple", 2],
            ["soulsweapons:chungus_emerald", 1, "dungeons_and_combat:enchanted_fairy_dust_apple", 1],
            ["soulsweapons:chungus_emerald", 3, "minecraft:enchanted_golden_apple", 1],
            ["soulsweapons:chungus_emerald", 2, "cdmoveset:great_tachi", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 2, "fantasy_weapons:weapon_black_katana", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 3, "fantasy_weapons:weapon_dark_moon_greatsword", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 4, "terramity:yoru", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 3, "terramity:excalibur", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 3, "terramity:crescent_moonblade", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 4, "terramity:stratus_storm_ruler", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 4, "terramity:orders_end", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 5, "terramity:guiding_moonlight", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 6, "terramity:nyxium_greatsword", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 6, "lethality:forbidden_oathblade", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 9, "terramity:hero_sword", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 11, "lethality:exalted_oathblade", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 12, "terramity:unholy_lance", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 14, "terramity:axe_of_unholy_divinity", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 16, "lethality:nightfall", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 20, "lethality:defiled_greatsword", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 22, "terramity:murasama", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 24, "dungeons_and_combat:dragonsteel_fire_katana", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 24, "dungeons_and_combat:dragonsteel_ice_katana", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 24, "dungeons_and_combat:dragonsteel_lightning_katana", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 26, "terramity:sword_of_the_imprisoned", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 36, "lethality:gaels_greatsword", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald", 5, "epicfight:skillbook", 1, null, 0, "{skill:\"epicfight:parrying\"}"],
            ["soulsweapons:chungus_emerald_block", 3, "epicfight:skillbook", 1, null, 0, "{skill:\"sword_soaring:sword_soaring\"}"],
            ["soulsweapons:chungus_emerald_block", 5, "epicfight:skillbook", 1, null, 0, "{skill:\"wom:time_travel\"}"]
        ]
    },
    {
        id: "torin",
        entity: "easy_npc:humanoid_slim",
        variant: "BLACKSMITH_01",
        name: "Torin — Thợ Rèn Sảnh Cũ",
        color: "#D97A3C",
        dx: -11, dy: 2, dz: -9,
        yaw: -90,
        mainHand: "tdmweaponsreforged:molten_obsidian_hammer",
        offHand: "dungeons_and_combat:molten_dark_steel_ingot",
        armor: ["minecraft:leather_boots", "minecraft:leather_leggings", "minecraft:chainmail_chestplate", null],
        greeting: "Lò rèn vẫn cháy âm ỉ dưới mái đá cũ. Hợp kim hư không, quặng Etherium, khuôn rèn lẫn nguyên liệu Thần Hóa đều có cả — cứ mang đủ Chungus Emerald lại đây.",
        loreTitle: "Lời Dặn Lò Rèn",
        loreText: "Búa nặng hơn núi nhưng đường xa ngoài kia còn nặng hơn. Ta giữ đỏ bếp lò này không phải để trưng bày, mà để những kẻ lữ hành đi qua còn chút thép tốt mang theo.",
        trades: [
            ["soulsweapons:chungus_emerald", 1, "dungeons_and_combat:silver_ingot", 6],
            ["soulsweapons:chungus_emerald", 2, "dungeons_and_combat:steel_ingot", 4],
            ["soulsweapons:chungus_emerald", 2, "dungeons_and_combat:molten_dark_steel_ingot", 2],
            ["soulsweapons:chungus_emerald", 1, "soulsweapons:moonstone", 4],
            ["soulsweapons:chungus_emerald", 1, "soulsweapons:verglas", 3],
            ["soulsweapons:chungus_emerald", 2, "aether:enchanted_gravitite", 2],
            ["soulsweapons:chungus_emerald", 1, "terramity:daemonium", 2],
            ["soulsweapons:chungus_emerald", 2, "terramity:dimlite_ingot", 2],
            ["soulsweapons:chungus_emerald", 2, "terramity:advanced_gun_parts", 1],
            ["soulsweapons:chungus_emerald", 3, "dungeons_and_combat:blazing_ingot", 1],
            ["soulsweapons:chungus_emerald", 3, "terramity:cosmilite_ingot", 1],
            ["soulsweapons:chungus_emerald", 3, "terramity:virentium_alloy_ingot", 1],
            ["soulsweapons:chungus_emerald", 3, "terramity:iridium", 1],
            ["soulsweapons:chungus_emerald", 4, "dungeons_and_combat:blazing_core", 1],
            ["soulsweapons:chungus_emerald", 4, "dungeons_and_combat:crimson_ingot", 1],
            ["soulsweapons:chungus_emerald", 4, "soulsweapons:crimson_ingot", 1],
            ["soulsweapons:chungus_emerald", 4, "soulsweapons:soul_ingot", 1],
            ["soulsweapons:chungus_emerald", 4, "deep_aether:stratus_ingot", 1],
            ["soulsweapons:chungus_emerald", 4, "minecraft:netherite_ingot", 1],
            ["soulsweapons:chungus_emerald", 5, "minecraft:netherite_upgrade_smithing_template", 1],
            ["soulsweapons:chungus_emerald", 5, "terramity:hellspec_alloy", 1],
            ["soulsweapons:chungus_emerald", 5, "terramity:void_alloy", 1],
            ["soulsweapons:chungus_emerald", 5, "terramity:prismatic_jewel", 1],
            ["soulsweapons:chungus_emerald", 6, "terramity:black_matter", 1],
            ["soulsweapons:chungus_emerald", 5, "enigmaticlegacy:etherium_ore", 1],
            ["soulsweapons:chungus_emerald", 6, "minecraft:nether_star", 1],
            ["soulsweapons:chungus_emerald_block", 1, "majruszsdifficulty:enderium_ingot", 1],
            ["soulsweapons:chungus_emerald_block", 1, "enigmaticlegacy:etherium_ingot", 1],
            ["soulsweapons:chungus_emerald_block", 1, "enigmaticlegacy:evil_ingot", 1, "soulsweapons:chungus_emerald", 3],
            ["soulsweapons:chungus_emerald_block", 1, "terramity:nyxium", 1],
            ["soulsweapons:chungus_emerald_block", 1, "terramity:reverium", 1],
            ["soulsweapons:chungus_emerald_block", 1, "terramity:exodium_superalloy", 1, "soulsweapons:chungus_emerald", 3],
            ["soulsweapons:chungus_emerald_block", 3, "terramity:nyxium", 4, "soulsweapons:chungus_emerald", 5],
            ["soulsweapons:chungus_emerald_block", 3, "terramity:reverium", 4, "soulsweapons:chungus_emerald", 5],
            ["soulsweapons:chungus_emerald_block", 4, "terramity:exodium_superalloy", 4, "soulsweapons:chungus_emerald", 7],
            ["soulsweapons:chungus_emerald_block", 1, "terramity:cracked_microcosm", 1],
            ["soulsweapons:chungus_emerald_block", 1, "terramity:antiprism", 1],
            ["soulsweapons:chungus_emerald_block", 1, "terramity:void_upgrade_smithing_template", 1],
            ["soulsweapons:chungus_emerald_block", 1, "majruszsdifficulty:enderium_upgrade_smithing_template", 1],
            ["soulsweapons:chungus_emerald", 2, "apotheosis:gem_dust", 4],
            ["soulsweapons:chungus_emerald", 2, "apotheosis:uncommon_material", 2],
            ["soulsweapons:chungus_emerald", 4, "apotheosis:rare_material", 2],
            ["soulsweapons:chungus_emerald", 3, "apotheosis:sigil_of_withdrawal", 1],
            ["soulsweapons:chungus_emerald", 4, "apotheosis:sigil_of_rebirth", 1],
            ["soulsweapons:chungus_emerald", 5, "apotheosis:sigil_of_socketing", 1],
            ["soulsweapons:chungus_emerald", 5, "apotheosis:improved_scrap_tome", 1],
            ["soulsweapons:chungus_emerald", 6, "apotheosis:epic_material", 1],
            ["soulsweapons:chungus_emerald_block", 2, "apotheosis:sigil_of_enhancement", 1],
            ["soulsweapons:chungus_emerald_block", 2, "apotheosis:mythic_material", 1]
        ]
    },
    {
        id: "lyra",
        entity: "easy_npc:humanoid_slim",
        variant: "MAGE_01",
        name: "Lyra — Pháp Sư Ánh Tím",
        color: "#C288FF",
        dx: 0, dy: 4, dz: -16,
        yaw: 0,
        mainHand: "irons_spellbooks:pyrium_staff",
        offHand: "irons_spellbooks:legendary_ink",
        armor: ["minecraft:leather_boots", null, null, null],
        greeting: "Mạch ma lực quanh Tế Đàn này vẫn chưa tắt hẳn. Cần tinh chất, mực cổ, ngọc nâng cấp hay cổ thư thì cứ chọn.",
        loreTitle: "Chút Ánh Sáng Bên Thềm Đá",
        loreText: "Ta không rời khỏi mái sảnh này nữa, chỉ giữ lại mấy trang bùa cũ còn sót sau đêm Ấn Tín vỡ. Nghe nói tận cùng bảy cõi là Dead God — nếu có ngày đi tới đó, nhớ quay về còn nguyên vẹn.",
        trades: [
            ["soulsweapons:chungus_emerald", 1, "irons_spellbooks:arcane_essence", 4],
            ["soulsweapons:chungus_emerald", 1, "irons_spellbooks:common_ink", 2],
            ["soulsweapons:chungus_emerald", 2, "irons_spellbooks:uncommon_ink", 1],
            ["soulsweapons:chungus_emerald", 3, "irons_spellbooks:rare_ink", 1],
            ["soulsweapons:chungus_emerald", 5, "irons_spellbooks:epic_ink", 1],
            ["soulsweapons:chungus_emerald_block", 1, "irons_spellbooks:legendary_ink", 1],
            ["soulsweapons:chungus_emerald", 1, "irons_spellbooks:divine_pearl", 1],
            ["soulsweapons:chungus_emerald", 1, "irons_spellbooks:blood_vial", 1],
            ["soulsweapons:chungus_emerald", 1, "irons_spellbooks:frozen_bone", 1],
            ["soulsweapons:chungus_emerald", 2, "irons_spellbooks:blank_rune", 2],
            ["soulsweapons:chungus_emerald", 2, "irons_spellbooks:cinder_essence", 1],
            ["soulsweapons:chungus_emerald", 2, "irons_spellbooks:hogskin", 1],
            ["soulsweapons:chungus_emerald", 3, "irons_spellbooks:lightning_bottle", 1],
            ["soulsweapons:chungus_emerald", 4, "irons_spellbooks:ancient_knowledge_fragment", 1],
            ["soulsweapons:chungus_emerald", 4, "minecraft:echo_shard", 1],
            ["soulsweapons:chungus_emerald", 5, "irons_spellbooks:arcane_ingot", 1],
            ["soulsweapons:chungus_emerald", 6, "irons_spellbooks:mithril_ingot", 1],
            ["soulsweapons:chungus_emerald", 6, "irons_spellbooks:dragonskin", 1],
            ["soulsweapons:chungus_emerald_block", 1, "irons_spellbooks:pyrium_ingot", 1],
            ["soulsweapons:chungus_emerald_block", 1, "irons_spellbooks:diamond_spell_book", 1],
            ["soulsweapons:chungus_emerald_block", 2, "irons_spellbooks:netherite_spell_book", 1],
            ["soulsweapons:chungus_emerald_block", 2, "irons_spellbooks:dragonskin_spell_book", 1, "soulsweapons:chungus_emerald", 3],
            ["soulsweapons:chungus_emerald_block", 2, "irons_spellbooks:upgrade_orb", 1],
            ["soulsweapons:chungus_emerald", 4, "mahoutsukai:attuned_diamond", 1],
            ["soulsweapons:chungus_emerald", 5, "mahoutsukai:fae_essence", 1],
            ["soulsweapons:chungus_emerald_block", 1, "mahoutsukai:mana_circuit", 1],
            ["soulsweapons:chungus_emerald", 2, "enigmaticlegacy:astral_dust", 6],
            ["soulsweapons:chungus_emerald", 2, "enigmaticlegacy:recall_potion", 2],
            ["soulsweapons:chungus_emerald", 3, "enigmaticlegacy:mending_mixture", 1],
            ["soulsweapons:chungus_emerald", 3, "enigmaticlegacy:darkest_scroll", 1],
            ["soulsweapons:chungus_emerald_block", 3, "enigmaticlegacy:cosmic_heart", 1],
            ["soulsweapons:chungus_emerald_block", 4, "enigmaticlegacy:unwitnessed_amulet", 1],
            ["soulsweapons:chungus_emerald_block", 6, "enigmaticlegacy:fabulous_scroll", 1],
            ["soulsweapons:chungus_emerald_block", 1, "soulsweapons:withered_demon_heart", 1, "soulsweapons:chungus_emerald", 3],
            ["soulsweapons:chungus_emerald_block", 1, "soulsweapons:arkenstone", 1, "soulsweapons:chungus_emerald", 3],
            ["soulsweapons:chungus_emerald", 6, "kubejs:infinity_golem_summoner", 1]
        ]
    },
    {
        id: "sera",
        entity: "easy_npc:humanoid_slim",
        variant: "ALEX",
        name: "Sera — Trinh Sát Bóng Bạc",
        color: "#7CE0E8",
        dx: 11, dy: 2, dz: -9,
        yaw: 90,
        mainHand: "immersive_aircraft:telescope",
        offHand: "waystones:warp_stone",
        armor: ["minecraft:leather_boots", "minecraft:leather_leggings", "minecraft:chainmail_chestplate", null],
        greeting: "Đường ra khỏi vùng đất chết chưa bao giờ dễ đi. Mang theo balo nâng cấp, phi cơ, bia dịch chuyển hay thú cưỡi thần thoại trước khi sương mù khép lại.",
        loreTitle: "Dấu Chân Trước Sương Mù",
        loreText: "Ta chỉ ghé qua bên cột đá này lúc trời sẫm tối để đổi đồ và nghe ngóng tin tức phế tích cổ. Đừng để bị lạc giữa trời xám — mỗi cuộn Warp đều đáng giá hơn vàng.",
        trades: [
            ["minecraft:emerald", 3, "waystones:warp_scroll", 2],
            ["minecraft:emerald", 8, "waystones:waystone", 1],
            ["minecraft:emerald", 8, "waystones:warp_stone", 1],
            ["minecraft:emerald", 10, "naturescompass:naturescompass", 1],
            ["minecraft:emerald", 12, "explorerscompass:explorerscompass", 1],
            ["soulsweapons:chungus_emerald", 1, "minecraft:experience_bottle", 12],
            ["soulsweapons:chungus_emerald", 1, "travelersbackpack:standard", 1],
            ["soulsweapons:chungus_emerald", 2, "travelersbackpack:magnet_upgrade", 1],
            ["soulsweapons:chungus_emerald", 2, "travelersbackpack:feeding_upgrade", 1],
            ["soulsweapons:chungus_emerald", 3, "travelersbackpack:diamond_tier_upgrade", 1],
            ["soulsweapons:chungus_emerald", 5, "travelersbackpack:netherite_tier_upgrade", 1],
            ["soulsweapons:chungus_emerald", 3, "minecraft:shulker_shell", 2],
            ["soulsweapons:chungus_emerald_block", 2, "minecraft:elytra", 1],
            ["soulsweapons:chungus_emerald", 3, "immersive_aircraft:gyrodyne", 1],
            ["soulsweapons:chungus_emerald", 6, "immersive_aircraft:airship", 1],
            ["soulsweapons:chungus_emerald_block", 2, "immersive_aircraft:biplane", 1],
            ["soulsweapons:chungus_emerald", 1, "mythicmounts:summoning_staff", 1],
            ["soulsweapons:chungus_emerald_block", 2, "mythicmounts:direwolf_spawn_egg", 1],
            ["soulsweapons:chungus_emerald_block", 2, "mythicmounts:griffon_spawn_egg", 1],
            ["soulsweapons:chungus_emerald_block", 10, "terramity:divine_intervention", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 12, "terramity:anti_material_rifle", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 14, "terramity:hellfire_flurry", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 15, "terramity:requiem", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 18, "terramity:five_thousand_magnum", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 22, "terramity:vulcan", 1, null, 0, "{Damage:0}"]
        ]
    },
    {
        id: "ren",
        entity: "easy_npc:humanoid",
        variant: "PROFESSOR_01",
        name: "Ren — Thương Nhân Bóng Bạc",
        color: "#F5C242",
        dx: 11, dy: 2, dz: 3,
        yaw: 90,
        mainHand: "soulsweapons:chungus_emerald",
        offHand: "enigmaticdice:enigmatic_die",
        armor: ["minecraft:leather_boots", null, null, null],
        greeting: "Chà, lại còn sống mà mò về tới đây à? Mang Enigmatic Die hay Chungus Emerald lại đây — ta đổi tiền tệ, cổ vật, bùa hư không, thần dược Maid lẫn máy nghe nhạc!",
        loreTitle: "Chuyện Vặt Khách Qua Đường",
        loreText: "Kẻ sống sót qua ngày giữa Lục Giới đổ nát này vốn chẳng có mấy. Không giữ chút tiếng cười và vài bản nhạc bên bức tường đá xám này thì ai chịu nổi cảnh đơn độc mãi chứ?",
        trades: [
            ["enigmaticdice:enigmatic_die", 10, "soulsweapons:chungus_emerald", 1],
            ["soulsweapons:chungus_emerald", 9, "soulsweapons:chungus_emerald_block", 1],
            ["soulsweapons:chungus_emerald_block", 1, "soulsweapons:chungus_emerald", 9],
            ["soulsweapons:chungus_emerald", 1, "terramity:red_gnome_hat_helmet", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald", 2, "terramity:ruby", 2],
            ["soulsweapons:chungus_emerald", 2, "terramity:sapphire", 2],
            ["soulsweapons:chungus_emerald", 2, "terramity:topaz", 2],
            ["soulsweapons:chungus_emerald", 2, "terramity:onyx", 2],
            ["soulsweapons:chungus_emerald", 3, "terramity:ring_of_luck", 1],
            ["soulsweapons:chungus_emerald", 6, "terramity:agility_ring", 1],
            ["soulsweapons:chungus_emerald_block", 1, "terramity:band_of_power", 1, "soulsweapons:chungus_emerald", 3],
            ["soulsweapons:chungus_emerald", 4, "minecraft:totem_of_undying", 1],
            ["soulsweapons:chungus_emerald", 6, "voidtotem:totem_of_void_undying", 1],
            ["soulsweapons:chungus_emerald", 5, "touhou_little_maid:smart_slab_empty", 1],
            ["soulsweapons:chungus_emerald", 3, "touhou_little_maid:ultramarine_orb_elixir", 1],
            ["soulsweapons:chungus_emerald_block", 2, "artifacts:vampiric_glove", 1],
            ["soulsweapons:chungus_emerald_block", 2, "artifacts:everlasting_beef", 1],
            ["soulsweapons:chungus_emerald_block", 2, "relics:horse_flute", 1],
            ["soulsweapons:chungus_emerald", 5, "skilltree:amnesia_scroll", 1],
            ["soulsweapons:chungus_emerald_block", 1, "skilltree:wisdom_scroll", 1],
            ["soulsweapons:chungus_emerald_block", 100, "enigmaticdice:soul_eater", 1],
            ["minecraft:emerald", 5, "etched:blank_music_disc", 1],
            ["minecraft:emerald", 10, "etched:boombox", 1]
        ]
    },
    {
        id: "bram",
        entity: "easy_npc:humanoid",
        variant: "FARMER_01",
        name: "Bram — Đầu Bếp Lữ Quán",
        color: "#F2A65A",
        dx: -11, dy: 2, dz: 9,
        yaw: -90,
        mainHand: "farmersdelight:skillet",
        offHand: "farmersdelight:apple_cider",
        armor: ["minecraft:leather_boots", "minecraft:leather_leggings", "minecraft:leather_chestplate", null],
        greeting: "Bếp lửa ở góc sảnh chưa từng tắt dù sương lạnh phủ kín ngoài kia. Ghé lại làm chút thịt nướng, súp nóng và nước sạch mang theo đường dài nào, kẻ lữ hành.",
        loreTitle: "Bếp Lửa Của Bram",
        loreText: "Kiếm sắc tới mấy mà bụng đói cồn cào thì cũng khó trụ qua nửa canh giờ. Chảo gang của lão vẫn ngày đêm giữ nóng súp gà, thịt quay mật ong và rượu táo cho người bước qua ngưỡng cửa này.",
        trades: [
            ["minecraft:emerald", 1, "minecraft:bread", 5],
            ["minecraft:emerald", 1, "minecraft:cooked_beef", 4],
            ["minecraft:emerald", 1, "minecraft:cooked_porkchop", 4],
            ["minecraft:emerald", 1, "minecraft:golden_carrot", 4],
            ["minecraft:emerald", 1, "farmersdelight:hamburger", 3],
            ["minecraft:emerald", 1, "farmersdelight:chicken_sandwich", 3],
            ["minecraft:emerald", 1, "farmersdelight:bacon_sandwich", 3],
            ["minecraft:emerald", 1, "farmersdelight:dumplings", 4],
            ["minecraft:emerald", 1, "farmersdelight:barbecue_stick", 4],
            ["minecraft:emerald", 1, "farmersdelight:sweet_berry_cheesecake_slice", 4],
            ["minecraft:emerald", 1, "farmersdelight:apple_cider", 3],
            ["minecraft:emerald", 1, "farmersdelight:melon_juice", 3],
            ["minecraft:emerald", 1, "farmersdelight:hot_cocoa", 3],
            ["minecraft:emerald", 1, "farmersdelight:milk_bottle", 3],
            ["minecraft:emerald", 1, "farmersdelight:beef_stew", 2],
            ["minecraft:emerald", 1, "farmersdelight:chicken_soup", 2],
            ["minecraft:emerald", 1, "farmersdelight:noodle_soup", 2],
            ["minecraft:emerald", 1, "farmersdelight:pasta_with_meatballs", 2],
            ["minecraft:emerald", 1, "farmersdelight:grilled_salmon", 2],
            ["minecraft:emerald", 1, "farmersdelight:fried_rice", 3],
            ["minecraft:emerald", 2, "farmersdelight:roast_chicken", 3],
            ["minecraft:emerald", 2, "farmersdelight:honey_glazed_ham", 3],
            ["minecraft:emerald", 2, "farmersdelight:shepherds_pie", 3],
            ["minecraft:emerald", 2, "farmersdelight:stuffed_pumpkin", 3],
            ["minecraft:emerald", 4, "farmersdelight:roast_chicken_block", 1],
            ["minecraft:emerald", 4, "farmersdelight:honey_glazed_ham_block", 1],
            ["minecraft:emerald", 3, "minecraft:golden_apple", 2],
            ["soulsweapons:chungus_emerald", 1, "dungeons_and_combat:enchanted_fairy_dust_apple", 1],
            ["soulsweapons:chungus_emerald", 3, "minecraft:enchanted_golden_apple", 1]
        ]
    }
];

function ddHubBuildNpcNbt(cfg) {
    var recipes = [];
    for (var i = 0; i < cfg.trades.length; i++) {
        var tr = cfg.trades[i];
        recipes.push(ddHubTradeSnbt(tr[0], tr[1], tr[2], tr[3], tr[4] || null, tr[5] || 0, tr[6] || null));
    }
    var customNameJson = JSON.stringify({ text: cfg.name, color: cfg.color, bold: true });
    var dialogSet = "[" +
        "{" +
            "Label:\"default\"," +
            "Name:" + ddHubSnbtStr(cfg.name) + "," +
            "Priority:10," +
            "Texts:[{Text:" + ddHubSnbtStr(cfg.greeting) + "}]," +
            "Buttons:[" +
                "{Label:\"btn_trade\",Name:\"Mở quầy hàng\",Actions:[{Type:\"OPEN_TRADING_SCREEN\",ExecAsUser:1b,PermLevel:0}]}," +
                "{Label:\"btn_lore\",Name:\"Chuyện xưa\",Actions:[{Type:\"OPEN_NAMED_DIALOG\",Cmd:\"lore\"}]}" +
            "]" +
        "}," +
        "{" +
            "Label:\"lore\"," +
            "Name:" + ddHubSnbtStr(cfg.loreTitle) + "," +
            "Priority:0," +
            "Texts:[{Text:" + ddHubSnbtStr(cfg.loreText) + "}]," +
            "Buttons:[" +
                "{Label:\"btn_trade2\",Name:\"Mở quầy hàng\",Actions:[{Type:\"OPEN_TRADING_SCREEN\",ExecAsUser:1b,PermLevel:0}]}," +
                "{Label:\"btn_back\",Name:\"Quay lại\",Actions:[{Type:\"OPEN_DEFAULT_DIALOG\"}]}" +
            "]" +
        "}" +
    "]";

    return "{" +
        "CustomName:'" + customNameJson.replace(/'/g, "") + "'," +
        "CustomNameVisible:1b," +
        "Invulnerable:1b," +
        "PersistenceRequired:1b," +
        "Silent:1b," +
        "EasyNPCVersion:3," +
        "Tags:[\"" + DD_HUB_TAG + "\",\"doomsday_hub_" + cfg.id + "\"]," +
        "Rotation:[" + cfg.yaw + ".0f,0.0f]," +
        "Attributes:[" +
            "{Name:\"minecraft:generic.movement_speed\",Base:0.0d}," +
            "{Name:\"minecraft:generic.knockback_resistance\",Base:1.0d}," +
            "{Name:\"minecraft:generic.follow_range\",Base:12.0d}" +
        "]," +
        "EntityAttribute:{" +
            "IsInvulnerable:1b," +
            "CanBreatheUnderwater:1b," +
            "CanFloat:0b" +
        "}," +
        "VariantType:\"" + cfg.variant + "\"," +
        "ArmorItems:" + ddHubArmorSnbt(cfg.armor[0], cfg.armor[1], cfg.armor[2], cfg.armor[3]) + "," +
        "HandItems:" + ddHubHandsSnbt(cfg.mainHand, cfg.offHand) + "," +
        "ObjectiveData:{ObjectiveDataSet:[{Type:\"LOOK_AT_PLAYER\"},{Type:\"LOOK_AT_RESET\"}]}," +
        "ActionData:{ActionEventSet:{ON_INTERACTION:[{Type:\"OPEN_DEFAULT_DIALOG\"}]}}," +
        "DialogData:{Type:\"YES_NO\",DialogDataSet:" + dialogSet + "}," +
        "TradingData:{TradingDataSet:{Type:\"ADVANCED\",MaxUses:0,ResetsEveryMin:5,LastReset:0L}}," +
        "Offers:{Inventory:{},Recipes:{Recipes:[" + recipes.join(",") + "]}}" +
    "}";
}

function ddHubRemoveNpcs(server) {
    server.runCommandSilent("execute in minecraft:overworld run kill @e[tag=" + DD_HUB_TAG + "]");
}

function ddHubSpawnNpcs(server, cx, by, cz) {
    ddHubRemoveNpcs(server);
    for (var i = 0; i < DD_HUB_NPCS.length; i++) {
        var npc = DD_HUB_NPCS[i];
        var nx = (cx + npc.dx + 0.5).toFixed(2);
        var ny = (by + npc.dy).toFixed(2);
        var nz = (cz + npc.dz + 0.5).toFixed(2);
        var nbt = ddHubBuildNpcNbt(npc);
        server.runCommandSilent("execute in minecraft:overworld run summon " + npc.entity + " " + nx + " " + ny + " " + nz + " " + nbt);
    }
}

function ddHubDrawRoseWindow(server, cx, by, cz, zPos, centerY, radius, outerDir) {
    // Vòng hoa hồng kính màu tím - hồng - cam - vàng kiểu Thánh Đường Gothic (có viền đá nổi bên ngoài, không lộ khối đèn)
    for (var dy = -radius; dy <= radius; dy++) {
        for (var dx = -radius; dx <= radius; dx++) {
            var d2 = dx * dx + dy * dy;
            if (d2 > radius * radius + 1) continue;
            var block = null;
            if (d2 >= (radius - 1) * (radius - 1) + 2) {
                block = "minecraft:polished_deepslate";
                if (outerDir) {
                    // Khung tròn đá khắc nổi mặt ngoài tạo chiều sâu cho cửa sổ hoa hồng
                    ddHubSet(server, cx, by, cz, dx, centerY + dy, zPos + outerDir, "minecraft:deepslate_brick_wall");
                }
            } else if (d2 <= 1) {
                block = "minecraft:yellow_stained_glass";
            } else if (d2 <= 4) {
                block = ((dx + dy) % 2 === 0) ? "minecraft:orange_stained_glass" : "minecraft:yellow_stained_glass";
            } else if (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy)) {
                block = "minecraft:magenta_stained_glass";
            } else {
                block = "minecraft:purple_stained_glass";
            }
            if (block) {
                ddHubSet(server, cx, by, cz, dx, centerY + dy, zPos, block);
            }
        }
    }
}

function ddHubBuildBellTower(server, cx, by, cz, tx, tz) {
    // Tháp chuông Gothic 7x7 tâm (tx, tz), cao tới y=38
    var x1 = tx - 3, x2 = tx + 3, z1 = tz - 3, z2 = tz + 3;
    // Thân tháp rỗng từ y=1..20 (nền móng & thân đá)
    ddHubFill(server, cx, by, cz, x1, 1, z1, x2, 20, z2, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, x1 + 1, 2, z1 + 1, x2 - 1, 20, z2 - 1, "minecraft:air");
    // 4 trụ góc tháp nổi khối bằng đá đen bóng & gạch đá cổ
    var tCorners = [[x1, z1], [x2, z1], [x1, z2], [x2, z2]];
    for (var i = 0; i < tCorners.length; i++) {
        ddHubFill(server, cx, by, cz, tCorners[i][0], 1, tCorners[i][1], tCorners[i][0], 27, tCorners[i][1], "minecraft:polished_deepslate");
        ddHubSet(server, cx, by, cz, tCorners[i][0], 10, tCorners[i][1], "minecraft:chiseled_deepslate");
        ddHubSet(server, cx, by, cz, tCorners[i][0], 19, tCorners[i][1], "minecraft:gilded_blackstone");
        ddHubSet(server, cx, by, cz, tCorners[i][0], 28, tCorners[i][1], "minecraft:deepslate_brick_wall");
        ddHubSet(server, cx, by, cz, tCorners[i][0], 29, tCorners[i][1], "minecraft:oxidized_cut_copper_slab[type=bottom]");
    }
    // Gờ đá chia tầng ngoại thất (y=10, y=19, y=26)
    ddHubFill(server, cx, by, cz, x1, 10, z2 + 1, x2, 10, z2 + 1, "minecraft:deepslate_brick_slab[type=top]");
    ddHubFill(server, cx, by, cz, x1, 19, z2 + 1, x2, 19, z2 + 1, "minecraft:stone_brick_slab[type=top]");
    ddHubFill(server, cx, by, cz, x1 - 1, 26, z1 - 1, x2 + 1, 26, z2 + 1, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, x1, 26, z1, x2, 26, z2, "minecraft:air");

    // Cửa sổ lancet cao mặt Nam & mặt ngoài (y=4..8 và y=12..17)
    ddHubFill(server, cx, by, cz, tx, 4, z2, tx, 8, z2, "minecraft:purple_stained_glass");
    ddHubSet(server, cx, by, cz, tx, 6, z2, "minecraft:orange_stained_glass");
    ddHubFill(server, cx, by, cz, tx, 12, z2, tx, 17, z2, "minecraft:purple_stained_glass");
    ddHubSet(server, cx, by, cz, tx, 15, z2, "minecraft:yellow_stained_glass");
    var outerX = (tx < 0) ? x1 : x2;
    ddHubFill(server, cx, by, cz, outerX, 4, tz, outerX, 8, tz, "minecraft:purple_stained_glass");
    ddHubFill(server, cx, by, cz, outerX, 12, tz, outerX, 17, tz, "minecraft:orange_stained_glass");

    // Tầng Gác Chuông hở 4 hướng (y=20..26) + Chuông thật & Đèn linh hồn
    ddHubFill(server, cx, by, cz, x1 + 1, 20, z1 + 1, x2 - 1, 20, z2 - 1, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, x1, 21, z1, x2, 25, z2, "minecraft:air");
    // 4 trụ góc giữ nguyên, mở vòm chuông 4 mặt
    for (var j = 0; j < tCorners.length; j++) {
        ddHubFill(server, cx, by, cz, tCorners[j][0], 21, tCorners[j][1], tCorners[j][0], 26, tCorners[j][1], "minecraft:polished_deepslate");
    }
    // Thanh vòm & chấn song belfry
    ddHubFill(server, cx, by, cz, x1 + 1, 25, z1, x2 - 1, 25, z1, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, x1 + 1, 25, z2, x2 - 1, 25, z2, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, x1, 25, z1 + 1, x1, 25, z2 - 1, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, x2, 25, z1 + 1, x2, 25, z2 - 1, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, x1 + 1, 21, z1, x2 - 1, 21, z1, "minecraft:deepslate_brick_wall");
    ddHubFill(server, cx, by, cz, x1 + 1, 21, z2, x2 - 1, 21, z2, "minecraft:deepslate_brick_wall");
    ddHubFill(server, cx, by, cz, x1, 21, z1 + 1, x1, 21, z2 - 1, "minecraft:deepslate_brick_wall");
    ddHubFill(server, cx, by, cz, x2, 21, z1 + 1, x2, 21, z2 - 1, "minecraft:deepslate_brick_wall");
    // Chuông treo chính giữa gác chuông
    ddHubFill(server, cx, by, cz, x1 + 1, 25, tz, x2 - 1, 25, tz, "minecraft:dark_oak_log[axis=x]");
    ddHubSet(server, cx, by, cz, tx, 24, tz, "minecraft:bell[attachment=ceiling,facing=south]");
    ddHubSet(server, cx, by, cz, tx, 22, tz, "minecraft:soul_lantern[hanging=false]");

    // Vành thành có lỗ châu mai (y=27)
    ddHubFill(server, cx, by, cz, x1 + 1, 27, z1, x2 - 1, 27, z1, "minecraft:deepslate_brick_wall");
    ddHubFill(server, cx, by, cz, x1 + 1, 27, z2, x2 - 1, 27, z2, "minecraft:deepslate_brick_wall");
    ddHubFill(server, cx, by, cz, x1, 27, z1 + 1, x1, 27, z2 - 1, "minecraft:deepslate_brick_wall");
    ddHubFill(server, cx, by, cz, x2, 27, z1 + 1, x2, 27, z2 - 1, "minecraft:deepslate_brick_wall");
    ddHubSet(server, cx, by, cz, tx, 27, z1, "minecraft:oxidized_cut_copper");
    ddHubSet(server, cx, by, cz, tx, 27, z2, "minecraft:oxidized_cut_copper");
    ddHubSet(server, cx, by, cz, x1, 27, tz, "minecraft:oxidized_cut_copper");
    ddHubSet(server, cx, by, cz, x2, 27, tz, "minecraft:oxidized_cut_copper");

    // Chóp nhọn Gothic vươn tới y=38
    ddHubFill(server, cx, by, cz, tx - 2, 27, tz - 2, tx + 2, 28, tz + 2, "minecraft:deepslate_tiles");
    ddHubFill(server, cx, by, cz, tx - 1, 29, tz - 1, tx + 1, 31, tz + 1, "minecraft:deepslate_tiles");
    ddHubSet(server, cx, by, cz, tx - 2, 29, tz, "minecraft:deepslate_tile_stairs[facing=east]");
    ddHubSet(server, cx, by, cz, tx + 2, 29, tz, "minecraft:deepslate_tile_stairs[facing=west]");
    ddHubSet(server, cx, by, cz, tx, 29, tz - 2, "minecraft:deepslate_tile_stairs[facing=south]");
    ddHubSet(server, cx, by, cz, tx, 29, tz + 2, "minecraft:deepslate_tile_stairs[facing=north]");
    ddHubSet(server, cx, by, cz, tx - 1, 32, tz, "minecraft:deepslate_tile_wall");
    ddHubSet(server, cx, by, cz, tx + 1, 32, tz, "minecraft:deepslate_tile_wall");
    ddHubSet(server, cx, by, cz, tx, 32, tz - 1, "minecraft:deepslate_tile_wall");
    ddHubSet(server, cx, by, cz, tx, 32, tz + 1, "minecraft:deepslate_tile_wall");
    ddHubFill(server, cx, by, cz, tx, 32, tz, tx, 34, tz, "minecraft:deepslate_tiles");
    ddHubFill(server, cx, by, cz, tx, 35, tz, tx, 36, tz, "minecraft:deepslate_tile_wall");
    ddHubSet(server, cx, by, cz, tx, 37, tz, "minecraft:oxidized_cut_copper");
    ddHubSet(server, cx, by, cz, tx, 38, tz, "minecraft:lightning_rod[facing=up]");

    // Mở thông tầng trệt & tầng lửng phía Bắc/trong tháp cho lối cầu thang
    var innerX = (tx < 0) ? x2 : x1;
    ddHubFill(server, cx, by, cz, x1 + 1, 2, z1, x2 - 1, 8, z1, "minecraft:air");
    ddHubFill(server, cx, by, cz, innerX, 2, z1 + 1, innerX, 8, z2 - 1, "minecraft:air");
    ddHubFill(server, cx, by, cz, x1 + 1, 9, z1 + 1, x2 - 1, 9, z2 - 1, "minecraft:dark_oak_planks");
    ddHubFill(server, cx, by, cz, x1 + 1, 10, z1, x2 - 1, 13, z1, "minecraft:air");
    ddHubFill(server, cx, by, cz, innerX, 10, z1 + 1, innerX, 13, z2 - 1, "minecraft:air");
    ddHubSet(server, cx, by, cz, tx, 13, tz, "minecraft:lantern[hanging=true]");
}

function ddHubBuildStructure(server, cx, by, cz) {
    // =========================================================================
    // ĐẠI THÁNH ĐƯỜNG LỤC GIỚI (Grand Gothic Guild Cathedral — 49x49, cao 38)
    // =========================================================================

    // 1. Dọn sạch không gian xây dựng (-24..24, y=1..39, -24..24) & nền móng vững (-12..-1)
    ddHubFill(server, cx, by, cz, -24, 1, -24, 24, 39, 24, "minecraft:air");
    ddHubFill(server, cx, by, cz, -24, -12, -24, 24, -1, 24, "minecraft:deepslate_bricks");

    // 2. Quảng trường đá ngoại thất ở y=0 (-24..24) với hoa văn lát đá
    ddHubFill(server, cx, by, cz, -24, 0, -24, 24, 0, 24, "minecraft:stone_bricks");
    ddHubFill(server, cx, by, cz, -24, 0, -24, 24, 0, -23, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -24, 0, 23, 24, 0, 24, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -24, 0, -24, -23, 0, 24, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, 23, 0, -24, 24, 0, 24, "minecraft:polished_deepslate");
    // Đại lộ lát đá dẫn vào Cổng Nam
    ddHubFill(server, cx, by, cz, -5, 0, 19, 5, 0, 24, "minecraft:polished_andesite");
    ddHubFill(server, cx, by, cz, -2, 0, 19, 2, 0, 24, "minecraft:deepslate_tiles");
    // 4 cột đèn quảng trường
    var plLamps = [[-20, 21], [20, 21], [-20, -21], [20, -21]];
    for (var pl = 0; pl < plLamps.length; pl++) {
        ddHubSet(server, cx, by, cz, plLamps[pl][0], 1, plLamps[pl][1], "minecraft:polished_deepslate");
        ddHubFill(server, cx, by, cz, plLamps[pl][0], 2, plLamps[pl][1], plLamps[pl][0], 3, plLamps[pl][1], "minecraft:deepslate_brick_wall");
        ddHubSet(server, cx, by, cz, plLamps[pl][0], 4, plLamps[pl][1], "minecraft:lantern");
    }

    // 3. Nền Đại Thánh Đường nâng cao 1 bậc tại y=1 (-15..15, -20..18)
    ddHubFill(server, cx, by, cz, -15, 1, -20, 15, 1, 18, "minecraft:deepslate_tiles");
    // Khảm đá polished_andesite + viền polished_deepslate cho đại sảnh
    ddHubFill(server, cx, by, cz, -8, 1, -18, 8, 1, 16, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -6, 1, -12, 6, 1, 15, "minecraft:stone_bricks");
    ddHubFill(server, cx, by, cz, -4, 1, -11, 4, 1, 17, "minecraft:polished_andesite");
    // Lối thảm đỏ viền vàng rực rỡ dọc trục chính Nam -> Bắc
    ddHubFill(server, cx, by, cz, -2, 1, -11, 2, 1, 17, "minecraft:gilded_blackstone");
    ddHubFill(server, cx, by, cz, -1, 1, -11, 1, 1, 17, "minecraft:deepslate_tiles");
    ddHubFill(server, cx, by, cz, -1, 2, 5, 1, 2, 16, "minecraft:red_carpet");
    ddHubFill(server, cx, by, cz, -1, 2, -10, 1, 2, -6, "minecraft:red_carpet");

    // Bậc tam cấp lớn lối vào phía Nam (z=19..20)
    ddHubFill(server, cx, by, cz, -5, 1, 19, 5, 1, 19, "minecraft:deepslate_brick_stairs[facing=north]");
    ddHubFill(server, cx, by, cz, -6, 1, 19, -6, 1, 21, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, 6, 1, 19, 6, 1, 21, "minecraft:polished_deepslate");
    // Hai đài lửa lớn canh cổng chính
    ddHubSet(server, cx, by, cz, -6, 2, 21, "minecraft:gilded_blackstone");
    ddHubSet(server, cx, by, cz, -6, 3, 21, "minecraft:campfire");
    ddHubSet(server, cx, by, cz, 6, 2, 21, "minecraft:gilded_blackstone");
    ddHubSet(server, cx, by, cz, 6, 3, 21, "minecraft:campfire");
    ddHubSet(server, cx, by, cz, -6, 2, 20, "minecraft:deepslate_brick_wall");
    ddHubSet(server, cx, by, cz, 6, 2, 20, "minecraft:deepslate_brick_wall");

    // 4. Tường ngoài hai cánh Đông/Tây (x=±15, y=1..14) & Tường Bắc/Nam kín hoàn toàn (z=-20, z=18)
    ddHubFill(server, cx, by, cz, -15, 2, -20, -15, 14, 18, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, 15, 2, -20, 15, 14, 18, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, -15, 2, -20, 15, 14, -20, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, -9, 15, -20, 9, 22, -20, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, -10, 2, 18, 10, 22, 18, "minecraft:deepslate_bricks");
    // Dải đá chân tường & cổ tường
    ddHubFill(server, cx, by, cz, -15, 2, -20, -15, 2, 18, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, 15, 2, -20, 15, 2, 18, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -15, 2, -20, 15, 2, -20, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -15, 14, -20, -15, 14, 18, "minecraft:stone_bricks");
    ddHubFill(server, cx, by, cz, 15, 14, -20, 15, 14, 18, "minecraft:stone_bricks");
    ddHubFill(server, cx, by, cz, -15, 14, -20, 15, 14, -20, "minecraft:stone_bricks");
    ddHubFill(server, cx, by, cz, -9, 22, -20, 9, 22, -20, "minecraft:stone_bricks");
    // Trụ ốp kiến trúc + cửa sổ lancet mặt sau phía Bắc (z=-21) cho mặt lưng uy nghi không bị phẳng
    var northPils = [-15, -9, 9, 15];
    for (var np = 0; np < northPils.length; np++) {
        var npx = northPils[np];
        var npTop = (Math.abs(npx) === 15) ? 14 : 22;
        ddHubFill(server, cx, by, cz, npx, 1, -21, npx, npTop, -21, "minecraft:polished_deepslate");
        ddHubSet(server, cx, by, cz, npx, 8, -21, "minecraft:stone_bricks");
        ddHubSet(server, cx, by, cz, npx, npTop + 1, -21, "minecraft:deepslate_brick_wall");
        ddHubSet(server, cx, by, cz, npx, npTop + 2, -21, "minecraft:oxidized_cut_copper_slab[type=bottom]");
        ddHubSet(server, cx, by, cz, npx, 1, -22, "minecraft:deepslate_brick_stairs[facing=south]");
    }
    // 2 cửa sổ lancet mặt sau hai bên thư viện Lyra (x=±12, y=5..11, z=-20)
    for (var nws = -1; nws <= 1; nws += 2) {
        var nwx = nws * 12;
        ddHubFill(server, cx, by, cz, nwx, 5, -20, nwx, 11, -20, "minecraft:purple_stained_glass");
        ddHubFill(server, cx, by, cz, nwx, 7, -20, nwx, 9, -20, "minecraft:orange_stained_glass");
        ddHubSet(server, cx, by, cz, nwx - 1, 11, -21, "minecraft:deepslate_brick_stairs[facing=east,half=top]");
        ddHubSet(server, cx, by, cz, nwx + 1, 11, -21, "minecraft:deepslate_brick_stairs[facing=west,half=top]");
    }

    // 5. Trụ ốp, Cửa sổ Lancet kính màu & Vòm Chống Bay (Flying Buttresses) dọc 6 nhịp
    var bayZs = [-18, -12, -6, 0, 6, 12];
    var winCenters = [-15, -9, -3, 3, 9];
    for (var b = 0; b < bayZs.length; b++) {
        var bz = bayZs[b];
        for (var side = -1; side <= 1; side += 2) {
            var pilX = side * 16;
            var butX = side * 17;
            var inFacing = (side < 0) ? "east" : "west";
            var outFacing = (side < 0) ? "west" : "east";

            // Trụ ốp tường ngoài & trụ chống bay
            ddHubFill(server, cx, by, cz, pilX, 1, bz, pilX, 14, bz, "minecraft:polished_deepslate");
            ddHubFill(server, cx, by, cz, butX, 1, bz, butX, 14, bz, "minecraft:deepslate_bricks");
            ddHubSet(server, cx, by, cz, butX, 1, bz, "minecraft:polished_deepslate");
            ddHubSet(server, cx, by, cz, butX, 8, bz, "minecraft:stone_bricks");
            ddHubSet(server, cx, by, cz, butX, 15, bz, "minecraft:polished_deepslate");
            ddHubSet(server, cx, by, cz, butX, 16, bz, "minecraft:deepslate_brick_wall");
            ddHubSet(server, cx, by, cz, butX, 17, bz, "minecraft:oxidized_cut_copper_slab[type=bottom]");
            ddHubSet(server, cx, by, cz, butX + side, 1, bz, "minecraft:deepslate_brick_stairs[facing=" + inFacing + "]");

            // Vòm Chống Bay vươn từ trụ ngoài (±16, y=15) lên tường Clerestory (±9, y=19)
            ddHubSet(server, cx, by, cz, side * 15, 15, bz, "minecraft:deepslate_brick_stairs[facing=" + inFacing + "]");
            ddHubSet(server, cx, by, cz, side * 14, 16, bz, "minecraft:deepslate_brick_stairs[facing=" + inFacing + "]");
            ddHubSet(server, cx, by, cz, side * 13, 16, bz, "minecraft:stone_bricks");
            ddHubSet(server, cx, by, cz, side * 12, 17, bz, "minecraft:deepslate_brick_stairs[facing=" + inFacing + "]");
            ddHubSet(server, cx, by, cz, side * 11, 17, bz, "minecraft:stone_bricks");
            ddHubSet(server, cx, by, cz, side * 10, 18, bz, "minecraft:deepslate_brick_stairs[facing=" + inFacing + "]");
            ddHubSet(server, cx, by, cz, side * 10, 17, bz, "minecraft:deepslate_brick_stairs[facing=" + outFacing + ",half=top]");
        }
    }

    // Cửa sổ Lancet kính màu tầng dưới (y=4..7) và tầng lửng (y=10..12) hai bên Đông/Tây
    for (var w = 0; w < winCenters.length; w++) {
        var wz = winCenters[w];
        for (var ws = -1; ws <= 1; ws += 2) {
            var wx = ws * 15;
            if (!(ws === -1 && wz === -9)) {
                ddHubFill(server, cx, by, cz, wx, 4, wz - 1, wx, 7, wz + 1, "minecraft:purple_stained_glass");
                ddHubFill(server, cx, by, cz, wx, 5, wz, wx, 6, wz, "minecraft:orange_stained_glass");
                ddHubSet(server, cx, by, cz, wx, 7, wz - 1, "minecraft:deepslate_brick_stairs[facing=south,half=top]");
                ddHubSet(server, cx, by, cz, wx, 7, wz + 1, "minecraft:deepslate_brick_stairs[facing=north,half=top]");
            }
            ddHubFill(server, cx, by, cz, wx, 10, wz - 1, wx, 12, wz + 1, "minecraft:purple_stained_glass");
            ddHubSet(server, cx, by, cz, wx, 11, wz, "minecraft:yellow_stained_glass");
            ddHubSet(server, cx, by, cz, wx, 12, wz - 1, "minecraft:deepslate_brick_stairs[facing=south,half=top]");
            ddHubSet(server, cx, by, cz, wx, 12, wz + 1, "minecraft:deepslate_brick_stairs[facing=north,half=top]");
        }
    }

    // 6. Tường Clerestory tầng cao (x=±9, y=16..22), Mái hai cánh thấp (y=14..16) & Cửa sổ Clerestory
    for (var cs = -1; cs <= 1; cs += 2) {
        var cxWall = cs * 9;
        var stairFace = (cs < 0) ? "east" : "west";
        ddHubFill(server, cx, by, cz, cs * 16, 14, -21, cs * 16, 14, 19, "minecraft:oxidized_cut_copper_stairs[facing=" + stairFace + "]");
        ddHubFill(server, cx, by, cz, cs * 15, 15, -20, cs * 14, 15, 18, "minecraft:deepslate_tile_slab[type=bottom]");
        ddHubFill(server, cx, by, cz, cs * 13, 15, -20, cs * 12, 15, 18, "minecraft:deepslate_tile_slab[type=top]");
        ddHubFill(server, cx, by, cz, cs * 11, 16, -20, cs * 10, 16, 18, "minecraft:deepslate_tile_slab[type=bottom]");
        ddHubFill(server, cx, by, cz, cxWall, 16, -20, cxWall, 22, 18, "minecraft:deepslate_bricks");
        ddHubFill(server, cx, by, cz, cxWall, 22, -20, cxWall, 22, 18, "minecraft:stone_bricks");
        for (var cw = 0; cw < winCenters.length; cw++) {
            var cwz = winCenters[cw];
            ddHubFill(server, cx, by, cz, cxWall, 17, cwz - 1, cxWall, 21, cwz + 1, "minecraft:orange_stained_glass");
            ddHubFill(server, cx, by, cz, cxWall, 18, cwz, cxWall, 20, cwz, "minecraft:yellow_stained_glass");
            ddHubSet(server, cx, by, cz, cxWall, 17, cwz - 1, "minecraft:purple_stained_glass");
            ddHubSet(server, cx, by, cz, cxWall, 17, cwz + 1, "minecraft:purple_stained_glass");
            ddHubSet(server, cx, by, cz, cxWall, 21, cwz - 1, "minecraft:deepslate_brick_stairs[facing=south,half=top]");
            ddHubSet(server, cx, by, cz, cxWall, 21, cwz + 1, "minecraft:deepslate_brick_stairs[facing=north,half=top]");
        }
    }

    // 7. Mái dốc Gothic trung tâm (x=-10..10, y=22..32) + Sống mái Đồng Oxy Hóa + Tường hồi Bắc/Nam
    for (var rStep = 0; rStep <= 10; rStep++) {
        var ry = 22 + rStep;
        var rx = 10 - rStep;
        if (rx > 0) {
            ddHubFill(server, cx, by, cz, -rx + 1, ry, -20, rx - 1, ry, -20, "minecraft:deepslate_bricks");
            ddHubFill(server, cx, by, cz, -rx + 1, ry, 18, rx - 1, ry, 18, "minecraft:deepslate_bricks");
            ddHubFill(server, cx, by, cz, -rx, ry, -20, -rx, ry, 18, "minecraft:deepslate_tile_stairs[facing=east]");
            ddHubFill(server, cx, by, cz, rx, ry, -20, rx, ry, 18, "minecraft:deepslate_tile_stairs[facing=west]");
            ddHubFill(server, cx, by, cz, -rx, ry - 1, -19, -rx, ry - 1, 17, "minecraft:dark_oak_planks");
            ddHubFill(server, cx, by, cz, rx, ry - 1, -19, rx, ry - 1, 17, "minecraft:dark_oak_planks");
            ddHubSet(server, cx, by, cz, -rx, ry, -21, "minecraft:oxidized_cut_copper_stairs[facing=east]");
            ddHubSet(server, cx, by, cz, rx, ry, -21, "minecraft:oxidized_cut_copper_stairs[facing=west]");
            ddHubSet(server, cx, by, cz, -rx, ry, 19, "minecraft:oxidized_cut_copper_stairs[facing=east]");
            ddHubSet(server, cx, by, cz, rx, ry, 19, "minecraft:oxidized_cut_copper_stairs[facing=west]");
        } else {
            ddHubFill(server, cx, by, cz, 0, 31, -20, 0, 31, 18, "minecraft:dark_oak_planks");
            ddHubFill(server, cx, by, cz, 0, 32, -21, 0, 32, 19, "minecraft:oxidized_cut_copper");
            for (var rz = -21; rz <= 19; rz += 2) {
                ddHubSet(server, cx, by, cz, 0, 33, rz, "minecraft:oxidized_cut_copper_slab[type=bottom]");
            }
            ddHubFill(server, cx, by, cz, 0, 33, -21, 0, 35, -21, "minecraft:oxidized_cut_copper");
            ddHubSet(server, cx, by, cz, 0, 36, -21, "minecraft:lightning_rod[facing=up]");
            ddHubFill(server, cx, by, cz, 0, 33, 19, 0, 35, 19, "minecraft:oxidized_cut_copper");
            ddHubSet(server, cx, by, cz, 0, 36, 19, "minecraft:lightning_rod[facing=up]");
        }
    }
    ddHubFill(server, cx, by, cz, -14, 15, -20, -10, 15, -20, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, 10, 15, -20, 14, 15, -20, "minecraft:deepslate_bricks");

    // 8. Cổng Vòm Chính phía Nam (x=-4..4, y=2..10, z=18) + Cửa Sổ Hoa Hồng Nam & Bắc
    ddHubFill(server, cx, by, cz, -5, 2, 19, -5, 11, 19, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, 5, 2, 19, 5, 11, 19, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -4, 11, 19, 4, 11, 19, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -4, 2, 18, 4, 10, 19, "minecraft:air");
    ddHubSet(server, cx, by, cz, -4, 8, 18, "minecraft:deepslate_brick_stairs[facing=west,half=top]");
    ddHubSet(server, cx, by, cz, 4, 8, 18, "minecraft:deepslate_brick_stairs[facing=east,half=top]");
    ddHubSet(server, cx, by, cz, -4, 9, 18, "minecraft:deepslate_bricks");
    ddHubSet(server, cx, by, cz, 4, 9, 18, "minecraft:deepslate_bricks");
    ddHubSet(server, cx, by, cz, -3, 9, 18, "minecraft:deepslate_brick_stairs[facing=west,half=top]");
    ddHubSet(server, cx, by, cz, 3, 9, 18, "minecraft:deepslate_brick_stairs[facing=east,half=top]");
    ddHubFill(server, cx, by, cz, -4, 10, 18, -2, 10, 18, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, 2, 10, 18, 4, 10, 18, "minecraft:deepslate_bricks");
    ddHubSet(server, cx, by, cz, -1, 10, 18, "minecraft:deepslate_brick_stairs[facing=west,half=top]");
    ddHubSet(server, cx, by, cz, 1, 10, 18, "minecraft:deepslate_brick_stairs[facing=east,half=top]");
    ddHubSet(server, cx, by, cz, 0, 10, 19, "minecraft:gilded_blackstone");
    ddHubSet(server, cx, by, cz, 0, 9, 19, "minecraft:soul_lantern[hanging=true]");
    ddHubSet(server, cx, by, cz, -5, 6, 20, "minecraft:red_wall_banner[facing=south]");
    ddHubSet(server, cx, by, cz, 5, 6, 20, "minecraft:red_wall_banner[facing=south]");
    ddHubSet(server, cx, by, cz, -7, 6, 19, "minecraft:yellow_wall_banner[facing=south]");
    ddHubSet(server, cx, by, cz, 7, 6, 19, "minecraft:yellow_wall_banner[facing=south]");

    // Cửa sổ hoa hồng mặt tiền Nam (bán kính 3, tâm y=16, z=18, khung đá nổi mặt ngoài +1)
    ddHubDrawRoseWindow(server, cx, by, cz, 18, 16, 3, 1);
    // Chỉ phào đá + cửa sổ vòm nhọn đỉnh tam giác mặt tiền Nam (y=21..27) cho mặt trước nhiều chiều sâu
    ddHubFill(server, cx, by, cz, -8, 21, 19, 8, 21, 19, "minecraft:stone_brick_slab[type=bottom]");
    ddHubFill(server, cx, by, cz, -5, 12, 19, -5, 20, 19, "minecraft:deepslate_brick_wall");
    ddHubFill(server, cx, by, cz, 5, 12, 19, 5, 20, 19, "minecraft:deepslate_brick_wall");
    ddHubFill(server, cx, by, cz, 0, 23, 18, 0, 27, 18, "minecraft:orange_stained_glass");
    ddHubSet(server, cx, by, cz, 0, 25, 18, "minecraft:yellow_stained_glass");
    ddHubSet(server, cx, by, cz, -1, 23, 19, "minecraft:deepslate_brick_wall");
    ddHubSet(server, cx, by, cz, 1, 23, 19, "minecraft:deepslate_brick_wall");
    ddHubSet(server, cx, by, cz, -1, 24, 19, "minecraft:deepslate_brick_wall");
    ddHubSet(server, cx, by, cz, 1, 24, 19, "minecraft:deepslate_brick_wall");
    ddHubSet(server, cx, by, cz, -1, 25, 19, "minecraft:deepslate_brick_wall");
    ddHubSet(server, cx, by, cz, 1, 25, 19, "minecraft:deepslate_brick_wall");
    ddHubSet(server, cx, by, cz, 0, 28, 19, "minecraft:gilded_blackstone");

    // ĐẠI CỬA SỔ HOA HỒNG BẮC phía sau Lyra (bán kính 5 = 11x11, tâm y=19, z=-20, khung đá nổi mặt ngoài -1)
    ddHubDrawRoseWindow(server, cx, by, cz, -20, 19, 5, -1);
    // Cửa sổ vòm nhọn đỉnh tam giác phía Bắc (y=26..29) + đèn nội thất chiếu nhẹ vào hoa hồng
    ddHubFill(server, cx, by, cz, 0, 26, -20, 0, 28, -20, "minecraft:purple_stained_glass");
    ddHubSet(server, cx, by, cz, 0, 27, -20, "minecraft:yellow_stained_glass");
    ddHubSet(server, cx, by, cz, -3, 19, -18, "minecraft:lantern[hanging=true]");
    ddHubSet(server, cx, by, cz, 3, 19, -18, "minecraft:lantern[hanging=true]");
    ddHubSet(server, cx, by, cz, 0, 23, -18, "minecraft:soul_lantern[hanging=true]");

    // 9. HAI THÁP CHUÔNG ĐÔI GOTHIC PHÍA NAM (cao tới y=38, vượt đỉnh mái chính)
    ddHubBuildBellTower(server, cx, by, cz, -13, 16);
    ddHubBuildBellTower(server, cx, by, cz, 13, 16);

    // 10. Hệ cột Đại Sảnh, Vòm Gỗ Trần Cao & Hành Lang Tầng Lửng (Mezzanine y=9)
    ddHubFill(server, cx, by, cz, -14, 9, -14, -9, 9, 13, "minecraft:dark_oak_planks");
    ddHubFill(server, cx, by, cz, 9, 9, -14, 14, 9, 13, "minecraft:dark_oak_planks");
    ddHubFill(server, cx, by, cz, -9, 9, 12, 9, 9, 14, "minecraft:dark_oak_planks");
    ddHubFill(server, cx, by, cz, -9, 10, -13, -9, 10, 11, "minecraft:dark_oak_fence");
    ddHubFill(server, cx, by, cz, 9, 10, -13, 9, 10, 11, "minecraft:dark_oak_fence");
    ddHubFill(server, cx, by, cz, -8, 10, 12, 8, 10, 12, "minecraft:dark_oak_fence");
    ddHubFill(server, cx, by, cz, -14, 10, -14, -10, 10, -14, "minecraft:dark_oak_fence");
    ddHubFill(server, cx, by, cz, 10, 10, -14, 14, 10, -14, "minecraft:dark_oak_fence");

    // 12 Cột đại sảnh dọc x=±9 + Vòm gỗ xà rường đỡ mái cao (y=22..30)
    for (var p = 0; p < bayZs.length; p++) {
        var pz = bayZs[p];
        for (var ps = -1; ps <= 1; ps += 2) {
            var px = ps * 9;
            var faceIn = (ps < 0) ? "west" : "east";
            ddHubFill(server, cx, by, cz, px, 2, pz, px, 15, pz, "minecraft:polished_deepslate");
            ddHubSet(server, cx, by, cz, px, 2, pz, "minecraft:chiseled_deepslate");
            ddHubSet(server, cx, by, cz, px, 8, pz, "minecraft:gilded_blackstone");
            ddHubSet(server, cx, by, cz, px, 15, pz, "minecraft:gilded_blackstone");
            ddHubSet(server, cx, by, cz, px - ps, 7, pz, "minecraft:lantern[hanging=true]");
            ddHubSet(server, cx, by, cz, px - ps, 11, pz, "minecraft:red_wall_banner[facing=" + (ps < 0 ? "east" : "west") + "]");
            if (p < bayZs.length - 1) {
                var nextZ = bayZs[p + 1];
                ddHubSet(server, cx, by, cz, px, 8, pz + 1, "minecraft:deepslate_brick_stairs[facing=north,half=top]");
                ddHubSet(server, cx, by, cz, px, 8, nextZ - 1, "minecraft:deepslate_brick_stairs[facing=south,half=top]");
                ddHubSet(server, cx, by, cz, px, 15, pz + 1, "minecraft:spruce_stairs[facing=north,half=top]");
                ddHubSet(server, cx, by, cz, px, 15, nextZ - 1, "minecraft:spruce_stairs[facing=south,half=top]");
                ddHubSet(server, cx, by, cz, px, 11, pz + 3, "minecraft:lantern");
            }
            ddHubSet(server, cx, by, cz, ps * 8, 22, pz, "minecraft:dark_oak_log");
            ddHubSet(server, cx, by, cz, ps * 7, 23, pz, "minecraft:dark_oak_log");
            ddHubSet(server, cx, by, cz, ps * 6, 24, pz, "minecraft:dark_oak_log");
            ddHubSet(server, cx, by, cz, ps * 5, 25, pz, "minecraft:dark_oak_log");
            ddHubSet(server, cx, by, cz, ps * 4, 26, pz, "minecraft:dark_oak_log");
            ddHubSet(server, cx, by, cz, ps * 3, 27, pz, "minecraft:dark_oak_log");
            ddHubSet(server, cx, by, cz, ps * 2, 28, pz, "minecraft:dark_oak_log");
            ddHubSet(server, cx, by, cz, ps * 1, 29, pz, "minecraft:dark_oak_log");
            ddHubSet(server, cx, by, cz, ps * 8, 21, pz, "minecraft:spruce_stairs[facing=" + faceIn + ",half=top]");
            ddHubSet(server, cx, by, cz, ps * 5, 24, pz, "minecraft:spruce_stairs[facing=" + faceIn + ",half=top]");
        }
        ddHubSet(server, cx, by, cz, 0, 30, pz, "minecraft:dark_oak_log");
    }

    // 11. HAI CẦU THANG ĐỐI XỨNG LÊN HÀNH LANG TẦNG LỬNG (z=15..16, x=±5..±12)
    // Mở thông trần phía trên toàn bộ thân cầu thang để leo lên tầng lửng thoải mái không cộc đầu
    ddHubFill(server, cx, by, cz, -12, 9, 15, -10, 13, 16, "minecraft:air");
    ddHubFill(server, cx, by, cz, 10, 9, 15, 12, 13, 16, "minecraft:air");
    for (var st = 0; st < 8; st++) {
        var sy = 2 + st;
        var sx = 5 + st;
        ddHubFill(server, cx, by, cz, -sx, 2, 15, -sx, sy - 1, 16, "minecraft:deepslate_bricks");
        ddHubFill(server, cx, by, cz, -sx, sy, 15, -sx, sy, 16, "minecraft:spruce_stairs[facing=west]");
        ddHubFill(server, cx, by, cz, sx, 2, 15, sx, sy - 1, 16, "minecraft:deepslate_bricks");
        ddHubFill(server, cx, by, cz, sx, sy, 15, sx, sy, 16, "minecraft:spruce_stairs[facing=east]");
    }
    // Trang trí hành lang tầng lửng
    ddHubFill(server, cx, by, cz, -14, 10, -11, -14, 12, -9, "minecraft:bookshelf");
    ddHubFill(server, cx, by, cz, 14, 10, -11, 14, 12, -9, "minecraft:bookshelf");
    ddHubSet(server, cx, by, cz, -14, 10, 2, "minecraft:barrel");
    ddHubSet(server, cx, by, cz, -14, 10, 3, "minecraft:barrel");
    ddHubSet(server, cx, by, cz, -14, 11, 2, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, 14, 10, 2, "minecraft:chest[facing=west]");
    ddHubSet(server, cx, by, cz, 14, 10, 3, "minecraft:gold_block");
    ddHubSet(server, cx, by, cz, 14, 11, 3, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, -4, 10, 14, "minecraft:lectern[facing=north]");
    ddHubSet(server, cx, by, cz, 4, 10, 14, "minecraft:lectern[facing=north]");

    // 12. TẾ ĐÀN ẤN TÍN BÌNH MINH TRUNG TÂM (tâm 0, y=2, z=-1 — vòng sáng lam & lửa linh hồn)
    ddHubFill(server, cx, by, cz, -3, 0, -4, 3, 0, 2, "minecraft:sea_lantern");
    ddHubFill(server, cx, by, cz, -3, 1, -4, 3, 1, 2, "minecraft:light_blue_stained_glass");
    ddHubFill(server, cx, by, cz, -2, 1, -3, 2, 1, 1, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -2, 2, -2, 2, 2, 0, "minecraft:polished_deepslate_slab[type=bottom]");
    ddHubFill(server, cx, by, cz, -1, 2, -3, 1, 2, 1, "minecraft:polished_deepslate_slab[type=bottom]");
    ddHubFill(server, cx, by, cz, -1, 2, -2, 1, 2, 0, "minecraft:polished_deepslate");
    ddHubSet(server, cx, by, cz, 0, 2, -1, "minecraft:gilded_blackstone");
    ddHubSet(server, cx, by, cz, 0, 3, -1, "minecraft:lodestone");
    ddHubSet(server, cx, by, cz, 0, 4, -1, "minecraft:soul_campfire");
    ddHubSet(server, cx, by, cz, -2, 2, -3, "minecraft:chiseled_deepslate");
    ddHubSet(server, cx, by, cz, 2, 2, -3, "minecraft:chiseled_deepslate");
    ddHubSet(server, cx, by, cz, -2, 2, 1, "minecraft:chiseled_deepslate");
    ddHubSet(server, cx, by, cz, 2, 2, 1, "minecraft:chiseled_deepslate");
    ddHubSet(server, cx, by, cz, -2, 3, -3, "minecraft:soul_lantern");
    ddHubSet(server, cx, by, cz, 2, 3, -3, "minecraft:soul_lantern");
    ddHubSet(server, cx, by, cz, -2, 3, 1, "minecraft:soul_lantern");
    ddHubSet(server, cx, by, cz, 2, 3, 1, "minecraft:soul_lantern");

    // 13. ĐÈN CHÙM GOTHIC KHỔNG LỒ TREO GIỮA ĐẠI SẢNH (tâm 0, z=-1, y=13..29)
    ddHubFill(server, cx, by, cz, 0, 14, -1, 0, 29, -1, "minecraft:chain");
    ddHubFill(server, cx, by, cz, -3, 14, -1, 3, 14, -1, "minecraft:dark_oak_fence");
    ddHubFill(server, cx, by, cz, 0, 14, -4, 0, 14, 2, "minecraft:dark_oak_fence");
    ddHubSet(server, cx, by, cz, -2, 14, -3, "minecraft:iron_bars");
    ddHubSet(server, cx, by, cz, 2, 14, -3, "minecraft:iron_bars");
    ddHubSet(server, cx, by, cz, -2, 14, 1, "minecraft:iron_bars");
    ddHubSet(server, cx, by, cz, 2, 14, 1, "minecraft:iron_bars");
    ddHubSet(server, cx, by, cz, 0, 14, -1, "minecraft:gilded_blackstone");
    var chPts = [[-3, -1], [3, -1], [0, -4], [0, 2], [-2, -3], [2, -3], [-2, 1], [2, 1]];
    for (var ch = 0; ch < chPts.length; ch++) {
        ddHubSet(server, cx, by, cz, chPts[ch][0], 13, chPts[ch][1], "minecraft:lantern[hanging=true]");
        ddHubSet(server, cx, by, cz, chPts[ch][0], 15, chPts[ch][1], "minecraft:lantern");
    }
    ddHubFill(server, cx, by, cz, -2, 18, -1, 2, 18, -1, "minecraft:iron_bars");
    ddHubFill(server, cx, by, cz, 0, 18, -3, 0, 18, 1, "minecraft:iron_bars");
    ddHubSet(server, cx, by, cz, 0, 18, -1, "minecraft:polished_deepslate");
    ddHubSet(server, cx, by, cz, -2, 17, -1, "minecraft:soul_lantern[hanging=true]");
    ddHubSet(server, cx, by, cz, 2, 17, -1, "minecraft:soul_lantern[hanging=true]");
    ddHubSet(server, cx, by, cz, 0, 17, -3, "minecraft:soul_lantern[hanging=true]");
    ddHubSet(server, cx, by, cz, 0, 17, 1, "minecraft:soul_lantern[hanging=true]");
    // Đèn chùm phụ phía Nam sảnh
    ddHubFill(server, cx, by, cz, 0, 17, 9, 0, 29, 9, "minecraft:chain");
    ddHubSet(server, cx, by, cz, 0, 16, 9, "minecraft:lantern[hanging=true]");
    ddHubSet(server, cx, by, cz, -1, 17, 9, "minecraft:iron_bars");
    ddHubSet(server, cx, by, cz, 1, 17, 9, "minecraft:iron_bars");
    ddHubSet(server, cx, by, cz, -1, 16, 9, "minecraft:lantern[hanging=true]");
    ddHubSet(server, cx, by, cz, 1, 16, 9, "minecraft:lantern[hanging=true]");

    // 14. NỘI THẤT 5 KHU VỰC NPC ĐẬM CHẤT RPG
    // -------------------------------------------------------------------------
    // KHU 1 — LYRA (Thánh Đường Huyền Thuật nâng cao phía Bắc, z=-19..-13, sàn y=3)
    // -------------------------------------------------------------------------
    ddHubFill(server, cx, by, cz, -8, 1, -19, 8, 3, -13, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -6, 3, -18, 6, 3, -14, "minecraft:deepslate_tiles");
    ddHubFill(server, cx, by, cz, -3, 3, -17, 3, 3, -15, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -2, 4, -17, 2, 4, -16, "minecraft:purple_carpet");
    ddHubFill(server, cx, by, cz, -4, 2, -11, 4, 2, -11, "minecraft:deepslate_brick_stairs[facing=north]");
    ddHubFill(server, cx, by, cz, -4, 2, -12, 4, 2, -12, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -4, 3, -12, 4, 3, -12, "minecraft:deepslate_brick_stairs[facing=north]");
    ddHubSet(server, cx, by, cz, -5, 2, -11, "minecraft:polished_deepslate");
    ddHubSet(server, cx, by, cz, -5, 3, -11, "minecraft:soul_lantern");
    ddHubSet(server, cx, by, cz, 5, 2, -11, "minecraft:polished_deepslate");
    ddHubSet(server, cx, by, cz, 5, 3, -11, "minecraft:soul_lantern");
    ddHubFill(server, cx, by, cz, -3, 4, -14, 3, 4, -14, "minecraft:polished_deepslate_slab[type=bottom]");
    ddHubSet(server, cx, by, cz, -4, 4, -14, "minecraft:enchanting_table");
    ddHubSet(server, cx, by, cz, 4, 4, -14, "minecraft:enchanting_table");
    ddHubSet(server, cx, by, cz, -5, 4, -15, "minecraft:lectern[facing=east]");
    ddHubSet(server, cx, by, cz, 5, 4, -15, "minecraft:brewing_stand");
    ddHubFill(server, cx, by, cz, -8, 4, -19, -4, 8, -19, "minecraft:bookshelf");
    ddHubFill(server, cx, by, cz, 4, 4, -19, 8, 8, -19, "minecraft:bookshelf");
    ddHubFill(server, cx, by, cz, -8, 4, -18, -8, 7, -15, "minecraft:bookshelf");
    ddHubFill(server, cx, by, cz, 8, 4, -18, 8, 7, -15, "minecraft:bookshelf");
    ddHubFill(server, cx, by, cz, -3, 4, -19, -3, 8, -19, "minecraft:crying_obsidian");
    ddHubFill(server, cx, by, cz, 3, 4, -19, 3, 8, -19, "minecraft:crying_obsidian");
    ddHubFill(server, cx, by, cz, -2, 4, -19, 2, 7, -19, "minecraft:amethyst_block");
    ddHubSet(server, cx, by, cz, 0, 5, -19, "minecraft:budding_amethyst");
    ddHubSet(server, cx, by, cz, -3, 9, -19, "minecraft:soul_lantern");
    ddHubSet(server, cx, by, cz, 3, 9, -19, "minecraft:soul_lantern");
    ddHubSet(server, cx, by, cz, -6, 4, -17, "minecraft:amethyst_block");
    ddHubSet(server, cx, by, cz, -6, 5, -17, "minecraft:soul_lantern");
    ddHubSet(server, cx, by, cz, 6, 4, -17, "minecraft:amethyst_block");
    ddHubSet(server, cx, by, cz, 6, 5, -17, "minecraft:soul_lantern");

    // -------------------------------------------------------------------------
    // KHU 2 — KAELEN (Vũ Khí Đường Tây-Giữa: x=-14..-9, z=1..5 — gọn giữa 2 cột z=0 & z=6)
    // -------------------------------------------------------------------------
    ddHubFill(server, cx, by, cz, -14, 1, 1, -10, 1, 5, "minecraft:spruce_planks");
    ddHubFill(server, cx, by, cz, -13, 2, 2, -10, 2, 4, "minecraft:red_carpet");
    ddHubFill(server, cx, by, cz, -9, 2, 1, -9, 2, 5, "minecraft:spruce_slab[type=top]");
    ddHubSet(server, cx, by, cz, -9, 2, 2, "minecraft:spruce_trapdoor[facing=east,open=false,half=bottom]");
    ddHubSet(server, cx, by, cz, -9, 2, 3, "minecraft:spruce_trapdoor[facing=east,open=false,half=bottom]");
    ddHubSet(server, cx, by, cz, -9, 2, 4, "minecraft:spruce_trapdoor[facing=east,open=false,half=bottom]");
    ddHubSet(server, cx, by, cz, -14, 2, 1, "minecraft:anvil");
    ddHubSet(server, cx, by, cz, -14, 2, 2, "minecraft:smithing_table");
    ddHubSet(server, cx, by, cz, -14, 2, 4, "minecraft:grindstone[face=floor,facing=east]");
    ddHubSet(server, cx, by, cz, -14, 2, 5, "minecraft:barrel");
    ddHubSet(server, cx, by, cz, -14, 3, 5, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, -13, 2, 1, "minecraft:barrel");
    ddHubSet(server, cx, by, cz, -13, 3, 1, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, -14, 5, 2, "minecraft:red_wall_banner[facing=east]");
    ddHubSet(server, cx, by, cz, -14, 5, 4, "minecraft:black_wall_banner[facing=east]");

    // -------------------------------------------------------------------------
    // KHU 3 — TORIN (Lò Rèn Hắc Đá Tây-Bắc: z=-11..-7 + Xưởng Rèn & Ống Khói Ngoại Thất)
    // -------------------------------------------------------------------------
    ddHubFill(server, cx, by, cz, -14, 1, -11, -10, 1, -7, "minecraft:polished_blackstone");
    ddHubFill(server, cx, by, cz, -9, 2, -11, -9, 2, -7, "minecraft:polished_deepslate_slab[type=top]");
    ddHubSet(server, cx, by, cz, -9, 2, -10, "minecraft:spruce_trapdoor[facing=east,open=false,half=bottom]");
    ddHubSet(server, cx, by, cz, -9, 2, -9, "minecraft:spruce_trapdoor[facing=east,open=false,half=bottom]");
    ddHubSet(server, cx, by, cz, -9, 2, -8, "minecraft:spruce_trapdoor[facing=east,open=false,half=bottom]");
    ddHubSet(server, cx, by, cz, -14, 2, -11, "minecraft:blast_furnace[facing=east]");
    ddHubSet(server, cx, by, cz, -14, 3, -11, "minecraft:blast_furnace[facing=east]");
    ddHubSet(server, cx, by, cz, -14, 2, -7, "minecraft:smithing_table");
    ddHubSet(server, cx, by, cz, -13, 2, -7, "minecraft:water_cauldron[level=3]");
    ddHubSet(server, cx, by, cz, -13, 2, -11, "minecraft:anvil");
    ddHubSet(server, cx, by, cz, -12, 2, -11, "minecraft:coal_block");
    ddHubSet(server, cx, by, cz, -12, 3, -11, "minecraft:lantern");
    // Cửa vòm thông ra Xưởng Rèn Ngoại Thất phía Tây (x=-15, z=-10..-8)
    ddHubFill(server, cx, by, cz, -15, 2, -10, -15, 5, -8, "minecraft:air");
    ddHubSet(server, cx, by, cz, -15, 5, -10, "minecraft:deepslate_brick_stairs[facing=south,half=top]");
    ddHubSet(server, cx, by, cz, -15, 5, -8, "minecraft:deepslate_brick_stairs[facing=north,half=top]");
    // Xưởng Rèn Ngoại Thất (x=-22..-16, z=-11..-7) + Ống khói đá cao tới y=18
    ddHubFill(server, cx, by, cz, -22, 1, -11, -16, 1, -7, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, -21, 1, -10, -16, 1, -8, "minecraft:cobblestone");
    ddHubFill(server, cx, by, cz, -21, 2, -11, -21, 5, -11, "minecraft:dark_oak_log");
    ddHubFill(server, cx, by, cz, -21, 2, -7, -21, 5, -7, "minecraft:dark_oak_log");
    ddHubFill(server, cx, by, cz, -21, 5, -10, -21, 5, -8, "minecraft:dark_oak_log[axis=z]");
    ddHubFill(server, cx, by, cz, -22, 5, -11, -22, 5, -7, "minecraft:spruce_stairs[facing=east]");
    ddHubFill(server, cx, by, cz, -21, 6, -11, -21, 6, -7, "minecraft:deepslate_tile_stairs[facing=east]");
    ddHubFill(server, cx, by, cz, -20, 7, -11, -20, 7, -7, "minecraft:deepslate_tile_stairs[facing=east]");
    ddHubFill(server, cx, by, cz, -19, 8, -11, -19, 8, -7, "minecraft:deepslate_tile_stairs[facing=east]");
    ddHubFill(server, cx, by, cz, -18, 9, -11, -16, 9, -7, "minecraft:deepslate_tiles");
    ddHubFill(server, cx, by, cz, -19, 2, -10, -18, 17, -9, "minecraft:stone_bricks");
    ddHubFill(server, cx, by, cz, -19, 2, -10, -18, 3, -9, "minecraft:magma_block");
    ddHubSet(server, cx, by, cz, -20, 2, -10, "minecraft:campfire");
    ddHubSet(server, cx, by, cz, -20, 2, -9, "minecraft:campfire");
    ddHubSet(server, cx, by, cz, -20, 3, -10, "minecraft:iron_bars");
    ddHubSet(server, cx, by, cz, -20, 3, -9, "minecraft:iron_bars");
    ddHubSet(server, cx, by, cz, -21, 2, -9, "minecraft:anvil");
    ddHubSet(server, cx, by, cz, -21, 2, -8, "minecraft:barrel");
    ddHubSet(server, cx, by, cz, -21, 3, -8, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, -19, 18, -10, "minecraft:campfire");
    ddHubSet(server, cx, by, cz, -18, 18, -9, "minecraft:deepslate_brick_wall");
    ddHubSet(server, cx, by, cz, -19, 18, -9, "minecraft:deepslate_brick_wall");
    ddHubSet(server, cx, by, cz, -18, 18, -10, "minecraft:deepslate_brick_wall");

    // -------------------------------------------------------------------------
    // KHU 4 — SERA (Gian Hàng Không & Thám Hiểm Đông-Bắc: x=9..14, z=-11..-7)
    // -------------------------------------------------------------------------
    ddHubFill(server, cx, by, cz, 10, 1, -11, 14, 1, -7, "minecraft:spruce_planks");
    ddHubFill(server, cx, by, cz, 10, 2, -10, 13, 2, -8, "minecraft:light_blue_carpet");
    ddHubFill(server, cx, by, cz, 9, 2, -11, 9, 2, -7, "minecraft:spruce_slab[type=top]");
    ddHubSet(server, cx, by, cz, 9, 2, -10, "minecraft:spruce_trapdoor[facing=west,open=false,half=bottom]");
    ddHubSet(server, cx, by, cz, 9, 2, -9, "minecraft:spruce_trapdoor[facing=west,open=false,half=bottom]");
    ddHubSet(server, cx, by, cz, 9, 2, -8, "minecraft:spruce_trapdoor[facing=west,open=false,half=bottom]");
    ddHubSet(server, cx, by, cz, 14, 2, -11, "minecraft:cartography_table");
    ddHubSet(server, cx, by, cz, 14, 2, -10, "minecraft:fletching_table");
    ddHubSet(server, cx, by, cz, 14, 2, -8, "minecraft:loom[facing=west]");
    ddHubSet(server, cx, by, cz, 14, 2, -7, "minecraft:barrel");
    ddHubSet(server, cx, by, cz, 14, 3, -7, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, 13, 2, -11, "minecraft:oxidized_copper");
    ddHubSet(server, cx, by, cz, 13, 3, -11, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, 14, 5, -10, "minecraft:cyan_wall_banner[facing=west]");
    ddHubSet(server, cx, by, cz, 14, 5, -8, "minecraft:light_blue_wall_banner[facing=west]");

    // -------------------------------------------------------------------------
    // KHU 5 — REN (Kho Bạc Hoàng Kim Đông-Giữa: x=9..14, z=1..5)
    // -------------------------------------------------------------------------
    ddHubFill(server, cx, by, cz, 10, 1, 1, 14, 1, 5, "minecraft:polished_blackstone");
    ddHubFill(server, cx, by, cz, 10, 2, 2, 13, 2, 4, "minecraft:yellow_carpet");
    ddHubFill(server, cx, by, cz, 9, 2, 1, 9, 2, 5, "minecraft:polished_blackstone_slab[type=top]");
    ddHubSet(server, cx, by, cz, 9, 2, 1, "minecraft:gilded_blackstone");
    ddHubSet(server, cx, by, cz, 9, 2, 5, "minecraft:gilded_blackstone");
    ddHubSet(server, cx, by, cz, 9, 2, 2, "minecraft:spruce_trapdoor[facing=west,open=false,half=bottom]");
    ddHubSet(server, cx, by, cz, 9, 2, 3, "minecraft:spruce_trapdoor[facing=west,open=false,half=bottom]");
    ddHubSet(server, cx, by, cz, 9, 2, 4, "minecraft:spruce_trapdoor[facing=west,open=false,half=bottom]");
    ddHubSet(server, cx, by, cz, 14, 2, 1, "minecraft:gold_block");
    ddHubSet(server, cx, by, cz, 14, 3, 1, "minecraft:gold_block");
    ddHubSet(server, cx, by, cz, 14, 2, 2, "minecraft:emerald_block");
    ddHubSet(server, cx, by, cz, 13, 2, 1, "minecraft:gilded_blackstone");
    ddHubSet(server, cx, by, cz, 13, 3, 1, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, 14, 2, 4, "minecraft:chest[facing=west]");
    ddHubSet(server, cx, by, cz, 14, 2, 5, "minecraft:barrel");
    ddHubSet(server, cx, by, cz, 14, 3, 5, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, 13, 2, 5, "minecraft:lectern[facing=north]");
    ddHubSet(server, cx, by, cz, 14, 5, 2, "minecraft:yellow_wall_banner[facing=west]");
    ddHubSet(server, cx, by, cz, 14, 5, 4, "minecraft:orange_wall_banner[facing=west]");

    // -------------------------------------------------------------------------
    // KHU 6 — BRAM (Bếp Lữ Quán Tây-Nam ngay sát Cổng Chính: x=-14..-9, z=7..11)
    // -------------------------------------------------------------------------
    ddHubFill(server, cx, by, cz, -14, 1, 7, -10, 1, 11, "minecraft:spruce_planks");
    ddHubFill(server, cx, by, cz, -13, 2, 8, -10, 2, 10, "minecraft:orange_carpet");
    ddHubFill(server, cx, by, cz, -9, 2, 7, -9, 2, 11, "minecraft:spruce_slab[type=top]");
    ddHubSet(server, cx, by, cz, -9, 2, 8, "minecraft:spruce_trapdoor[facing=east,open=false,half=bottom]");
    ddHubSet(server, cx, by, cz, -9, 2, 9, "minecraft:spruce_trapdoor[facing=east,open=false,half=bottom]");
    ddHubSet(server, cx, by, cz, -9, 2, 10, "minecraft:spruce_trapdoor[facing=east,open=false,half=bottom]");
    // Quầy bếp ấm cúng với lò hun khói, bếp lửa, thùng rượu táo & bánh tiệc
    ddHubSet(server, cx, by, cz, -14, 2, 7, "minecraft:smoker[facing=east,lit=true]");
    ddHubSet(server, cx, by, cz, -14, 2, 8, "minecraft:campfire");
    ddHubSet(server, cx, by, cz, -14, 2, 10, "minecraft:barrel");
    ddHubSet(server, cx, by, cz, -14, 2, 11, "minecraft:barrel");
    ddHubSet(server, cx, by, cz, -14, 3, 10, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, -13, 2, 7, "minecraft:crafting_table");
    ddHubSet(server, cx, by, cz, -13, 2, 11, "minecraft:hay_block");
    ddHubSet(server, cx, by, cz, -12, 2, 11, "minecraft:barrel");
    ddHubSet(server, cx, by, cz, -9, 3, 7, "minecraft:cake");
    ddHubSet(server, cx, by, cz, -9, 3, 11, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, -14, 5, 8, "minecraft:orange_wall_banner[facing=east]");
    ddHubSet(server, cx, by, cz, -14, 5, 10, "minecraft:brown_wall_banner[facing=east]");

    // GÓC TIỆC LỮ QUÁN đối diện Bram (Đông-Nam: x=10..14, z=7..11) — Bàn tiệc & lò sưởi ấm
    ddHubFill(server, cx, by, cz, 10, 1, 7, 14, 1, 11, "minecraft:spruce_planks");
    ddHubSet(server, cx, by, cz, 12, 2, 9, "minecraft:dark_oak_fence");
    ddHubSet(server, cx, by, cz, 12, 3, 9, "minecraft:spruce_pressure_plate");
    ddHubSet(server, cx, by, cz, 12, 2, 8, "minecraft:dark_oak_fence");
    ddHubSet(server, cx, by, cz, 12, 3, 8, "minecraft:spruce_pressure_plate");
    ddHubSet(server, cx, by, cz, 12, 2, 10, "minecraft:dark_oak_fence");
    ddHubSet(server, cx, by, cz, 12, 3, 10, "minecraft:spruce_pressure_plate");
    ddHubSet(server, cx, by, cz, 11, 2, 8, "minecraft:spruce_stairs[facing=east]");
    ddHubSet(server, cx, by, cz, 11, 2, 10, "minecraft:spruce_stairs[facing=east]");
    ddHubSet(server, cx, by, cz, 13, 2, 8, "minecraft:spruce_stairs[facing=west]");
    ddHubSet(server, cx, by, cz, 13, 2, 10, "minecraft:spruce_stairs[facing=west]");
    ddHubSet(server, cx, by, cz, 14, 2, 9, "minecraft:campfire");
    ddHubSet(server, cx, by, cz, 14, 3, 9, "minecraft:iron_bars");
    ddHubSet(server, cx, by, cz, 14, 2, 7, "minecraft:barrel");
    ddHubSet(server, cx, by, cz, 14, 3, 7, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, 14, 2, 11, "minecraft:bookshelf");
    ddHubSet(server, cx, by, cz, 14, 3, 11, "minecraft:lantern");

    // 15. Lưu tọa độ neo Sảnh Hội & triệu hồi 6 NPC
    server.persistentData.putInt(DD_HUB_DATA_KEY + "_x", cx);
    server.persistentData.putInt(DD_HUB_DATA_KEY + "_y", by);
    server.persistentData.putInt(DD_HUB_DATA_KEY + "_z", cz);
    server.persistentData.putBoolean(DD_HUB_DATA_KEY + "_ok", true);

    ddHubSpawnNpcs(server, cx, by, cz);
}

function ddHubClearStructure(server, cx, by, cz) {
    ddHubRemoveNpcs(server);
    // Xóa toàn bộ công trình trên mặt đất (tự chia chunk nhỏ <= 28,000 block mỗi lệnh fill)
    ddHubFill(server, cx, by, cz, -25, 1, -25, 25, 40, 25, "minecraft:air");
    // San phẳng bãi cỏ ở y=0
    ddHubFill(server, cx, by, cz, -25, 0, -25, 25, 0, 25, "minecraft:grass_block");
    // Khôi phục đất/đá tự nhiên dưới nền móng
    ddHubFill(server, cx, by, cz, -25, -2, -25, 25, -1, 25, "minecraft:dirt");
    ddHubFill(server, cx, by, cz, -25, -12, -25, 25, -3, 25, "minecraft:stone");
    // Xóa vật phẩm rơi ra từ đèn/cờ/thảm/cửa lật khi fill air
    server.runCommandSilent(
        "execute in minecraft:overworld positioned " + cx + " " + by + " " + cz +
        " run kill @e[type=item,distance=..48]"
    );
    server.persistentData.putBoolean(DD_HUB_DATA_KEY + "_ok", false);
}

function ddHubGetAnchor(server) {
    if (server.persistentData.getBoolean(DD_HUB_DATA_KEY + "_ok")) {
        return {
            x: server.persistentData.getInt(DD_HUB_DATA_KEY + "_x"),
            y: server.persistentData.getInt(DD_HUB_DATA_KEY + "_y"),
            z: server.persistentData.getInt(DD_HUB_DATA_KEY + "_z")
        };
    }
    return { x: -80, y: 64, z: 160 };
}

function ddHubGetWorldSpawn(server) {
    try {
        var ov = server.overworld();
        if (ov && typeof ov.getSharedSpawnPos === "function") {
            var sp = ov.getSharedSpawnPos();
            if (sp) return { x: Math.floor(Number(sp.x)), y: Math.floor(Number(sp.y)), z: Math.floor(Number(sp.z)) };
        }
    } catch (e) {}
    return { x: -80, y: 64, z: 160 };
}


// =============================================================================
// BẢO HỘ ĐẠI THÁNH ĐƯỜNG (chỉ OP quyền >= 2 mới được đặt/phá/sửa block, chống nổ 100%)
// =============================================================================
var DD_HUB_PROTECT_KEY = "doomsday_hub_protect";
var ddHubWarnCooldown = {};

function ddHubIsProtected(server) {
    if (!server || !server.persistentData) return false;
    if (!server.persistentData.getBoolean(DD_HUB_DATA_KEY + "_ok")) return false;
    if (server.persistentData.contains(DD_HUB_PROTECT_KEY)) {
        return Boolean(server.persistentData.getBoolean(DD_HUB_PROTECT_KEY));
    }
    return true; // Mặc định BẬT bảo hộ ngay khi đã dựng Thánh Đường
}

function ddHubIsPlayerOp(player) {
    if (!player) return false;
    try {
        if (typeof player.hasPermissions === "function") return Boolean(player.hasPermissions(2));
        if (typeof player.m_20310_ === "function") return Boolean(player.m_20310_(2));
        if (typeof player.hasPermission === "function") return Boolean(player.hasPermission(2));
        if (typeof player.isOp === "function") return Boolean(player.isOp());
    } catch (e) {}
    return false;
}

function ddHubIsInsideCathedral(server, level, x, y, z, pad) {
    if (!server || !level || !ddHubIsProtected(server)) return false;
    try {
        if (String(level.dimension) !== "minecraft:overworld") return false;
    } catch (e) { return false; }
    var a = ddHubGetAnchor(server);
    var p = pad || 0;
    return (
        x >= (a.x - 25 - p) && x <= (a.x + 25 + p) &&
        z >= (a.z - 25 - p) && z <= (a.z + 25 + p) &&
        y >= (a.y - 12 - p) && y <= (a.y + 42 + p)
    );
}

function ddHubWarnProtected(player, actionText) {
    if (!player) return;
    try {
        var now = Date.now();
        var key = String(player.stringUUID || player.uuid || player.username || "p");
        var last = ddHubWarnCooldown[key] || 0;
        if (now - last < 1800) return;
        ddHubWarnCooldown[key] = now;
        player.tell(Text.red("✦ Đại Thánh Đường Lục Giới được Ấn Tín bảo hộ — chỉ OP mới có thể " + actionText + "!"));
    } catch (e) {}
}

function ddHubIsDestructiveUseItem(itemId, blockId) {
    if (!itemId) return false;
    var id = String(itemId);
    if (id.indexOf("bucket") >= 0 && id !== "minecraft:milk_bucket") return true;
    if (id === "minecraft:flint_and_steel" || id === "minecraft:fire_charge" ||
        id === "minecraft:end_crystal" || id === "minecraft:tnt" ||
        id === "minecraft:tnt_minecart" || id === "minecraft:bone_meal" ||
        id === "minecraft:honeycomb" || id === "minecraft:shears" ||
        id === "minecraft:armor_stand" || id === "minecraft:item_frame" ||
        id === "minecraft:glow_item_frame" || id === "minecraft:painting" ||
        id.indexOf("spawn_egg") >= 0) {
        return true;
    }
    // Chặn rìu gọt vỏ gỗ / cạo rỉ đồng và cuốc/xẻng cày nền Thánh Đường
    var b = String(blockId || "");
    if (id.indexOf("_axe") >= 0 && (b.indexOf("log") >= 0 || b.indexOf("wood") >= 0 || b.indexOf("copper") >= 0)) return true;
    if ((id.indexOf("_shovel") >= 0 || id.indexOf("_hoe") >= 0) && (b.indexOf("grass") >= 0 || b.indexOf("dirt") >= 0 || b.indexOf("campfire") >= 0)) return true;
    return false;
}

BlockEvents.broken(function (event) {
    try {
        var pos = event.block.pos;
        if (!ddHubIsInsideCathedral(event.server, event.level, pos.x, pos.y, pos.z, 0)) return;
        var ent = event.player || event.entity;
        if (ent && ddHubIsPlayerOp(ent)) return;
        ddHubWarnProtected(ent, "phá khối tại đây");
        event.cancel();
    } catch (e) {}
});

BlockEvents.placed(function (event) {
    try {
        var pos = event.block.pos;
        if (!ddHubIsInsideCathedral(event.server, event.level, pos.x, pos.y, pos.z, 0)) return;
        var ent = event.entity;
        if (ent && ddHubIsPlayerOp(ent)) return;
        ddHubWarnProtected(ent, "đặt khối tại đây");
        event.cancel();
    } catch (e) {}
});

BlockEvents.rightClicked(function (event) {
    try {
        var pos = event.block.pos;
        if (!ddHubIsInsideCathedral(event.server, event.level, pos.x, pos.y, pos.z, 0)) return;
        var player = event.player || event.entity;
        if (player && ddHubIsPlayerOp(player)) return;
        var itemId = (event.item && !event.item.empty) ? String(event.item.id) : "";
        var blockId = String(event.block.id || "");
        if (ddHubIsDestructiveUseItem(itemId, blockId)) {
            ddHubWarnProtected(player, "sửa đổi công trình tại đây");
            event.cancel();
        }
    } catch (e) {}
});

LevelEvents.afterExplosion(function (event) {
    try {
        var pos = event.pos || (event.block ? event.block.pos : null);
        var px = pos ? Number(pos.x) : Number(event.x);
        var py = pos ? Number(pos.y) : Number(event.y);
        var pz = pos ? Number(pos.z) : Number(event.z);
        if (isNaN(px) || isNaN(py) || isNaN(pz)) return;
        if (ddHubIsInsideCathedral(event.server, event.level, px, py, pz, 12)) {
            event.removeAllAffectedBlocks();
        }
    } catch (e) {}
});

ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    event.register(
        Commands.literal("doomsday_hub")
            .requires(function (src) { return src.hasPermission(2); })
            .then(
                Commands.literal("status").executes(function (ctx) {
                    var a = ddHubGetAnchor(ctx.source.server);
                    var has = ctx.source.server.persistentData.getBoolean(DD_HUB_DATA_KEY + "_ok");
                    ctx.source.sendSuccess(Text.gold("✦ Sảnh Lữ Khách: ").append(Text.white(
                        (has ? "Đã xây tại (" : "Mặc định spawn (") + a.x + ", " + a.y + ", " + a.z + ")"
                    )), false);
                    return 1;
                })
            )
            .then(
                Commands.literal("build")
                    .then(
                        Commands.literal("spawn").executes(function (ctx) {
                            var srv = ctx.source.server;
                            var sp = ddHubGetWorldSpawn(srv);
                            ddHubBuildStructure(srv, sp.x, sp.y, sp.z);
                            ctx.source.sendSuccess(Text.gold("✦ Đã dựng Sảnh Lữ Khách + 6 NPC tại Spawn (" + sp.x + ", " + sp.y + ", " + sp.z + ")!"), true);
                            return 1;
                        })
                    )
                    .then(
                        Commands.literal("here").executes(function (ctx) {
                            var p = ctx.source.player;
                            if (!p) {
                                ctx.source.sendFailure(Text.red("Lệnh này cần chạy trực tiếp trong game!"));
                                return 0;
                            }
                            var cx = Math.floor(Number(p.x));
                            var by = Math.floor(Number(p.y));
                            var cz = Math.floor(Number(p.z));
                            ddHubBuildStructure(ctx.source.server, cx, by, cz);
                            ctx.source.sendSuccess(Text.gold("✦ Đã dựng Sảnh Lữ Khách + 6 NPC tại (" + cx + ", " + by + ", " + cz + ")!"), true);
                            return 1;
                        })
                    )
            )
            .then(
                Commands.literal("npcs").executes(function (ctx) {
                    var srv = ctx.source.server;
                    var a = ddHubGetAnchor(srv);
                    ddHubSpawnNpcs(srv, a.x, a.y, a.z);
                    ctx.source.sendSuccess(Text.green("✦ Đã triệu hồi lại 6 NPC thương nhân tại Sảnh Lữ Khách (" + a.x + ", " + a.y + ", " + a.z + ")."), true);
                    return 1;
                })
            )
            .then(
                Commands.literal("remove_npcs").executes(function (ctx) {
                    ddHubRemoveNpcs(ctx.source.server);
                    ctx.source.sendSuccess(Text.yellow("✦ Đã gỡ bỏ 6 NPC Sảnh Lữ Khách (giữ nguyên kiến trúc & maid/pet)."), true);
                    return 1;
                })
            )
            .then(
                Commands.literal("protect")
                    .executes(function (ctx) {
                        var on = ddHubIsProtected(ctx.source.server);
                        ctx.source.sendSuccess(Text.gold("✦ Bảo hộ Đại Thánh Đường: ").append(Text.white(on ? "ĐANG BẬT (chỉ OP đặt/phá khối, chống nổ)" : "ĐANG TẮT")), false);
                        return 1;
                    })
                    .then(Commands.literal("on").executes(function (ctx) {
                        ctx.source.server.persistentData.putBoolean(DD_HUB_PROTECT_KEY, true);
                        ctx.source.sendSuccess(Text.green("✓ ĐÃ BẬT bảo hộ Đại Thánh Đường (chỉ OP được đặt/phá khối)."), true);
                        return 1;
                    }))
                    .then(Commands.literal("off").executes(function (ctx) {
                        ctx.source.server.persistentData.putBoolean(DD_HUB_PROTECT_KEY, false);
                        ctx.source.sendSuccess(Text.yellow("Đã TẮT bảo hộ Đại Thánh Đường."), true);
                        return 1;
                    }))
            )
            .then(
                Commands.literal("clear").executes(function (ctx) {
                    var srv = ctx.source.server;
                    var a = ddHubGetAnchor(srv);
                    ddHubClearStructure(srv, a.x, a.y, a.z);
                    ctx.source.sendSuccess(Text.yellow("✦ Đã xóa Sảnh Lữ Khách & 6 NPC tại (" + a.x + ", " + a.y + ", " + a.z + "), san phẳng thành bãi cỏ."), true);
                    return 1;
                })
            )
    );
});
