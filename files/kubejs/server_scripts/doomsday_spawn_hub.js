// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Kiến trúc "Sảnh Lữ Khách" ở Spawn + 5 NPC thương nhân theo cốt truyện (Easy NPC)
// Hoàn toàn xây dựng bằng lệnh fill/setblock gọn nhẹ (< 0.5s, 0 lag PikaMC), không phá hủy công trình khi chưa gọi lệnh.
//
// Lệnh OP:
//   /doomsday_hub build spawn    — Xây Sảnh Lữ Khách ngay tại World Spawn (-80, 64, 160 / spawn hiện tại)
//   /doomsday_hub build here     — Xây Sảnh Lữ Khách tại vị trí đang đứng (tâm quảng trường ở chân người chơi)
//   /doomsday_hub npcs           — Triệu hồi lại đúng 5 NPC thương nhân tại vị trí Sảnh Hội đã lưu
//   /doomsday_hub remove_npcs    — Gỡ bỏ riêng 5 NPC Sảnh Lữ Khách (không đụng maid/pet/NPC khác)
//   /doomsday_hub clear          — Xóa toàn bộ công trình + 5 NPC, san phẳng bãi cỏ tại y=0 (không tạo hố sâu)
//   /doomsday_hub status         — Xem tọa độ Sảnh Hội đã lưu và số NPC đang tồn tại

var DD_HUB_TAG = "doomsday_spawn_hub_npc";
var DD_HUB_DATA_KEY = "doomsday_hub_anchor";

function ddHubFill(server, cx, by, cz, x1, y1, z1, x2, y2, z2, block) {
    var cmd = "execute in minecraft:overworld run fill " +
        (cx + x1) + " " + (by + y1) + " " + (cz + z1) + " " +
        (cx + x2) + " " + (by + y2) + " " + (cz + z2) + " " + block;
    server.runCommandSilent(cmd);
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
        dx: -8, dy: 1, dz: 4,
        yaw: -90,
        mainHand: "dungeons_and_combat:crimson_blood_fire_katana",
        offHand: "dungeons_and_combat:blazing_shield",
        armor: ["minecraft:iron_boots", "minecraft:chainmail_leggings", "minecraft:iron_chestplate", null],
        greeting: "Lưỡi kiếm chưa từng cùn dù tro tàn phủ khắp đất trời. Ở đây có danh kiếm cổ đại, bí kíp chiến kỹ và quân lương thượng hạng cho trận đánh lớn.",
        loreTitle: "Ký Ức Của Kaelen",
        loreText: "Từ ngày Ấn Tín Bình Minh vỡ nát, sáu chúng ta thề không quỳ trước bất kỳ bạo chúa nào. Hãy cầm vũ khí vững vàng và trở về còn nguyên vẹn, chiến binh.",
        trades: [
            // [buyId, buyCount, sellId, sellCount, buyBId, buyBCount, sellTag]
            ["soulsweapons:chungus_emerald", 1, "farmersdelight:honey_glazed_ham", 2],
            ["soulsweapons:chungus_emerald", 1, "farmersdelight:roast_chicken", 2],
            ["soulsweapons:chungus_emerald", 2, "dungeons_and_combat:enchanted_fairy_dust_apple", 1],
            ["soulsweapons:chungus_emerald", 4, "minecraft:enchanted_golden_apple", 1],
            ["soulsweapons:chungus_emerald_block", 1, "cdmoveset:great_tachi", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 1, "fantasy_weapons:weapon_black_katana", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 2, "fantasy_weapons:weapon_dark_moon_greatsword", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 2, "lethality:exalted_oathblade", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 2, "terramity:yoru", 1, "soulsweapons:chungus_emerald", 4, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 3, "dungeons_and_combat:dragonsteel_fire_katana", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 3, "dungeons_and_combat:dragonsteel_ice_katana", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 3, "dungeons_and_combat:dragonsteel_lightning_katana", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald_block", 1, "epicfight:skillbook", 1, null, 0, "{skill:\"epicfight:parrying\"}"],
            ["soulsweapons:chungus_emerald_block", 2, "epicfight:skillbook", 1, null, 0, "{skill:\"sword_soaring:sword_soaring\"}"],
            ["soulsweapons:chungus_emerald_block", 3, "epicfight:skillbook", 1, null, 0, "{skill:\"wom:time_travel\"}"]
        ]
    },
    {
        id: "torin",
        entity: "easy_npc:humanoid_slim",
        variant: "BLACKSMITH_01",
        name: "Torin — Thợ Rèn Sảnh Cũ",
        color: "#D97A3C",
        dx: -8, dy: 1, dz: -4,
        yaw: -90,
        mainHand: "tdmweaponsreforged:molten_obsidian_hammer",
        offHand: "dungeons_and_combat:molten_dark_steel_ingot",
        armor: ["minecraft:leather_boots", "minecraft:leather_leggings", "minecraft:chainmail_chestplate", null],
        greeting: "Lò rèn vẫn cháy âm ỉ dưới lớp tro xám. Hợp kim hư không, quặng Etherium, khuôn rèn lẫn nguyên liệu Thần Hóa đều có cả — cứ mang đủ Chungus Emerald lại đây.",
        loreTitle: "Lời Thề Lò Rèn",
        loreText: "Búa nặng hơn núi nhưng lòng chiến binh còn nặng hơn. Ta rèn thép không phải để trưng bày, mà để giữ lấy mạng sống của cả đội trước bọn quái vật ngoài kia.",
        trades: [
            ["soulsweapons:chungus_emerald", 1, "dungeons_and_combat:silver_ingot", 4],
            ["soulsweapons:chungus_emerald", 1, "dungeons_and_combat:molten_dark_steel_ingot", 2],
            ["soulsweapons:chungus_emerald", 1, "soulsweapons:moonstone", 3],
            ["soulsweapons:chungus_emerald", 1, "soulsweapons:verglas", 2],
            ["soulsweapons:chungus_emerald", 1, "terramity:daemonium", 1],
            ["soulsweapons:chungus_emerald", 2, "terramity:iridium", 1],
            ["soulsweapons:chungus_emerald", 3, "terramity:nyxium", 1],
            ["soulsweapons:chungus_emerald", 4, "terramity:hellspec_alloy", 1],
            ["soulsweapons:chungus_emerald", 4, "terramity:void_alloy", 1],
            ["soulsweapons:chungus_emerald", 5, "enigmaticlegacy:etherium_ore", 1],
            ["soulsweapons:chungus_emerald", 6, "majruszsdifficulty:enderium_ingot", 1],
            ["soulsweapons:chungus_emerald_block", 1, "terramity:void_upgrade_smithing_template", 1],
            ["soulsweapons:chungus_emerald_block", 1, "majruszsdifficulty:enderium_upgrade_smithing_template", 1],
            ["soulsweapons:chungus_emerald", 3, "apotheosis:gem_dust", 4],
            ["soulsweapons:chungus_emerald", 5, "apotheosis:sigil_of_socketing", 1],
            ["soulsweapons:chungus_emerald_block", 1, "apotheosis:epic_material", 1],
            ["soulsweapons:chungus_emerald_block", 2, "apotheosis:mythic_material", 1]
        ]
    },
    {
        id: "lyra",
        entity: "easy_npc:humanoid_slim",
        variant: "MAGE_01",
        name: "Lyra — Pháp Sư Ánh Tím",
        color: "#C288FF",
        dx: 0, dy: 1, dz: -8,
        yaw: 0,
        mainHand: "irons_spellbooks:pyrium_staff",
        offHand: "irons_spellbooks:legendary_ink",
        armor: ["minecraft:leather_boots", null, null, null],
        greeting: "Mạch ma lực quanh Tế Đàn này vẫn chưa tắt hẳn. Cần tinh chất, mực cổ, ngọc nâng cấp hay cổ thư thì cứ chọn.",
        loreTitle: "Ánh Sáng Giữa Đêm Trường",
        loreText: "Đêm sau trận Swampjaw, cả đội ngồi bên đống than hồng thề sẽ không để bất kỳ ai gục lại. Ta giữ lại tro sáng này để soi đường cho chuyến đi cuối cùng tới trước Dead God.",
        trades: [
            ["soulsweapons:chungus_emerald", 1, "irons_spellbooks:arcane_essence", 3],
            ["soulsweapons:chungus_emerald", 1, "irons_spellbooks:common_ink", 1],
            ["soulsweapons:chungus_emerald", 2, "irons_spellbooks:uncommon_ink", 1],
            ["soulsweapons:chungus_emerald", 4, "irons_spellbooks:rare_ink", 1],
            ["soulsweapons:chungus_emerald", 6, "irons_spellbooks:epic_ink", 1],
            ["soulsweapons:chungus_emerald_block", 1, "irons_spellbooks:legendary_ink", 1],
            ["soulsweapons:chungus_emerald", 2, "irons_spellbooks:blank_rune", 2],
            ["soulsweapons:chungus_emerald", 2, "enigmaticlegacy:astral_dust", 6],
            ["soulsweapons:chungus_emerald", 3, "irons_spellbooks:ancient_knowledge_fragment", 1],
            ["soulsweapons:chungus_emerald", 3, "irons_spellbooks:divine_pearl", 1],
            ["soulsweapons:chungus_emerald", 3, "irons_spellbooks:blood_vial", 1],
            ["soulsweapons:chungus_emerald", 3, "irons_spellbooks:frozen_bone", 1],
            ["soulsweapons:chungus_emerald", 3, "irons_spellbooks:lightning_bottle", 1],
            ["soulsweapons:chungus_emerald", 3, "irons_spellbooks:cinder_essence", 1],
            ["soulsweapons:chungus_emerald", 6, "irons_spellbooks:mithril_ingot", 1],
            ["soulsweapons:chungus_emerald_block", 1, "irons_spellbooks:pyrium_ingot", 1],
            ["soulsweapons:chungus_emerald_block", 2, "irons_spellbooks:upgrade_orb", 1],
            ["soulsweapons:chungus_emerald_block", 2, "irons_spellbooks:diamond_spell_book", 1],
            ["soulsweapons:chungus_emerald_block", 2, "enigmaticlegacy:darkest_scroll", 1]
        ]
    },
    {
        id: "sera",
        entity: "easy_npc:humanoid_slim",
        variant: "ALEX",
        name: "Sera — Trinh Sát Bóng Bạc",
        color: "#7CE0E8",
        dx: 8, dy: 1, dz: -4,
        yaw: 90,
        mainHand: "immersive_aircraft:telescope",
        offHand: "waystones:warp_stone",
        armor: ["minecraft:leather_boots", "minecraft:leather_leggings", "minecraft:chainmail_chestplate", null],
        greeting: "Đường ra khỏi vùng đất chết chưa bao giờ dễ đi. Mang theo balo nâng cấp, phi cơ, bia dịch chuyển hay thú cưỡi thần thoại trước khi sương mù khép lại.",
        loreTitle: "Dấu Chân Trước Sương Mù",
        loreText: "Ta và Ren luôn chạy trước để mở đường và chặt đứt mũi công của bọn dị quái. Đừng để bị lạc giữa trời tro — mỗi cuộn Warp đều đáng giá hơn vàng.",
        trades: [
            ["minecraft:emerald", 3, "waystones:warp_scroll", 2],
            ["minecraft:emerald", 8, "waystones:waystone", 1],
            ["minecraft:emerald", 8, "waystones:warp_stone", 1],
            ["minecraft:emerald", 10, "naturescompass:naturescompass", 1],
            ["minecraft:emerald", 12, "explorerscompass:explorerscompass", 1],
            ["soulsweapons:chungus_emerald", 1, "travelersbackpack:standard", 1],
            ["soulsweapons:chungus_emerald", 2, "travelersbackpack:magnet_upgrade", 1],
            ["soulsweapons:chungus_emerald", 2, "travelersbackpack:feeding_upgrade", 1],
            ["soulsweapons:chungus_emerald", 2, "travelersbackpack:diamond_tier_upgrade", 1],
            ["soulsweapons:chungus_emerald", 4, "travelersbackpack:netherite_tier_upgrade", 1],
            ["soulsweapons:chungus_emerald", 3, "immersive_aircraft:gyrodyne", 1],
            ["soulsweapons:chungus_emerald", 6, "immersive_aircraft:airship", 1],
            ["soulsweapons:chungus_emerald_block", 1, "immersive_aircraft:biplane", 1, "soulsweapons:chungus_emerald", 4],
            ["soulsweapons:chungus_emerald_block", 1, "mythicmounts:summoning_staff", 1],
            ["soulsweapons:chungus_emerald_block", 2, "mythicmounts:direwolf_spawn_egg", 1],
            ["soulsweapons:chungus_emerald_block", 2, "mythicmounts:griffon_spawn_egg", 1]
        ]
    },
    {
        id: "ren",
        entity: "easy_npc:humanoid",
        variant: "PROFESSOR_01",
        name: "Ren — Thương Nhân Bóng Bạc",
        color: "#F5C242",
        dx: 8, dy: 1, dz: 4,
        yaw: 90,
        mainHand: "soulsweapons:chungus_emerald",
        offHand: "enigmaticdice:enigmatic_die",
        armor: ["minecraft:leather_boots", null, null, null],
        greeting: "Chà, lại còn sống mà mò về tới đây à? Mang Enigmatic Die hay Chungus Emerald lại đây — ta đổi tiền tệ, cổ vật, bùa hư không, thần dược Maid lẫn máy nghe nhạc!",
        loreTitle: "Chuyện Vặt Giữa Hai Trận Đánh",
        loreText: "Mọi người cứ bảo ta nói nhiều, nhưng không có tiếng cười và vài bản nhạc giữa những bức tường đá xám này thì ai chịu nổi cõi Tro Tàn mãi chứ?",
        trades: [
            ["enigmaticdice:enigmatic_die", 10, "soulsweapons:chungus_emerald", 1],
            ["soulsweapons:chungus_emerald", 9, "soulsweapons:chungus_emerald_block", 1],
            ["soulsweapons:chungus_emerald_block", 1, "soulsweapons:chungus_emerald", 9],
            ["soulsweapons:chungus_emerald", 2, "terramity:ruby", 2],
            ["soulsweapons:chungus_emerald", 2, "terramity:sapphire", 2],
            ["soulsweapons:chungus_emerald", 2, "terramity:topaz", 2],
            ["soulsweapons:chungus_emerald", 2, "terramity:onyx", 2],
            ["soulsweapons:chungus_emerald", 1, "terramity:red_gnome_hat_helmet", 1, null, 0, "{Damage:0}"],
            ["soulsweapons:chungus_emerald", 4, "terramity:ring_of_luck", 1],
            ["soulsweapons:chungus_emerald", 5, "voidtotem:totem_of_void_undying", 1],
            ["soulsweapons:chungus_emerald_block", 1, "artifacts:vampiric_glove", 1],
            ["soulsweapons:chungus_emerald_block", 2, "artifacts:everlasting_beef", 1],
            ["soulsweapons:chungus_emerald_block", 2, "relics:horse_flute", 1],
            ["soulsweapons:chungus_emerald_block", 1, "touhou_little_maid:ultramarine_orb_elixir", 1],
            ["minecraft:emerald", 5, "etched:blank_music_disc", 1],
            ["minecraft:emerald", 10, "etched:boombox", 1]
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

function ddHubBuildStructure(server, cx, by, cz) {
    // 1. Nền móng đá sâu 10 block chống lơ lửng trên sườn dốc + san phẳng không khí bên trong
    ddHubFill(server, cx, by, cz, -12, -10, -12, 12, -1, 12, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, -11, -1, -11, 11, -1, 11, "minecraft:cobbled_deepslate");
    ddHubFill(server, cx, by, cz, -12, 1, -12, 12, 17, 12, "minecraft:air");
    ddHubFill(server, cx, by, cz, -5, 1, 13, 5, 8, 16, "minecraft:air");

    // 2. Sàn đá họa tiết "Sảnh Lữ Khách" + thảm đỏ dẫn tới Tế Đàn
    ddHubFill(server, cx, by, cz, -11, 0, -11, 11, 0, 11, "minecraft:deepslate_tiles");
    ddHubFill(server, cx, by, cz, -9, 0, -9, 9, 0, 9, "minecraft:cracked_deepslate_bricks");
    ddHubFill(server, cx, by, cz, -4, 0, -4, 4, 0, 4, "minecraft:polished_deepslate");
    // Sàn gỗ riêng cho 5 gian hàng
    ddHubFill(server, cx, by, cz, -10, 0, 2, -6, 0, 7, "minecraft:spruce_planks");   // Kaelen
    ddHubFill(server, cx, by, cz, -10, 0, -7, -6, 0, -2, "minecraft:spruce_planks"); // Torin
    ddHubFill(server, cx, by, cz, -4, 0, -10, 4, 0, -6, "minecraft:polished_deepslate"); // Lyra
    ddHubFill(server, cx, by, cz, 6, 0, -7, 10, 0, -2, "minecraft:spruce_planks");   // Sera
    ddHubFill(server, cx, by, cz, 6, 0, 2, 10, 0, 7, "minecraft:spruce_planks");     // Ren
    // Lối thảm đỏ hoàng gia chữ thập
    ddHubFill(server, cx, by, cz, -1, 1, 3, 1, 1, 11, "minecraft:red_carpet");
    ddHubFill(server, cx, by, cz, -1, 1, -6, 1, 1, -3, "minecraft:red_carpet");
    ddHubFill(server, cx, by, cz, -5, 1, -1, -3, 1, 1, "minecraft:gray_carpet");
    ddHubFill(server, cx, by, cz, 3, 1, -1, 5, 1, 1, "minecraft:gray_carpet");
    // Bậc tam cấp lối vào phía Nam (+Z)
    ddHubFill(server, cx, by, cz, -4, 0, 12, 4, 0, 13, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -4, 0, 14, 4, 0, 14, "minecraft:deepslate_brick_stairs[facing=north]");

    // 3. Tường bao đá Gothic (x = ±11, z = ±11) cao 8 block
    ddHubFill(server, cx, by, cz, -11, 1, -11, 11, 8, -11, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, -11, 1, 11, 11, 8, 11, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, -11, 1, -11, -11, 8, 11, "minecraft:deepslate_bricks");
    ddHubFill(server, cx, by, cz, 11, 1, -11, 11, 8, 11, "minecraft:deepslate_bricks");
    // Viền chân tường & cổ tường
    ddHubFill(server, cx, by, cz, -11, 1, -11, 11, 1, -11, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -11, 8, -11, 11, 8, -11, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -11, 8, 11, 11, 8, 11, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, -11, 8, -11, -11, 8, 11, "minecraft:polished_deepslate");
    ddHubFill(server, cx, by, cz, 11, 8, -11, 11, 8, 11, "minecraft:polished_deepslate");

    // 4. Cổng vòm chính phía Nam (+Z)
    ddHubFill(server, cx, by, cz, -3, 1, 11, 3, 5, 11, "minecraft:air");
    ddHubFill(server, cx, by, cz, -2, 6, 11, 2, 6, 11, "minecraft:air");
    ddHubSet(server, cx, by, cz, -3, 5, 11, "minecraft:spruce_stairs[facing=east,half=top]");
    ddHubSet(server, cx, by, cz, 3, 5, 11, "minecraft:spruce_stairs[facing=west,half=top]");
    ddHubSet(server, cx, by, cz, -4, 1, 11, "minecraft:dark_oak_log");
    ddHubFill(server, cx, by, cz, -4, 1, 11, -4, 7, 11, "minecraft:dark_oak_log");
    ddHubFill(server, cx, by, cz, 4, 1, 11, 4, 7, 11, "minecraft:dark_oak_log");
    // Đài lửa canh cổng + cờ đỏ đen
    ddHubSet(server, cx, by, cz, -4, 1, 13, "minecraft:polished_deepslate");
    ddHubSet(server, cx, by, cz, -4, 2, 13, "minecraft:campfire");
    ddHubSet(server, cx, by, cz, 4, 1, 13, "minecraft:polished_deepslate");
    ddHubSet(server, cx, by, cz, 4, 2, 13, "minecraft:campfire");
    ddHubSet(server, cx, by, cz, -4, 4, 12, "minecraft:red_wall_banner[facing=south]");
    ddHubSet(server, cx, by, cz, 4, 4, 12, "minecraft:red_wall_banner[facing=south]");
    ddHubSet(server, cx, by, cz, -6, 4, 12, "minecraft:black_wall_banner[facing=south]");
    ddHubSet(server, cx, by, cz, 6, 4, 12, "minecraft:black_wall_banner[facing=south]");
    ddHubSet(server, cx, by, cz, 0, 7, 12, "minecraft:soul_lantern[hanging=true]");

    // 5. Bốn tháp góc Gothic (±11, ±11)
    var corners = [[-11, -11], [11, -11], [-11, 11], [11, 11]];
    for (var c = 0; c < corners.length; c++) {
        var cxOff = corners[c][0];
        var czOff = corners[c][1];
        ddHubFill(server, cx, by, cz, cxOff, 1, czOff, cxOff, 11, czOff, "minecraft:dark_oak_log");
        ddHubSet(server, cx, by, cz, cxOff, 12, czOff, "minecraft:polished_deepslate");
        ddHubSet(server, cx, by, cz, cxOff, 13, czOff, "minecraft:soul_lantern");
    }

    // Cột gỗ chống mái bên trong
    var pillars = [[-5, -5], [5, -5], [-5, 5], [5, 5]];
    for (var pl = 0; pl < pillars.length; pl++) {
        var pxOff = pillars[pl][0];
        var pzOff = pillars[pl][1];
        ddHubSet(server, cx, by, cz, pxOff, 1, pzOff, "minecraft:polished_deepslate");
        ddHubFill(server, cx, by, cz, pxOff, 2, pzOff, pxOff, 8, pzOff, "minecraft:stripped_spruce_log");
        ddHubSet(server, cx, by, cz, pxOff, 5, pzOff + (pzOff > 0 ? -1 : 1), "minecraft:lantern");
    }

    // 6. Cửa sổ chấn song hai bên Đông/Tây (x = ±11)
    var winZs = [-5, -4, -3, 3, 4, 5];
    for (var w = 0; w < winZs.length; w++) {
        var wz = winZs[w];
        ddHubFill(server, cx, by, cz, -11, 3, wz, -11, 5, wz, "minecraft:iron_bars");
        ddHubFill(server, cx, by, cz, 11, 3, wz, 11, 5, wz, "minecraft:iron_bars");
    }
    ddHubSet(server, cx, by, cz, -11, 6, -4, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, -11, 6, 4, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, 11, 6, -4, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, 11, 6, 4, "minecraft:lantern");

    // 7. Vòm kính huyền bí phía Bắc sau lưng Lyra (z = -11)
    ddHubFill(server, cx, by, cz, -2, 3, -11, 2, 6, -11, "minecraft:purple_stained_glass");
    ddHubSet(server, cx, by, cz, -3, 2, -11, "minecraft:crying_obsidian");
    ddHubSet(server, cx, by, cz, 3, 2, -11, "minecraft:crying_obsidian");
    ddHubSet(server, cx, by, cz, -3, 6, -11, "minecraft:crying_obsidian");
    ddHubSet(server, cx, by, cz, 3, 6, -11, "minecraft:crying_obsidian");
    ddHubSet(server, cx, by, cz, 0, 7, -11, "minecraft:amethyst_block");

    // 8. Mái dốc Gothic đối xứng Bắc–Nam + giếng trời ở chính giữa
    for (var step = 0; step <= 6; step++) {
        var ry = 8 + step;
        var rxOuter = 12 - step;
        ddHubFill(server, cx, by, cz, -rxOuter, ry, -12, -rxOuter, ry, 12, "minecraft:deepslate_tile_stairs[facing=east]");
        ddHubFill(server, cx, by, cz, rxOuter, ry, -12, rxOuter, ry, 12, "minecraft:deepslate_tile_stairs[facing=west]");
        // Nẹp tường hồi Bắc / Nam bằng gỗ vân sam + đá
        if (step > 0) {
            ddHubFill(server, cx, by, cz, -rxOuter + 1, ry, -11, rxOuter - 1, ry, -11, "minecraft:spruce_planks");
            ddHubFill(server, cx, by, cz, -rxOuter + 1, ry, 11, rxOuter - 1, ry, 11, "minecraft:spruce_planks");
        }
    }
    ddHubFill(server, cx, by, cz, -5, 14, -12, 5, 14, 12, "minecraft:deepslate_tiles");
    // Giếng trời lấy ánh sáng & không khí tro tàn xuống Tế Đàn trung tâm
    ddHubFill(server, cx, by, cz, -2, 14, -2, 2, 14, 2, "minecraft:gray_stained_glass");
    ddHubFill(server, cx, by, cz, -3, 15, -3, 3, 15, -3, "minecraft:deepslate_tile_wall");
    ddHubFill(server, cx, by, cz, -3, 15, 3, 3, 15, 3, "minecraft:deepslate_tile_wall");
    ddHubFill(server, cx, by, cz, -3, 15, -3, -3, 15, 3, "minecraft:deepslate_tile_wall");
    ddHubFill(server, cx, by, cz, 3, 15, -3, 3, 15, 3, "minecraft:deepslate_tile_wall");
    // 4 đèn chùm xích treo đối xứng
    var chs = [[-4, -4], [4, -4], [-4, 4], [4, 4]];
    for (var ch = 0; ch < chs.length; ch++) {
        ddHubFill(server, cx, by, cz, chs[ch][0], 10, chs[ch][1], chs[ch][0], 13, chs[ch][1], "minecraft:chain");
        ddHubSet(server, cx, by, cz, chs[ch][0], 9, chs[ch][1], "minecraft:soul_lantern[hanging=true]");
    }

    // 9. Tế Đàn Ấn Tín Bình Minh ở chính giữa sảnh (0, 0)
    ddHubFill(server, cx, by, cz, -2, 1, -2, 2, 1, 2, "minecraft:polished_deepslate_slab[type=bottom]");
    ddHubFill(server, cx, by, cz, -1, 1, -1, 1, 1, 1, "minecraft:polished_deepslate");
    ddHubSet(server, cx, by, cz, 0, 1, 0, "minecraft:gold_block");
    ddHubSet(server, cx, by, cz, 0, 2, 0, "minecraft:lodestone");
    ddHubSet(server, cx, by, cz, 0, 3, 0, "minecraft:soul_campfire");
    ddHubSet(server, cx, by, cz, -1, 2, -1, "minecraft:soul_lantern");
    ddHubSet(server, cx, by, cz, 1, 2, -1, "minecraft:soul_lantern");
    ddHubSet(server, cx, by, cz, -1, 2, 1, "minecraft:soul_lantern");
    ddHubSet(server, cx, by, cz, 1, 2, 1, "minecraft:soul_lantern");

    // 10. Nội thất 5 quầy hàng theo đúng từng nhân vật cốt truyện
    // Gian 1: Kaelen (Tây-Nam: -10..-6, z=2..7)
    ddHubFill(server, cx, by, cz, -6, 1, 2, -6, 1, 6, "minecraft:spruce_slab[type=top]");
    ddHubSet(server, cx, by, cz, -6, 1, 4, "minecraft:air"); // Lối giao tiếp chính giữa
    ddHubSet(server, cx, by, cz, -6, 1, 4, "minecraft:spruce_trapdoor[facing=east,open=false]");
    ddHubSet(server, cx, by, cz, -10, 1, 2, "minecraft:anvil");
    ddHubSet(server, cx, by, cz, -10, 1, 6, "minecraft:barrel");
    ddHubSet(server, cx, by, cz, -10, 2, 6, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, -6, 2, 2, "minecraft:red_banner");

    // Gian 2: Torin (Tây-Bắc: -10..-6, z=-7..-2)
    ddHubFill(server, cx, by, cz, -6, 1, -6, -6, 1, -2, "minecraft:polished_deepslate_slab[type=top]");
    ddHubSet(server, cx, by, cz, -6, 1, -4, "minecraft:spruce_trapdoor[facing=east,open=false]");
    ddHubSet(server, cx, by, cz, -10, 1, -6, "minecraft:blast_furnace[facing=east]");
    ddHubSet(server, cx, by, cz, -10, 1, -5, "minecraft:smithing_table");
    ddHubSet(server, cx, by, cz, -10, 1, -3, "minecraft:grindstone[face=floor,facing=east]");
    ddHubSet(server, cx, by, cz, -10, 1, -2, "minecraft:campfire");
    ddHubSet(server, cx, by, cz, -10, 2, -5, "minecraft:lantern");

    // Gian 3: Lyra (Bắc trung tâm: -4..4, z=-10..-6) — để thoáng tâm quầy để dễ click nói chuyện với Lyra
    ddHubFill(server, cx, by, cz, -3, 1, -6, 3, 1, -6, "minecraft:polished_deepslate_slab[type=top]");
    ddHubSet(server, cx, by, cz, 0, 1, -6, "minecraft:polished_deepslate_slab[type=bottom]");
    ddHubSet(server, cx, by, cz, -2, 1, -6, "minecraft:enchanting_table");
    ddHubSet(server, cx, by, cz, 2, 1, -6, "minecraft:enchanting_table");
    ddHubFill(server, cx, by, cz, -4, 1, -10, -3, 3, -10, "minecraft:bookshelf");
    ddHubFill(server, cx, by, cz, 3, 1, -10, 4, 3, -10, "minecraft:bookshelf");
    ddHubSet(server, cx, by, cz, -2, 1, -9, "minecraft:amethyst_block");
    ddHubSet(server, cx, by, cz, 2, 1, -9, "minecraft:amethyst_block");
    ddHubSet(server, cx, by, cz, -2, 2, -9, "minecraft:soul_lantern");
    ddHubSet(server, cx, by, cz, 2, 2, -9, "minecraft:brewing_stand");

    // Gian 4: Sera (Đông-Bắc: 6..10, z=-7..-2)
    ddHubFill(server, cx, by, cz, 6, 1, -6, 6, 1, -2, "minecraft:spruce_slab[type=top]");
    ddHubSet(server, cx, by, cz, 6, 1, -4, "minecraft:spruce_trapdoor[facing=west,open=false]");
    ddHubSet(server, cx, by, cz, 10, 1, -6, "minecraft:cartography_table");
    ddHubSet(server, cx, by, cz, 10, 1, -5, "minecraft:fletching_table");
    ddHubSet(server, cx, by, cz, 10, 1, -3, "minecraft:barrel");
    ddHubSet(server, cx, by, cz, 10, 2, -3, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, 6, 2, -6, "minecraft:cyan_banner");

    // Gian 5: Ren (Đông-Nam: 6..10, z=2..7)
    ddHubFill(server, cx, by, cz, 6, 1, 2, 6, 1, 6, "minecraft:spruce_slab[type=top]");
    ddHubSet(server, cx, by, cz, 6, 1, 4, "minecraft:spruce_trapdoor[facing=west,open=false]");
    ddHubSet(server, cx, by, cz, 10, 1, 2, "minecraft:gold_block");
    ddHubSet(server, cx, by, cz, 10, 2, 2, "minecraft:lantern");
    ddHubSet(server, cx, by, cz, 10, 1, 5, "minecraft:barrel");
    ddHubSet(server, cx, by, cz, 10, 1, 6, "minecraft:lectern[facing=west]");
    ddHubSet(server, cx, by, cz, 6, 2, 6, "minecraft:yellow_banner");

    // 11. Lưu tọa độ neo Sảnh Hội & triệu hồi 5 NPC
    server.persistentData.putInt(DD_HUB_DATA_KEY + "_x", cx);
    server.persistentData.putInt(DD_HUB_DATA_KEY + "_y", by);
    server.persistentData.putInt(DD_HUB_DATA_KEY + "_z", cz);
    server.persistentData.putBoolean(DD_HUB_DATA_KEY + "_ok", true);

    ddHubSpawnNpcs(server, cx, by, cz);
}

function ddHubClearStructure(server, cx, by, cz) {
    ddHubRemoveNpcs(server);
    // Xóa toàn bộ công trình trên mặt đất (tường, mái, tháp, cờ, đèn, bậc thang, đài lửa canh cổng)
    ddHubFill(server, cx, by, cz, -12, 1, -12, 12, 17, 15, "minecraft:air");
    // Xóa sàn đá & bậc tam cấp ở y=0, san phẳng bằng cỏ xanh để không để lại lỗ thủng trên nền móng
    ddHubFill(server, cx, by, cz, -12, 0, -12, 12, 0, 15, "minecraft:grass_block");
    // Đổi lớp móng nông dưới đất thành đá/đất tự nhiên (tránh lộ gạch deepslate nếu đào xuống)
    ddHubFill(server, cx, by, cz, -12, -2, -12, 12, -1, 12, "minecraft:dirt");
    ddHubFill(server, cx, by, cz, -12, -10, -12, 12, -3, 12, "minecraft:stone");
    // Xóa vật phẩm rơi ra từ đèn/cờ/thảm/cửa lật khi fill air
    server.runCommandSilent(
        "execute in minecraft:overworld positioned " + cx + " " + by + " " + cz +
        " run kill @e[type=item,distance=..22]"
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
                            ctx.source.sendSuccess(Text.gold("✦ Đã dựng Sảnh Lữ Khách + 5 NPC tại Spawn (" + sp.x + ", " + sp.y + ", " + sp.z + ")!"), true);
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
                            ctx.source.sendSuccess(Text.gold("✦ Đã dựng Sảnh Lữ Khách + 5 NPC tại (" + cx + ", " + by + ", " + cz + ")!"), true);
                            return 1;
                        })
                    )
            )
            .then(
                Commands.literal("npcs").executes(function (ctx) {
                    var srv = ctx.source.server;
                    var a = ddHubGetAnchor(srv);
                    ddHubSpawnNpcs(srv, a.x, a.y, a.z);
                    ctx.source.sendSuccess(Text.green("✦ Đã triệu hồi lại 5 NPC thương nhân tại Sảnh Lữ Khách (" + a.x + ", " + a.y + ", " + a.z + ")."), true);
                    return 1;
                })
            )
            .then(
                Commands.literal("remove_npcs").executes(function (ctx) {
                    ddHubRemoveNpcs(ctx.source.server);
                    ctx.source.sendSuccess(Text.yellow("✦ Đã gỡ bỏ 5 NPC Sảnh Lữ Khách (giữ nguyên kiến trúc & maid/pet)."), true);
                    return 1;
                })
            )
            .then(
                Commands.literal("clear").executes(function (ctx) {
                    var srv = ctx.source.server;
                    var a = ddHubGetAnchor(srv);
                    ddHubClearStructure(srv, a.x, a.y, a.z);
                    ctx.source.sendSuccess(Text.yellow("✦ Đã xóa Sảnh Lữ Khách & 5 NPC tại (" + a.x + ", " + a.y + ", " + a.z + "), san phẳng thành bãi cỏ."), true);
                    return 1;
                })
            )
    );
});
