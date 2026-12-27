// priority: 10
// Biên Niên Sử Tro Tàn — Hướng dẫn phím tắt trong game (/phim, /huongdan)
// + Bảng theo dõi nhiệm vụ Cốt Truyện Chính trên màn hình (bật/tắt bằng phím F8 hoặc /hud, /nhiemvu)

const HUD_IDS = [
    "dd_hud_bg",
    "dd_hud_top",
    "dd_hud_left",
    "dd_hud_stage",
    "dd_hud_title",
    "dd_hud_line1",
    "dd_hud_line2",
    "dd_hud_line3",
    "dd_hud_footer"
];

// Ánh xạ Entity ID -> Key cốt truyện để tự động cập nhật HUD ngay khi hạ boss
const BOSS_ENTITY_TO_KEY = {
    "meetyourfight:bellringer": "q02_bellringer",
    "meetyourfight:swampjaw": "q03_swampjaw",
    "dungeonnowloading:chaos_spawner": "q04_chaos_spawner",
    "irons_spellbooks:dead_king": "q05_dead_king",
    "graveyard:lich": "q06_lich",
    "minecells:concierge": "q15_concierge",
    "minecells:conjunctivius": "q16_conjunctivius",
    "terramity:gob": "q17_gob",
    "terramity:super_sniffer": "q18_super_sniffer",
    "minecraft:wither": "q20_wither",
    "terramity:trial_guardian": "q21_trial_guardian",
    "minecraft:ender_dragon": "q35_dragon",
    // Chặng 5A: Dungeons & Combat
    "dungeons_and_combat:pyro_knight": "q40_pyro_knight",
    "dungeons_and_combat:high_priest": "q41_high_priest",
    "dungeons_and_combat:sunleia": "q42_sunleia",
    "dungeons_and_combat:kamath": "q43_kamath",
    // Chặng 5B: Marium's Soulslike
    "soulsweapons:draugr_boss": "q46_old_champion",
    "soulsweapons:returning_knight": "q47_returning_knight",
    "soulsweapons:accursed_lord_boss": "q48_decaying_king",
    "soulsweapons:moonknight": "q49_moonknight",
    "soulsweapons:big_chungus": "q50_big_chungus",
    "soulsweapons:day_stalker": "q51_day_stalker",
    "soulsweapons:night_prowler": "q52_night_prowler",
    "soulsweapons:chaos_monarch": "q53_chaos_monarch",
    // Chặng 5C: Terramity III
    "terramity:enchanter_merlin": "q54_merlin",
    "terramity:sorceress_circe": "q55_circe",
    "terramity:gundalf": "q56_gundalf",
    "terramity:ultra_sniffer": "q57_ultra_sniffer",
    // Chặng 6: Macabre + Trùm Cuối
    "macabre:morphegor_split": "q59_morphegor",
    "macabre:valamon": "q60_valamon",
    "macabre:gomoria": "q61_gomoria",
    "macabre:baal": "q62_baal",
    "macabre:gargamaw": "q63_gargamaw",
    "macabre:dead_god": "q67_dead_god"
};

// Thứ tự các mốc tuyến chính dùng cho /hud sync <số>
const LINEAR_SYNC_KEYS = [
    "q01_start",          // 1
    "q02_bellringer",     // 2
    "q03_swampjaw",       // 3
    "q04_chaos_spawner",  // 4
    "q05_dead_king",      // 5
    "q06_lich",           // 6
    "q15_concierge",      // 7
    "q16_conjunctivius",  // 8
    "q17_gob",            // 9
    "q18_super_sniffer",  // 10
    "q20_wither",         // 11
    "q21_trial_guardian", // 12
    "q35_dragon",         // 13
    "q43_kamath",         // 14 (Khóa 5A)
    "q53_chaos_monarch",  // 15 (Khóa 5B)
    "q57_ultra_sniffer",  // 16 (Khóa 5C -> Mở Macabre)
    "q59_morphegor",      // 17
    "q60_valamon",        // 18
    "q61_gomoria",        // 19
    "q62_baal",           // 20
    "q63_gargamaw",       // 21
    "q67_dead_god"        // 22 (Phá đảo)
];

function getProgressMap(server) {
    const pdata = server.persistentData;
    if (!pdata.contains("doomsday_progress")) {
        pdata.put("doomsday_progress", {});
    }
    return pdata.getCompound("doomsday_progress");
}

function isDone(prog, key) {
    try {
        return prog.getBoolean(key);
    } catch (e) {
        return false;
    }
}

function markProgressKey(server, key) {
    const prog = getProgressMap(server);
    if (!isDone(prog, key)) {
        prog.putBoolean(key, true);
        // Nếu đã hạ boss đầu tiên thì tự tính xong q01_start
        if (key !== "q01_start") {
            prog.putBoolean("q01_start", true);
        }
        server.persistentData.put("doomsday_progress", prog);
        refreshAllPlayersHud(server);
    }
}

function sendActionbar(server, playerName, text, color) {
    try {
        const json = JSON.stringify({ text: text, color: color || "gold", bold: true });
        server.runCommandSilent(`title ${playerName} actionbar ${json}`);
    } catch (e) {}
}

// Export hook để doomsday_story.js gọi mỗi khi hoàn thành nhiệm vụ trên FTB Quests
global.doomsdayMarkScene = (server, sceneId) => {
    try {
        markProgressKey(server, sceneId);
    } catch (e) {}
};

function computeCurrentObjective(server) {
    const p = getProgressMap(server);

    const anyBossDone = isDone(p, "q02_bellringer") || isDone(p, "q03_swampjaw") || isDone(p, "q04_chaos_spawner");
    if (!isDone(p, "q01_start") && !anyBossDone) {
        return {
            accent: "#FFD4A017",
            stage: "CHẶNG 0 • KHỞI ĐẦU",
            title: "Lời Thức Tỉnh Giữa Tro Tàn",
            line1: "• Nhấn ] mở Sách Nhiệm Vụ",
            line2: "• Nhận La Bàn Cổ & đọc Chương I",
            line3: "• Gõ /phim để xem hướng dẫn nút"
        };
    }

    // Chặng 1: Overworld
    if (!isDone(p, "q02_bellringer")) {
        return {
            accent: "#FF55FF55",
            stage: "CHẶNG 1 • MẶT ĐẤT (1/5)",
            title: "Hạ Bellringer — Chuông Ma",
            line1: "• Chế Haunted Bell rồi chuột phải",
            line2: "• Đánh tại bãi đất trống cùng đội",
            line3: ""
        };
    }
    if (!isDone(p, "q03_swampjaw")) {
        return {
            accent: "#FF55FF55",
            stage: "CHẶNG 1 • MẶT ĐẤT (2/5)",
            title: "Hạ Swampjaw — Quái Thú Đầm Lầy",
            line1: "• Chế Fossil Bait rồi chuột phải",
            line2: "• Triệu hồi ở bãi trống / đầm lầy",
            line3: ""
        };
    }
    if (!isDone(p, "q04_chaos_spawner")) {
        return {
            accent: "#FF55FF55",
            stage: "CHẶNG 1 • MẶT ĐẤT (3/5)",
            title: "Phá Chaos Spawner — Mê Cung",
            line1: "• La bàn: dungeonnowloading:labyrinth",
            line2: "• Xuống phòng lõi bấm chuột phải",
            line3: ""
        };
    }
    if (!isDone(p, "q05_dead_king")) {
        return {
            accent: "#FF55FF55",
            stage: "CHẶNG 1 • MẶT ĐẤT (4/5)",
            title: "Hạ Dead King — Vua Pháp Sư",
            line1: "• La bàn: irons_spellbooks:catacombs",
            line2: "• Đánh xác vua ngồi trên ngai vàng",
            line3: ""
        };
    }
    if (!isDone(p, "q06_lich")) {
        return {
            accent: "#FF55FF55",
            stage: "CHẶNG 1 • MẶT ĐẤT (5/5)",
            title: "Hạ Corrupted Lich — Đảo Nghĩa Địa",
            line1: "• La bàn: graveyard:lich_prison",
            line2: "• 3 Bone Staff (ruins/dead_tree)",
            line3: "• + Vial of Blood (8/8) vào ban đêm"
        };
    }

    // Chặng 2: Minecells & Terramity I
    if (!isDone(p, "q15_concierge")) {
        return {
            accent: "#FF00AA00",
            stage: "CHẶNG 2 • MINECELLS (1/4)",
            title: "Hạ The Concierge — Cầu Đen",
            line1: "• La bàn: minecells:overworld_portal",
            line2: "• Prison→Promenade→Ramparts→Bridge",
            line3: "• Tránh cổng lỗi ở tọa độ 0, 0!"
        };
    }
    if (!isDone(p, "q16_conjunctivius")) {
        return {
            accent: "#FF00AA00",
            stage: "CHẶNG 2 • MINECELLS (2/4)",
            title: "Hạ Conjunctivius — Mở Nether",
            line1: "• Từ Prison xuống cổng Insufferable Crypt",
            line2: "• Diệt xúc tu phá khiên, lấy Stem Cell",
            line3: "• Hoàn thành để mở khóa cổng Nether!"
        };
    }
    if (!isDone(p, "q17_gob")) {
        return {
            accent: "#FF00AA00",
            stage: "CHẶNG 2 • TERRAMITY I (3/4)",
            title: "Hạ Gob — Giai Đoạn 1",
            line1: "• La bàn: terramity:court_of_gnomes",
            line2: "• Dùng Red Gnome Hat lên tượng vàng",
            line3: "• Lưu ý: Quái toàn server sẽ mạnh lên"
        };
    }
    if (!isDone(p, "q18_super_sniffer")) {
        return {
            accent: "#FF00AA00",
            stage: "CHẶNG 2 • TERRAMITY I (4/4)",
            title: "Hạ Super Sniffer — Cổ Thú Sét",
            line1: "• Đánh sét trực tiếp lên con Sniffer",
            line2: "• Khuyên dùng Lightning Staff",
            line3: "• Xong bước này sẽ mở Chương II"
        };
    }

    // Chặng 3: Nether & Trial Spire
    if (!isDone(p, "q20_wither")) {
        return {
            accent: "#FF55FFFF",
            stage: "CHẶNG 3 • ĐỊA NGỤC (1/2)",
            title: "Hạ The Wither — Mở The End",
            line1: "• Nether: gom 3 đầu Wither Skeleton",
            line2: "• Xếp 4 Soul Sand + 3 đầu triệu hồi",
            line3: "• Mở The End & kích hoạt Giai Đoạn 2"
        };
    }
    if (!isDone(p, "q21_trial_guardian")) {
        return {
            accent: "#FF55FFFF",
            stage: "CHẶNG 3 • THÁP THỬ THÁCH (2/2)",
            title: "Hạ Trial Guardian — Giai Đoạn 3",
            line1: "• Khuyên lên The Aether rèn đồ trước",
            line2: "• La bàn: terramity:trial_spire",
            line3: "• Xuống tầng hầm cắm Spire Key"
        };
    }

    // Chặng 4: The End
    if (!isDone(p, "q35_dragon")) {
        return {
            accent: "#FFAA55FF",
            stage: "CHẶNG 4 • THE END (1/1)",
            title: "Hạ Ender Dragon — Rồng Hư Không",
            line1: "• La bàn: minecraft:stronghold",
            line2: "• Lắp 12 Eye of Ender mở cổng The End",
            line3: "• Phá ổ khóa mở Tam Đại Chiến Dịch"
        };
    }

    // Chặng 5: Tam Đại Chiến Dịch (theo dõi song song 3 ổ khóa)
    const lockA = isDone(p, "q43_kamath");
    const lockB = isDone(p, "q53_chaos_monarch");
    const lockC = isDone(p, "q57_ultra_sniffer");
    if (!lockA || !lockB || !lockC) {
        const doneLocks = (lockA ? 1 : 0) + (lockB ? 1 : 0) + (lockC ? 1 : 0);

        let nextA = "✓ 5A: Xong Tứ Đại Chiến Thần";
        if (!lockA) {
            if (!isDone(p, "q40_pyro_knight")) nextA = "• 5A: Pyro Knight (Nether: blazing_fortress)";
            else if (!isDone(p, "q41_high_priest")) nextA = "• 5A: High Priest (Nether: the_church)";
            else if (!isDone(p, "q42_sunleia")) nextA = "• 5A: Sunleia (bấm Sunleia Light)";
            else nextA = "• 5A: Kamath (bấm Champion Brazier)";
        }

        let nextB = "✓ 5B: Xong Bát Đại Cô Vương";
        if (!lockB) {
            if (!isDone(p, "q46_old_champion")) nextB = "• 5B: Old Champion (champions_graves)";
            else if (!isDone(p, "q47_returning_knight")) nextB = "• 5B: Returning Knight (Lost Soul→Altar)";
            else if (!isDone(p, "q48_decaying_king")) nextB = "• 5B: Decaying King (Nether)";
            else if (!isDone(p, "q49_moonknight")) nextB = "• 5B: Fallen Icon (Old Moon Altar)";
            else if (!isDone(p, "q50_big_chungus")) nextB = "• 5B: Big Chungus (Overworld)";
            else if (!isDone(p, "q51_day_stalker") || !isDone(p, "q52_night_prowler")) nextB = "• 5B: Song Thần (ném Chaos Orb)";
            else nextB = "• 5B: Chaos Monarch (Pedestal)";
        }

        let nextC = "✓ 5C: Xong Đỉnh Cao Terramity";
        if (!lockC) {
            if (!isDone(p, "q54_merlin") || !isDone(p, "q55_circe")) nextC = "• 5C: Merlin & Circe (Chthonic)";
            else if (!isDone(p, "q56_gundalf")) nextC = "• 5C: Archmage Gundalf (hợp thể)";
            else nextC = "• 5C: Ultra Sniffer (sét lên Super)";
        }

        return {
            accent: "#FFFFAA00",
            stage: `CHẶNG 5 • TAM ĐẠI CHIẾN DỊCH (${doneLocks}/3)`,
            title: "Phá 3 ổ khóa mở cõi Macabre",
            line1: nextA,
            line2: nextB,
            line3: nextC
        };
    }

    // Chặng 6: Macabre + Trùm Cuối
    if (!isDone(p, "q59_morphegor")) {
        return {
            accent: "#FFFF5555",
            stage: "CHẶNG 6 • MACABRE (1/6)",
            title: "Hạ Morphegor — Chúa Tể Áo Ảnh",
            line1: "• Chuột phải Sacrificial Dirk 4 lần",
            line2: "• Biome: macabre:crawling_field",
            line3: "• Root of Infestation → tượng Morphegor"
        };
    }
    if (!isDone(p, "q60_valamon")) {
        return {
            accent: "#FFFF5555",
            stage: "CHẶNG 6 • MACABRE (2/6)",
            title: "Hạ Valamon — Đồ Tể Xác Thịt",
            line1: "• Biome: macabre:deathless_valley",
            line2: "• Dùng Root of Infestation lên tượng",
            line3: ""
        };
    }
    if (!isDone(p, "q61_gomoria")) {
        return {
            accent: "#FFFF5555",
            stage: "CHẶNG 6 • MACABRE (3/6)",
            title: "Hạ Gomoria — Tu Sĩ Huyết Nhục",
            line1: "• Biome: macabre:mortem_swamp",
            line2: "• Dùng Root of Infestation lên tượng",
            line3: ""
        };
    }
    if (!isDone(p, "q62_baal")) {
        return {
            accent: "#FFFF5555",
            stage: "CHẶNG 6 • MACABRE (4/6)",
            title: "Hạ Baal — Giai Đoạn Cuối",
            line1: "• Biome: macabre:teething_forest",
            line2: "• Dùng Root of Infestation lên tượng",
            line3: "• Hạ Baal sẽ mở Giai Đoạn Cuối!"
        };
    }
    if (!isDone(p, "q63_gargamaw")) {
        return {
            accent: "#FFFF5555",
            stage: "CHẶNG 6 • MACABRE (5/6)",
            title: "Hạ Gargamaw — Cơn Đói Vô Tận",
            line1: "• Biome: macabre:mountain_maw",
            line2: "• Dùng Root of Infestation lên tượng",
            line3: "• Chúa tể cuối cùng trước Trùm Cuối!"
        };
    }
    if (!isDone(p, "q67_dead_god")) {
        return {
            accent: "#FFFF2222",
            stage: "CHẶNG 6 • TRẬN CHIẾN CUỐI (6/6)",
            title: "Hạ Dead Soul — Trùm Cuối Ác Mộng",
            line1: "• Ghép Perturbation từ 5 trái tim boss",
            line2: "• Giữ đội hình không để cả nhóm gục!",
            line3: "• Đánh bại để giành lại bầu trời xanh"
        };
    }

    return {
        accent: "#FFFFD700",
        stage: "★ ASHFALL • BIÊN NIÊN SỬ TRO TÀN ★",
        title: "Bình Minh Sau Ngày Tận Thế",
        line1: "• Đã hoàn tất toàn bộ 6 chặng chính!",
        line2: "• Nhấn ] đọc Chương VI và Lời Kết",
        line3: "• Nhấn F8 để ẩn bảng nhiệm vụ này"
    };
}

var DD_SB_OBJ_NAME = "dd_hud";
var DD_SB_VIEW_TEAM = "dd_hud_view";
var DD_SB_LINE_KEYS = [
    "\u00a70\u00a7r",
    "\u00a71\u00a7r",
    "\u00a72\u00a7r",
    "\u00a73\u00a7r",
    "\u00a74\u00a7r",
    "\u00a75\u00a7r",
    "\u00a76\u00a7r",
    "\u00a77\u00a7r"
];
var DD_SB_LINE_TEAMS = [
    "dd_hud_l0",
    "dd_hud_l1",
    "dd_hud_l2",
    "dd_hud_l3",
    "dd_hud_l4",
    "dd_hud_l5",
    "dd_hud_l6",
    "dd_hud_l7"
];
var ddSbReady = false;
var ddSbLastSig = "";

function ddAccentToMcColor(hexStr) {
    var h = String(hexStr || "").toUpperCase();
    if (h.indexOf("FFD700") !== -1 || h.indexOf("FFAA00") !== -1 || h.indexOf("F5B") !== -1) return "gold";
    if (h.indexOf("55FF55") !== -1 || h.indexOf("4ADE80") !== -1 || h.indexOf("22C55E") !== -1) return "green";
    if (h.indexOf("55FFFF") !== -1 || h.indexOf("38BDF8") !== -1 || h.indexOf("00E5FF") !== -1) return "aqua";
    if (h.indexOf("FFFF55") !== -1 || h.indexOf("FACC15") !== -1) return "yellow";
    if (h.indexOf("FF55FF") !== -1 || h.indexOf("C084FC") !== -1 || h.indexOf("AA55FF") !== -1 || h.indexOf("A855F7") !== -1) return "light_purple";
    if (h.indexOf("FF5555") !== -1 || h.indexOf("EF4444") !== -1 || h.indexOf("F87171") !== -1) return "red";
    if (h.indexOf("AA0000") !== -1 || h.indexOf("DC2626") !== -1) return "dark_red";
    if (h.indexOf("00AA00") !== -1 || h.indexOf("15803D") !== -1) return "dark_green";
    return "gold";
}

function ddSbEnsureSetup(server) {
    if (!server) return null;
    var sb = null;
    try {
        sb = server.getScoreboard();
    } catch (sbErr0) {
        return null;
    }
    if (!sb) return null;

    if (!ddSbReady) {
        ddSbReady = true;
        try {
            server.runCommandSilent('scoreboard objectives add ' + DD_SB_OBJ_NAME + ' dummy {"text":"✦ NHIỆM VỤ CHÍNH ✦","color":"gold","bold":true}');
        } catch (e1) {}
        try {
            server.runCommandSilent("scoreboard objectives setdisplay sidebar.team.white " + DD_SB_OBJ_NAME);
        } catch (e2) {}
        try {
            server.runCommandSilent("team add " + DD_SB_VIEW_TEAM);
            server.runCommandSilent("team modify " + DD_SB_VIEW_TEAM + " color white");
        } catch (e3) {}
        for (var tIdx = 0; tIdx < DD_SB_LINE_TEAMS.length; tIdx++) {
            try {
                server.runCommandSilent("team add " + DD_SB_LINE_TEAMS[tIdx]);
            } catch (e4) {}
        }
    }

    var sbObj = null;
    try {
        sbObj = sb.getObjective(DD_SB_OBJ_NAME);
    } catch (e5) {
        try { sbObj = sb.m_83477_(DD_SB_OBJ_NAME); } catch (e6) {}
    }
    return { sb: sb, obj: sbObj };
}

function ddSbSetLineScore(sb, sbObj, entryKey, teamName, scoreVal) {
    // Gán entryKey (0px rộng) vào team tương ứng
    var teamObj = null;
    try {
        teamObj = sb.getPlayerTeam(teamName);
    } catch (tErr1) {
        try { teamObj = sb.m_83489_(teamName); } catch (tErr2) {}
    }
    if (teamObj) {
        try {
            sb.addPlayerToTeam(entryKey, teamObj);
        } catch (aErr1) {
            try { sb.m_6546_(entryKey, teamObj); } catch (aErr2) {}
        }
    }
    // Đặt điểm số để sắp xếp dòng từ trên xuống dưới
    var sc = null;
    try {
        sc = sb.getOrCreatePlayerScore(entryKey, sbObj);
    } catch (sErr1) {
        try { sc = sb.m_83471_(entryKey, sbObj); } catch (sErr2) {}
    }
    if (sc) {
        try {
            sc.setScore(scoreVal);
        } catch (svErr1) {
            try { sc.m_83402_(scoreVal); } catch (svErr2) {}
        }
    }
}

function ddSbResetLine(sb, sbObj, entryKey) {
    try {
        sb.resetPlayerScore(entryKey, sbObj);
    } catch (rErr1) {
        try { sb.m_83479_(entryKey, sbObj); } catch (rErr2) {}
    }
}

function ddSbUpdateContent(server, forceUpdate) {
    var ctx = ddSbEnsureSetup(server);
    if (!ctx || !ctx.sb || !ctx.obj) return;

    var cur = computeCurrentObjective(server);
    var sig = [cur.accent, cur.stage, cur.title, cur.line1, cur.line2, cur.line3].join("|");
    if (!forceUpdate && sig === ddSbLastSig) return;
    ddSbLastSig = sig;

    var accentColor = ddAccentToMcColor(cur.accent);
    var rows = [
        JSON.stringify({ text: "━━━━━━━━━━━━━━━━━━", color: "dark_gray" }),
        JSON.stringify({ text: String(cur.stage || ""), color: accentColor, bold: true }),
        JSON.stringify({ text: String(cur.title || ""), color: "white", bold: true }),
        JSON.stringify({ text: String(cur.line1 || ""), color: "gray" }),
        JSON.stringify({ text: String(cur.line2 || ""), color: "gray" })
    ];
    if (cur.line3 && String(cur.line3).length > 0) {
        rows.push(JSON.stringify({ text: String(cur.line3), color: "gray" }));
    }
    rows.push(JSON.stringify({ text: " ", color: "dark_gray" }));
    rows.push(JSON.stringify([
        { text: "/hud", color: "yellow" },
        { text: " ẩn | ", color: "dark_gray" },
        { text: "/phim", color: "aqua" },
        { text: " nút | ", color: "dark_gray" },
        { text: "]", color: "gold" },
        { text: " sách", color: "gray" }
    ]));

    var maxLines = DD_SB_LINE_KEYS.length;
    for (var i = 0; i < maxLines; i++) {
        if (i < rows.length) {
            server.runCommandSilent("team modify " + DD_SB_LINE_TEAMS[i] + " prefix " + rows[i]);
            ddSbSetLineScore(ctx.sb, ctx.obj, DD_SB_LINE_KEYS[i], DD_SB_LINE_TEAMS[i], rows.length - i);
        } else {
            ddSbResetLine(ctx.sb, ctx.obj, DD_SB_LINE_KEYS[i]);
        }
    }
}

function clearOldKubeJsPaint(player) {
    try {
        var removeObj = {};
        for (var k = 0; k < HUD_IDS.length; k++) {
            removeObj[HUD_IDS[k]] = { remove: true };
        }
        player.paint(removeObj);
    } catch (e) {}
}

function sendClientTopRightHud(player, server, hidden, mode) {
    try {
        var curObj = computeCurrentObjective(server);
        player.sendData("doomsday_hud_data", {
            stage: String(curObj.stage || ""),
            title: String(curObj.title || ""),
            line1: String(curObj.line1 || ""),
            line2: String(curObj.line2 || ""),
            line3: String(curObj.line3 || ""),
            accent: String(curObj.accent || "#FFFFD700"),
            hidden: Boolean(hidden),
            mode: String(mode || "topright")
        });
    } catch (e) {}
}

function getPlayerHudMode(player) {
    var m = String(player.persistentData.getString("doomsday_hud_mode") || "");
    if (m === "sidebar") return "sidebar";
    return "topright";
}

function clearPlayerHud(player, server) {
    clearOldKubeJsPaint(player);
    sendClientTopRightHud(player, server || player.server, true, "topright");
    try {
        var s = server || player.server;
        if (s) {
            s.runCommandSilent("team leave " + player.username);
        }
    } catch (e) {}
}

function renderPlayerHud(player, server) {
    clearOldKubeJsPaint(player);
    if (!server || !player) return;
    try {
        var isHidden = player.persistentData.getBoolean("doomsday_hud_hidden");
        var mode = getPlayerHudMode(player);

        if (isHidden) {
            server.runCommandSilent("team leave " + player.username);
            sendClientTopRightHud(player, server, true, mode);
            return;
        }

        if (mode === "sidebar") {
            ddSbUpdateContent(server, false);
            server.runCommandSilent("team join " + DD_SB_VIEW_TEAM + " " + player.username);
            sendClientTopRightHud(player, server, true, "sidebar");
        } else {
            // Chế độ mặc định: GÓC TRÊN BÊN PHẢI (Client Painter pixel chính xác)
            server.runCommandSilent("team leave " + player.username);
            sendClientTopRightHud(player, server, false, "topright");
        }
    } catch (e) {
        console.error("[DOOMSDAY-HUD] Render error: " + e);
    }
}

function refreshAllPlayersHud(server) {
    try {
        ddSbUpdateContent(server, true);
        server.players.forEach(function (p) {
            renderPlayerHud(p, server);
        });
    } catch (e) {}
}

function togglePlayerHud(player, server) {
    const hidden = !player.persistentData.getBoolean("doomsday_hud_hidden");
    player.persistentData.putBoolean("doomsday_hud_hidden", hidden);
    if (hidden) {
        clearPlayerHud(player, server);
        sendActionbar(server, player.username, "» Đã TẮT bảng nhiệm vụ cốt truyện (gõ /hud hoặc F8 để bật lại) «", "gray");
    } else {
        ddSbUpdateContent(server, true);
        renderPlayerHud(player, server);
        sendActionbar(server, player.username, "» Đã BẬT bảng nhiệm vụ góc trên bên phải [F8] «", "gold");
    }
}

function ddHudNormalizeEntityId(raw) {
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

function ddHudGetEntityId(ent) {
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
            try {
                const regCls = (typeof Java.tryLoadClass === "function")
                    ? Java.tryLoadClass("dev.latvian.mods.kubejs.registry.RegistryInfo")
                    : Java.loadClass("dev.latvian.mods.kubejs.registry.RegistryInfo");
                if (regCls && regCls.ENTITY_TYPE) {
                    const rl = regCls.ENTITY_TYPE.getId(et);
                    if (rl != null) {
                        const rs = String(rl);
                        if (rs && rs.indexOf(":") !== -1 && (rs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return rs;
                    }
                }
            } catch (e2) {}
            const normEt = ddHudNormalizeEntityId(rawEt);
            if (normEt && normEt.indexOf(":") !== -1) return normEt;
        }
    } catch (e3) {}
    try {
        return ddHudNormalizeEntityId(ent.type);
    } catch (e4) {}
    return "";
}

// ==============================================================================
// SỰ KIỆN: TỰ ĐỘNG CẬP NHẬT HUD KHI GIẾT BOSS, VÀO GAME, HOẶC NHẤN F8
// ==============================================================================
EntityEvents.death(event => {
    try {
        const entity = event.entity;
        if (!entity || !event.server) return;
        const typeId = ddHudGetEntityId(entity);
        const key = BOSS_ENTITY_TO_KEY[typeId];
        if (key) {
            markProgressKey(event.server, key);
        }
    } catch (e) {}
});

ServerEvents.loaded(function (event) {
    ddSbReady = false;
    ddSbLastSig = "";
    try {
        event.server.runCommandSilent("gamerule weightPenalty 0");
    } catch (e) {}
    try {
        ddSbUpdateContent(event.server, true);
    } catch (e) {}
});

PlayerEvents.loggedIn(event => {
    const player = event.player;
    const server = event.server;
    if (!player || !server) return;

    server.scheduleInTicks(25, () => {
        try {
            renderPlayerHud(player, server);
        } catch (e) {}
    });

    server.scheduleInTicks(80, () => {
        try {
            const pName = player.username;
            const tipJson = JSON.stringify([
                { text: "» ", color: "gold", bold: true },
                {
                    text: "[Xem Phím Tắt: /phim]",
                    color: "aqua",
                    bold: true,
                    clickEvent: { action: "run_command", value: "/phim" },
                    hoverEvent: { action: "show_text", value: "Bấm để mở hướng dẫn chi tiết các nút ngay trong chat" }
                },
                { text: "  |  ", color: "dark_gray" },
                {
                    text: "[Bật/Tắt HUD Nhiệm Vụ: F8 hoặc /hud]",
                    color: "yellow",
                    bold: true,
                    clickEvent: { action: "run_command", value: "/hud" },
                    hoverEvent: { action: "show_text", value: "Bấm hoặc nhấn phím F8 để bật / tắt bảng nhiệm vụ trên màn hình" }
                },
                { text: " «", color: "gold", bold: true }
            ]);
            server.runCommandSilent(`tellraw ${pName} ${tipJson}`);
        } catch (e) {}
    });
});

NetworkEvents.dataReceived("doomsday_toggle_hud", event => {
    try {
        if (event.player && event.server) {
            togglePlayerHud(event.player, event.server);
        }
    } catch (e) {}
});

// ==============================================================================
// HƯỚNG DẪN CHI TIẾT PHÍM TẮT NGAY TRONG GAME (/phim & /huongdan)
// ==============================================================================
const GUIDE_PAGES = {
    1: {
        title: "TRANG 1/4: DI CHUYỂN & CHIẾN ĐẤU (EPIC FIGHT)",
        rows: [
            ["F8 / /hud", "Bật hoặc tắt bảng nhiệm vụ cốt truyện trên màn hình"],
            ["/phim", "Mở nhanh bảng hướng dẫn chi tiết phím tắt này"],
            ["W / A / S / D", "Di chuyển  |  Space: Nhảy  |  Shift: Ngồi  |  Ctrl: Chạy"],
            ["E / Q / F", "Mở túi đồ / Vứt đồ / Đổi tay phụ"],
            ["Chuột Trái", "Tấn công / Phá khối"],
            ["Chuột Phải", "Dùng vật phẩm / Đỡ đòn (Guard)"],
            ["Chuột Giữa", "Khóa mục tiêu khi đánh quái (Lock-on)"],
            ["Ctrl + Chuột Giữa", "Sắp xếp nhanh túi đồ / rương"],
            ["` (dấu huyền)", "Chuyển chế độ Chiến đấu / Đào khoáng Epic Fight"],
            ["R / G / X", "Lộn nhào né đòn / Tuyệt kỹ vũ khí / Kết liễu"],
            ["Alt + Space", "Kỹ năng cơ động  |  Mũi tên Trái/Phải: Đổi mục tiêu"],
            ["N / [ / Alt + I", "Bảng Kỹ Năng / Trang bị kỹ năng / Giữ xem Tuyệt Kỹ"]
        ]
    },
    2: {
        title: "TRANG 2/4: GIAO DIỆN, BẢN ĐỒ & CO-OP",
        rows: [
            ["]", "Mở Sách Nhiệm Vụ & Tiểu Thuyết (FTB Quests)"],
            ["F8 hoặc /hud", "Bật / tắt bảng nhiệm vụ cốt truyện chính góc trên phải"],
            ["M / .", "Mở bản đồ lớn Xaero / Đánh dấu vị trí cho đồng đội"],
            ["Ctrl + P / /tpa", "Lập đội & Claim đất / Dịch chuyển tới đồng đội"],
            ["I", "Cài đặt và nói chuyện Voice Chat"],
            ["B / Alt + B", "Mở Ba lô Traveler's Backpack / Đổi nhanh công cụ"],
            ["' (nháy đơn)", "Mở kho đồ Tom's Simple Storage từ xa"],
            ["C / K / F5", "Phóng to tầm nhìn / Bật tắt Shader / Đổi góc nhìn"],
            ["O / Alt + F", "Đổi vai camera góc nhìn thứ 3 / Xoay camera tự do"],
            ["T / Alt + T", "Mở khung chat / Thùng rác xóa nhanh trong túi"],
            ["Shift + R", "Đổi hàng nhanh với dân làng"],
            ["Ctrl + R / U / O", "Công thức JEI / Công dụng JEI / Ẩn hiện bảng JEI"],
            ["Alt + A", "Ghim vật phẩm yêu thích trên JEI"]
        ]
    },
    3: {
        title: "TRANG 3/4: PHÉP THUẬT, VŨ KHÍ & KỸ NĂNG ĐẶC BIỆT",
        rows: [
            ["V / Z / Left Alt", "Iron's Spells: Thi triển / Vòng phép / Giữ + cuộn đổi phép"],
            ["H / Ctrl + V", "Terramity: Kỹ năng chủ động / Lướt Dash"],
            ["Ctrl + X / Ctrl + C", "Terramity: Hiệu ứng bộ giáp / Dậm đất Slam"],
            ["Alt + Chuột Phải/Trái", "Terramity: Bắn súng / Chém kỹ năng kiếm"],
            ["Y / Alt + Y", "SoulsWeapons: Đổi dạng vũ khí / Kỹ năng vũ khí"],
            ["Alt + H / R / N", "SoulsWeapons: Tia ánh trăng / Freyr Sword / Gọi lại vũ khí"],
            ["Shift + V", "SoulsWeapons: Thu thập linh hồn Soul Reaper"],
            ["Mouse 4 / Mouse 5", "Chiêu thức đặc biệt vũ khí Epic Fight Nightfall (EFN)"],
            ["Alt + G / V / 1-2-3", "Nightfall Arts / Phân thân / Đổi thế Yamato"],
            ["Shift + Space / Ctrl + W", "Ngự kiếm: Cất cánh bay / Tăng tốc bay"],
            ["Ctrl + Chuột Phải / -", "Ngự kiếm: Kiếm kỹ trên không / Đổi chế độ bay"],
            ["Ctrl + M / Ctrl + Y", "Mahou Tsukai: Vẽ vòng phép / Đổi Mystic Code"]
        ]
    },
    4: {
        title: "TRANG 4/4: PHỤ KIỆN, TRANG BỊ & MẸO CO-OP",
        rows: [
            ["; / \\", "Mở ô phụ kiện The Aether / Nhẫn Ender Ring"],
            ["U / Alt + L / Alt + K", "Kỹ năng Spellstone / Kỹ năng Relics / Nghiên cứu Relic"],
            ["Numpad 1 → 9", "9 ô kỹ năng mắt Macabre"],
            ["Numpad 0 / Alt + J", "Bật tắt bảng thông tin Jade / Xem chi tiết Jade"],
            ["Ctrl + 1 → 4", "Kỹ năng trang bị Legendary Monsters"],
            ["Ctrl + 5 → 9", "Kỹ năng Aether / Deep Aether / Endergetic"],
            ["Alt + Tab / Alt + C", "So sánh trang bị Tooltip / Vác khối & mob Carry On"],
            ["Shift + Mũi tên", "Căn chỉnh vị trí camera  |  Page Up/Down: Nâng hạ"],
            ["Mẹo Co-op", "Bấm icon FTB Teams (góc trên trái túi) lập đội 1 lần duy nhất"],
            ["Chia sẻ Boss", "Đã chung đội thì 1 người giết boss là cả team hoàn thành!"]
        ]
    }
};

function sendGuidePage(server, playerName, pageNum) {
    const page = GUIDE_PAGES[pageNum];
    if (!page) return;

    const header = JSON.stringify([
        { text: "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" },
        { text: "✦ HƯỚNG DẪN PHÍM TẮT ASHFALL ✦\n", color: "gold", bold: true },
        { text: "  " + page.title, color: "yellow", bold: true }
    ]);
    server.runCommandSilent(`tellraw ${playerName} ${header}`);

    page.rows.forEach(row => {
        const line = JSON.stringify([
            { text: "  [", color: "dark_gray" },
            { text: row[0], color: "aqua", bold: true },
            { text: "] ", color: "dark_gray" },
            { text: row[1], color: "white" }
        ]);
        server.runCommandSilent(`tellraw ${playerName} ${line}`);
    });

    const nav = [
        { text: "\n  Chọn trang: ", color: "gray" }
    ];
    for (let i = 1; i <= 4; i++) {
        nav.push({
            text: i === pageNum ? `[Trang ${i}] ` : `[Trang ${i}] `,
            color: i === pageNum ? "gold" : "green",
            bold: i === pageNum,
            underlined: i !== pageNum,
            clickEvent: { action: "run_command", value: `/phim ${i}` },
            hoverEvent: { action: "show_text", value: `Bấm để xem Trang ${i}/4` }
        });
    }
    nav.push({
        text: "[Bật/Tắt HUD]",
        color: "light_purple",
        bold: true,
        clickEvent: { action: "run_command", value: "/hud" },
        hoverEvent: { action: "show_text", value: "Bật hoặc tắt bảng nhiệm vụ cốt truyện chính (phím F8)" }
    });
    nav.push({ text: "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" });

    server.runCommandSilent(`tellraw ${playerName} ${JSON.stringify(nav)}`);
}

// ==============================================================================
// ĐĂNG KÝ LỆNH: /phim, /huongdan, /hud, /nhiemvu
// ==============================================================================
ServerEvents.commandRegistry(event => {
    const { commands: Commands, arguments: Arguments } = event;

    function buildGuideCmd(name) {
        return Commands.literal(name)
            .executes(ctx => {
                const p = ctx.source.player;
                if (!p) return 0;
                sendGuidePage(ctx.source.server, p.username, 1);
                return 1;
            })
            .then(
                Commands.argument("trang", Arguments.STRING.create(event))
                    .executes(ctx => {
                        const p = ctx.source.player;
                        if (!p) return 0;
                        const arg = String(Arguments.STRING.getResult(ctx, "trang")).toLowerCase();
                        if (arg === "all" || arg === "tatca") {
                            for (let i = 1; i <= 4; i++) {
                                sendGuidePage(ctx.source.server, p.username, i);
                            }
                            return 1;
                        }
                        const num = parseInt(arg, 10);
                        if (num >= 1 && num <= 4) {
                            sendGuidePage(ctx.source.server, p.username, num);
                            return 1;
                        }
                        sendGuidePage(ctx.source.server, p.username, 1);
                        return 1;
                    })
            );
    }

    event.register(buildGuideCmd("phim"));
    event.register(buildGuideCmd("huongdan"));

    function buildHudCmd(name) {
        return Commands.literal(name)
            .executes(ctx => {
                const p = ctx.source.player;
                if (!p) return 0;
                togglePlayerHud(p, ctx.source.server);
                return 1;
            })
            .then(Commands.literal("on").executes(ctx => {
                const p = ctx.source.player;
                if (!p) return 0;
                p.persistentData.putBoolean("doomsday_hud_hidden", false);
                renderPlayerHud(p, ctx.source.server);
                sendActionbar(ctx.source.server, p.username, "» Đã BẬT bảng nhiệm vụ cốt truyện chính [F8] «", "gold");
                return 1;
            }))
            .then(Commands.literal("off").executes(ctx => {
                const p = ctx.source.player;
                if (!p) return 0;
                p.persistentData.putBoolean("doomsday_hud_hidden", true);
                clearPlayerHud(p, ctx.source.server);
                sendActionbar(ctx.source.server, p.username, "» Đã TẮT bảng nhiệm vụ cốt truyện [F8] «", "gray");
                return 1;
            }))
            .then(Commands.literal("topright").executes(ctx => {
                const p = ctx.source.player;
                if (!p) return 0;
                p.persistentData.putString("doomsday_hud_mode", "topright");
                p.persistentData.putBoolean("doomsday_hud_hidden", false);
                renderPlayerHud(p, ctx.source.server);
                sendActionbar(ctx.source.server, p.username, "» Đã chuyển HUD về GÓC TRÊN BÊN PHẢI «", "gold");
                return 1;
            }))
            .then(Commands.literal("sidebar").executes(ctx => {
                const p = ctx.source.player;
                if (!p) return 0;
                p.persistentData.putString("doomsday_hud_mode", "sidebar");
                p.persistentData.putBoolean("doomsday_hud_hidden", false);
                renderPlayerHud(p, ctx.source.server);
                sendActionbar(ctx.source.server, p.username, "» Đã chuyển HUD sang bảng Scoreboard Sidebar «", "gold");
                return 1;
            }))
            .then(
                Commands.literal("reset")
                    .requires(src => src.hasPermission(2))
                    .executes(ctx => {
                        const srv = ctx.source.server;
                        srv.persistentData.remove("doomsday_progress");
                        srv.persistentData.remove("doomsday_played_scenes");
                        getProgressMap(srv);
                        refreshAllPlayersHud(srv);
                        if (ctx.source.player) {
                            ctx.source.player.tell("§aĐã đặt lại tiến độ HUD nhiệm vụ về Chặng 0.");
                        }
                        return 1;
                    })
            )
            .then(
                Commands.literal("sync")
                    .requires(src => src.hasPermission(2))
                    .then(
                        Commands.argument("buoc", Arguments.INTEGER.create(event))
                            .executes(ctx => {
                                const srv = ctx.source.server;
                                const step = Arguments.INTEGER.getResult(ctx, "buoc");
                                srv.persistentData.remove("doomsday_progress");
                                const prog = getProgressMap(srv);
                                const limit = Math.max(0, Math.min(step, LINEAR_SYNC_KEYS.length));
                                for (let i = 0; i < limit; i++) {
                                    prog.putBoolean(LINEAR_SYNC_KEYS[i], true);
                                }
                                srv.persistentData.put("doomsday_progress", prog);
                                refreshAllPlayersHud(srv);
                                if (ctx.source.player) {
                                    ctx.source.player.tell(`§aĐã đồng bộ HUD cốt truyện tới mốc ${limit}/${LINEAR_SYNC_KEYS.length}.`);
                                }
                                return 1;
                            })
                    )
            );
    }

    event.register(buildHudCmd("hud"));
    event.register(buildHudCmd("nhiemvu"));

    // Lệnh /nhac — Nghe thử nhanh 7 bản nhạc nền chính thức (full bài) ngay trong game
    const OST_LIST = [
        ["alicia", "alicia", "Menu & Overworld #1: Alicia (2:50)"],
        ["oldpath", "whispers_of_the_old_path", "Overworld #2 & Aether: Whispers of the Old Path (3:26)"],
        ["voyage", "luminous_voyage", "Overworld #3 & Aether: Luminous Voyage (3:47)"],
        ["windborne", "windborne_journey", "Overworld #4 & Aether: Windborne Journey (3:10)"],
        ["minstrel", "wandering_minstrel", "Overworld #5: Wandering Minstrel (3:00)"],
        ["zoltraak", "zoltraak", "Overworld #6 & Boss / Nether / End / Macabre: Zoltraak (2:21)"],
        ["curvent", "the_curvent_path", "Overworld #7 & Aether: The Curvent Path (3:00)"]
    ];

    function showMusicMenu(server, pName) {
        var curPref = (typeof global.ddGetMusicPref === "function") ? global.ddGetMusicPref(pName) : { mode: "auto", trackId: "", label: "" };
        var statusText = "Tự động xoay tua mỗi 20 phút";
        var statusColor = "green";
        if (curPref.mode === "loop" && curPref.label) {
            statusText = "Đang lặp liên tục: " + curPref.label;
            statusColor = "light_purple";
        } else if (curPref.mode === "off") {
            statusText = "Đã tắt nhạc nền";
            statusColor = "red";
        }
        const parts = [
            { text: "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" },
            { text: "♫ NHẠC NỀN BIÊN NIÊN SỬ TRO TÀN ♫\n", color: "gold", bold: true },
            { text: "  Trạng thái: ", color: "gray" },
            { text: statusText + "\n", color: statusColor, bold: true }
        ];
        OST_LIST.forEach(item => {
            var isLoopingThis = (curPref.mode === "loop" && curPref.trackId === item[1]);
            parts.push({
                text: `  ▶ [${item[2]}] `,
                color: isLoopingThis ? "light_purple" : "aqua",
                clickEvent: { action: "run_command", value: `/nhac ${item[0]}` },
                hoverEvent: { action: "show_text", value: `Phát 1 lần: ${item[2]}` }
            });
            parts.push({
                text: isLoopingThis ? "[Đang lặp]\n" : "[↻ Lặp]\n",
                color: isLoopingThis ? "green" : "yellow",
                bold: isLoopingThis,
                clickEvent: { action: "run_command", value: `/nhac loop ${item[0]}` },
                hoverEvent: { action: "show_text", value: `Lặp vô tận: ${item[2]}` }
            });
        });
        parts.push({
            text: "  ✦ [Phát ngẫu nhiên]  ",
            color: "yellow",
            bold: true,
            clickEvent: { action: "run_command", value: "/nhac random" },
            hoverEvent: { action: "show_text", value: "Chọn ngẫu nhiên 1 bài và bật lại xoay tua" }
        });
        parts.push({
            text: "↻ [Tự động]\n",
            color: "green",
            bold: true,
            clickEvent: { action: "run_command", value: "/nhac auto" },
            hoverEvent: { action: "show_text", value: "Bật lại xoay tua ngẫu nhiên mỗi 20 phút" }
        });
        parts.push({
            text: "  ■ [Tắt nhạc đang phát]\n",
            color: "red",
            bold: true,
            clickEvent: { action: "run_command", value: "/nhac stop" },
            hoverEvent: { action: "show_text", value: "Dừng nhạc và tắt tự động phát cho tới khi bật lại" }
        });
        parts.push({ text: "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" });
        server.runCommandSilent(`tellraw ${pName} ${JSON.stringify(parts)}`);
    }

    function playOstForPlayer(ostSrv, player, trackTuple, wantLoop) {
        if (typeof global.ddSetMusicPref === "function") {
            global.ddSetMusicPref(player.username, wantLoop ? "loop" : "auto", trackTuple[1], trackTuple[2]);
        }
        player.sendData("doomsday_play_music", { track: trackTuple[1], label: trackTuple[2], loop: wantLoop ? true : false });
        if (wantLoop) {
            sendActionbar(ostSrv, player.username, `↻ Lặp liên tục: ${trackTuple[2]}`, "light_purple");
        } else {
            sendActionbar(ostSrv, player.username, `♫ Đang phát: ${trackTuple[2]}`, "gold");
        }
    }

    function handleMusicCmd(ostSrv, p, arg1Raw, arg2Raw) {
        var a1 = String(arg1Raw || "").toLowerCase();
        var a2 = String(arg2Raw || "").toLowerCase();

        if (a1 === "stop" || a1 === "tat" || a1 === "off") {
            if (typeof global.ddSetMusicPref === "function") {
                global.ddSetMusicPref(p.username, "off", "", "");
            }
            p.sendData("doomsday_stop_music", {});
            sendActionbar(ostSrv, p.username, "■ Đã tắt nhạc nền (gõ /nhac auto để bật lại)", "gray");
            return 1;
        }
        if (a1 === "auto" || a1 === "bat" || a1 === "on") {
            var autoIdx = Math.floor(Math.random() * OST_LIST.length);
            var autoTrack = OST_LIST[autoIdx];
            playOstForPlayer(ostSrv, p, autoTrack, false);
            sendActionbar(ostSrv, p.username, `↻ Đã bật xoay tua tự động — ${autoTrack[2]}`, "green");
            return 1;
        }
        if (a1 === "random" || a1 === "ngaunhien") {
            var ostRandIdx = Math.floor(Math.random() * OST_LIST.length);
            var ostRand = OST_LIST[ostRandIdx];
            playOstForPlayer(ostSrv, p, ostRand, false);
            return 1;
        }
        if ((a1 === "loop" || a1 === "lap") && a2) {
            var foundLoop = OST_LIST.find(function (it) { return it[0] === a2; });
            if (!foundLoop) {
                showMusicMenu(ostSrv, p.username);
                return 1;
            }
            playOstForPlayer(ostSrv, p, foundLoop, true);
            return 1;
        }
        var foundMain = OST_LIST.find(function (it) { return it[0] === a1; });
        if (!foundMain) {
            showMusicMenu(ostSrv, p.username);
            return 1;
        }
        var isLoopArg = (a2 === "loop" || a2 === "lap");
        playOstForPlayer(ostSrv, p, foundMain, isLoopArg);
        return 1;
    }

    event.register(
        Commands.literal("nhac")
            .executes(ctx => {
                const p = ctx.source.player;
                if (!p) return 0;
                showMusicMenu(ctx.source.server, p.username);
                return 1;
            })
            .then(
                Commands.argument("bai", Arguments.STRING.create(event))
                    .executes(ctx => {
                        const p = ctx.source.player;
                        if (!p) return 0;
                        return handleMusicCmd(ctx.source.server, p, Arguments.STRING.getResult(ctx, "bai"), "");
                    })
                    .then(
                        Commands.argument("chedo", Arguments.STRING.create(event))
                            .executes(ctx => {
                                const p = ctx.source.player;
                                if (!p) return 0;
                                return handleMusicCmd(
                                    ctx.source.server,
                                    p,
                                    Arguments.STRING.getResult(ctx, "bai"),
                                    Arguments.STRING.getResult(ctx, "chedo")
                                );
                            })
                    )
            )
    );
});
