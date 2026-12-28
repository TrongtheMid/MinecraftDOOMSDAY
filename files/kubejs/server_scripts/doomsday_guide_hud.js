// priority: 10
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Hướng dẫn phím tắt trong game (/phim, /huongdan)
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

// Phiên bản cốt truyện (nâng lên 2 => tự động reset tiến độ cốt truyện cũ 1 lần duy nhất cho Biên Niên Sử Lục Giới!)
const DD_STORY_VER = 2;

// Ánh xạ Entity ID -> Key cốt truyện 7 Khu Vực Thế Giới để tự động cập nhật HUD ngay khi hạ boss
const BOSS_ENTITY_TO_KEY = {
    // Khu Vực I: Overworld
    "meetyourfight:bellringer": "w1_bellringer",
    "meetyourfight:swampjaw": "w1_swampjaw",
    "dungeonnowloading:chaos_spawner": "w1_chaos_spawner",
    "irons_spellbooks:dead_king": "w1_dead_king",
    "graveyard:lich": "w1_lich",
    "terramity:gob": "w1_gob",
    "terramity:super_sniffer": "w1_super_sniffer",
    // Khu Vực II: Mine Cells
    "minecells:concierge": "w2_concierge",
    "minecells:conjunctivius": "w2_conjunctivius",
    // Khu Vực III: The Nether
    "minecraft:wither": "w3_wither",
    "irons_spellbooks:fire_boss": "w3_fire_boss",
    "soulsweapons:accursed_lord_boss": "w3_decaying_king",
    "terramity:enchanter_merlin": "w3_merlin",
    "terramity:sorceress_circe": "w3_circe",
    "terramity:gundalf": "w3_gundalf",
    // Khu Vực IV: The Aether
    "aether:slider": "w4_slider",
    "aether:valkyrie_queen": "w4_valkyrie",
    "aether:sun_spirit": "w4_sun_spirit",
    "aether_dragon:aetherdragon": "w4_aether_dragon",
    // Khu Vực V: The End
    "terramity:trial_guardian": "w5_trial_guardian",
    "minecraft:ender_dragon": "w5_ender_dragon",
    // Khu Vực VI: Đại Lục Thức Tỉnh
    "dungeons_and_combat:sunleia": "w6_sunleia",
    "dungeons_and_combat:kamath": "w6_kamath",
    "soulsweapons:draugr_boss": "w6_old_champ",
    "soulsweapons:returning_knight": "w6_returning",
    "soulsweapons:moonknight": "w6_moonknight",
    "soulsweapons:day_stalker": "w6_day_stalker",
    "soulsweapons:night_prowler": "w6_night_prowler",
    "soulsweapons:chaos_monarch": "w6_chaos_monarch",
    "terramity:ultra_sniffer": "w6_ultra_sniffer",
    // Khu Vực VII: Macabre
    "macabre:morphegor_split": "w7_morphegor",
    "macabre:valamon": "w7_valamon",
    "macabre:gomoria": "w7_gomoria",
    "macabre:baal": "w7_baal",
    "macabre:gargamaw": "w7_gargamaw",
    "macabre:dead_god": "w7_dead_god"
};

// Thứ tự các mốc tuyến chính dùng cho /hud sync <số>
const LINEAR_SYNC_KEYS = [
    "w0_start",          // 1
    "w1_bellringer",     // 2
    "w1_swampjaw",       // 3
    "w1_chaos_spawner",  // 4
    "w1_dead_king",      // 5
    "w1_lich",           // 6
    "w1_gob",            // 7
    "w1_super_sniffer",  // 8 (Xong Overworld)
    "w2_concierge",      // 9
    "w2_conjunctivius",  // 10 (Xong Mine Cells)
    "w3_wither",         // 11
    "w3_fire_boss",      // 12
    "w3_decaying_king",  // 13
    "w3_merlin",         // 14
    "w3_circe",          // 15
    "w3_gundalf",        // 16 (Xong Nether)
    "w4_slider",         // 17
    "w4_valkyrie",       // 18
    "w4_sun_spirit",     // 19
    "w4_aether_dragon",  // 20 (Xong Aether)
    "w5_trial_guardian", // 21
    "w5_ender_dragon",   // 22 (Xong The End)
    "w6_kamath",         // 23 (Khóa 6A)
    "w6_chaos_monarch",  // 24 (Khóa 6B)
    "w6_ultra_sniffer",  // 25 (Khóa 6C -> Mở Macabre)
    "w7_morphegor",      // 26
    "w7_valamon",        // 27
    "w7_gomoria",        // 28
    "w7_baal",           // 29
    "w7_gargamaw",       // 30
    "w7_dead_god"        // 31 (Phá đảo)
];

function ddEnsureStoryVersion(server) {
    if (!server || !server.persistentData) return;
    try {
        const curVer = Number(server.persistentData.getInt("doomsday_story_ver") || 0);
        if (curVer < DD_STORY_VER) {
            server.persistentData.put("doomsday_progress", {});
            server.persistentData.put("doomsday_played_scenes", {});
            server.persistentData.putInt("doomsday_story_ver", DD_STORY_VER);
            console.info("[LUCGIOI-STORY] Reset clean storyline progress for 7-Realm Campaign v" + DD_STORY_VER + "!");
        }
    } catch (e) {}
}

ServerEvents.loaded(event => {
    ddEnsureStoryVersion(event.server);
});

function getProgressMap(server) {
    ddEnsureStoryVersion(server);
    const pdata = server.persistentData;
    if (!pdata.contains("doomsday_progress")) {
        pdata.put("doomsday_progress", {});
    }
    return pdata.getCompound("doomsday_progress");
}

function isDone(prog, key) {
    try { return prog.getBoolean(key); } catch (e) { return false; }
}

function markProgressKey(server, key) {
    const prog = getProgressMap(server);
    if (!isDone(prog, key)) {
        prog.putBoolean(key, true);
        if (key !== "w0_start") {
            prog.putBoolean("w0_start", true);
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

global.doomsdayMarkScene = (server, sceneId) => {
    try { markProgressKey(server, sceneId); } catch (e) {}
};

function computeCurrentObjective(server) {
    const p = getProgressMap(server);
    const started = isDone(p, "w0_start") || isDone(p, "w1_bellringer");
    if (!started) {
        return {
            accent: "#FFD4A017",
            stage: "KHỞI ĐẦU • BIÊN NIÊN SỬ LỤC GIỚI",
            title: "Nhận La Bàn Cổ & Khởi Hành",
            line1: "• Nhấn ] mở Bản Đồ 7 Thế Giới",
            line2: "• Bấm Khởi Đầu để nhận La Bàn Cổ",
            line3: "• Gõ /phim để xem phím chiến đấu"
        };
    }

    // I. OVERWORLD (7)
    if (!isDone(p, "w1_bellringer")) return { accent: "#FF55FF55", stage: "I. OVERWORLD (1/7)", title: "Hạ Bellringer — Chuông Ma", line1: "• Chế Haunted Bell rồi chuột phải", line2: "• Chuẩn bị giáp cơ bản (~9.6k HP)", line3: "" };
    if (!isDone(p, "w1_swampjaw")) return { accent: "#FF55FF55", stage: "I. OVERWORLD (2/7)", title: "Hạ Swampjaw — Quái Thú Đầm Lầy", line1: "• Chế Fossil Bait rồi chuột phải", line2: "• Đánh ngoài bãi trống (~12k HP)", line3: "" };
    if (!isDone(p, "w1_chaos_spawner")) return { accent: "#FF55FF55", stage: "I. OVERWORLD (3/7)", title: "Hạ Chaos Spawner — Lõi Mê Cung", line1: "• La bàn: dungeonnowloading:labyrinth", line2: "• Dùng Skull of Chaos (~19.2k HP)", line3: "" };
    if (!isDone(p, "w1_dead_king")) return { accent: "#FF55FF55", stage: "I. OVERWORLD (4/7)", title: "Hạ The Dead King — Vua Tử Linh", line1: "• La bàn: irons_spellbooks:catacombs", line2: "• Đánh thức trên ngai vàng (~24k HP)", line3: "" };
    if (!isDone(p, "w1_lich")) return { accent: "#FF55FF55", stage: "I. OVERWORLD (5/7)", title: "Hạ Corrupted Lich — Nghĩa Địa", line1: "• La bàn: graveyard:lich_prison", line2: "• 3 mảnh gậy + bình máu (~28.8k HP)", line3: "" };
    if (!isDone(p, "w1_gob")) return { accent: "#FF55FF55", stage: "I. OVERWORLD (6/7)", title: "Hạ Gob — Vua Của Tộc Lùn", line1: "• La bàn: terramity:court_of_gnomes", line2: "• Kích hoạt Tượng Vàng (~32k HP)", line3: "" };
    if (!isDone(p, "w1_super_sniffer")) return { accent: "#FF55FF55", stage: "I. OVERWORLD (7/7)", title: "Hạ Super Sniffer — Cổ Thú Lôi Đình", line1: "• Dùng sét đánh trúng Sniffer", line2: "• Trùm kết Overworld (~38k HP)", line3: "" };

    // II. MINE CELLS (2)
    if (!isDone(p, "w2_concierge")) return { accent: "#FF10B981", stage: "II. MINE CELLS (1/2)", title: "Hạ The Concierge — Cầu Đen", line1: "• La bàn: minecells:overworld_portal", line2: "• Tiến vào Black Bridge (~32.4k HP)", line3: "" };
    if (!isDone(p, "w2_conjunctivius")) return { accent: "#FF10B981", stage: "II. MINE CELLS (2/2)", title: "Hạ Conjunctivius — Vực Sâu", line1: "• Xuống Insufferable Crypt (~44k HP)", line2: "• Đoạt Boss Stem Cell mở Nether!", line3: "" };

    // III. THE NETHER (6)
    if (!isDone(p, "w3_wither")) return { accent: "#FFFF7733", stage: "III. THE NETHER (1/6)", title: "Hạ The Wither — Khô Héo", line1: "• Triệu hồi bằng 3 đầu Wither Skull", line2: "• Mốc mở đầu Địa Ngục (~45k HP)", line3: "" };
    if (!isDone(p, "w3_fire_boss")) return { accent: "#FFFF7733", stage: "III. THE NETHER (2/6)", title: "Hạ Echo of Tyros — Citadel", line1: "• La bàn: irons_spellbooks:citadel", line2: "• Dùng Cinderous Soulcaller (~52k HP)", line3: "• Nhớ mang Kháng Lửa!" };
    if (!isDone(p, "w3_decaying_king")) return { accent: "#FFFF7733", stage: "III. THE NETHER (3/6)", title: "Hạ Decaying King — Vua Mục Nát", line1: "• La bàn: soulsweapons:decaying_kingdom", line2: "• Vương quốc đổ nát Nether (~56k HP)", line3: "" };
    if (!isDone(p, "w3_merlin") || !isDone(p, "w3_circe")) return { accent: "#FFFF7733", stage: "III. THE NETHER (4-5/6)", title: "Hạ Merlin & Circe — Chthonic", line1: "• La bàn: terramity:chthonic_cathedral", line2: "• Đặt Occult Fabric lên Offering Pedestal", line3: "• Hạ cả 2 để hợp thể Archmage Gundalf!" };
    if (!isDone(p, "w3_gundalf")) return { accent: "#FFFF7733", stage: "III. THE NETHER (6/6)", title: "Hạ Archmage Gundalf — Hợp Thể", line1: "• Trùm cuối Địa Ngục Nether (~72k HP)", line2: "• Hạ xong sẽ mở đường lên The Aether!", line3: "" };

    // IV. THE AETHER (4)
    if (!isDone(p, "w4_slider")) return { accent: "#FF55FFFF", stage: "IV. THE AETHER (1/4)", title: "Hạ Slider — Đền Đồng Aether", line1: "• Dựng cổng Glowstone + Xô nước", line2: "• Dùng cúp đánh Slider (~44k HP)", line3: "" };
    if (!isDone(p, "w4_valkyrie")) return { accent: "#FF55FFFF", stage: "IV. THE AETHER (2/4)", title: "Hạ Valkyrie Queen — Đền Bạc", line1: "• Gom 10 Victory Medal tại Silver Dungeon", line2: "• Khiêu chiến Nữ Hoàng (~54k HP)", line3: "" };
    if (!isDone(p, "w4_sun_spirit")) return { accent: "#FF55FFFF", stage: "IV. THE AETHER (3/4)", title: "Hạ Sun Spirit — Đền Vàng", line1: "• Phản cầu băng phá khiên lửa", line2: "• Gold Dungeon (~62k HP)", line3: "" };
    if (!isDone(p, "w4_aether_dragon")) return { accent: "#FF55FFFF", stage: "IV. THE AETHER (4/4)", title: "Hạ Aether Dragon — Rồng Thiên Giới", line1: "• La bàn: aether_dragon:dragon_aether", line2: "• Trùm cuối Thiên Giới (~76k HP)", line3: "" };

    // V. THE END (2)
    if (!isDone(p, "w5_trial_guardian")) return { accent: "#FFAA55FF", stage: "V. THE END (1/2)", title: "Hạ Trial Guardian — Khảo Nghiệm", line1: "• La bàn: terramity:trial_spire (Biển)", line2: "• Cắm Spire Key ở tầng hầm (~64k HP)", line3: "" };
    if (!isDone(p, "w5_ender_dragon")) return { accent: "#FFAA55FF", stage: "V. THE END (2/2)", title: "Hạ Ender Dragon — Rồng Hư Không", line1: "• La bàn: minecraft:stronghold → The End", line2: "• Hạ Rồng (~84k HP) mở Khu Vực VI!", line3: "" };

    // VI. ĐẠI LỤC THỨC TỈNH — TAM ĐẠI CHIẾN TUYẾN (3 Ổ KHÓA)
    const lockA = isDone(p, "w6_kamath");
    const lockB = isDone(p, "w6_chaos_monarch");
    const lockC = isDone(p, "w6_ultra_sniffer");
    if (!lockA || !lockB || !lockC) {
        const doneLocks = (lockA ? 1 : 0) + (lockB ? 1 : 0) + (lockC ? 1 : 0);
        let nextA = "✓ 6A: Đã phá Khóa Kamath";
        if (!lockA) nextA = !isDone(p, "w6_sunleia") ? "• 6A: Sunleia (pantheon_of_sunleia)" : "• 6A: Kamath (the_ruins_of_kamath)";
        let nextB = "✓ 6B: Đã phá Khóa Chaos Monarch";
        if (!lockB) {
            if (!isDone(p, "w6_old_champ")) nextB = "• 6B: Old Champion (champions_graves)";
            else if (!isDone(p, "w6_returning")) nextB = "• 6B: Returning Knight (Lost Soul)";
            else if (!isDone(p, "w6_moonknight")) nextB = "• 6B: Fallen Icon (Old Moon Altar)";
            else if (!isDone(p, "w6_day_stalker") || !isDone(p, "w6_night_prowler")) nextB = "• 6B: Song Thần (ném Chaos Orb)";
            else nextB = "• 6B: Chaos Monarch (Shard→Pedestal)";
        }
        let nextC = lockC ? "✓ 6C: Đã phá Khóa Ultra Sniffer" : "• 6C: Ultra Sniffer (sét lên Super)";
        return {
            accent: "#FFFFAA00",
            stage: `VI. ĐẠI LỤC THỨC TỈNH (${doneLocks}/3 Khóa)`,
            title: "Phá 3 Ổ Khóa Mở Cõi Macabre",
            line1: nextA,
            line2: nextB,
            line3: nextC
        };
    }

    // VII. MACABRE (6)
    if (!isDone(p, "w7_morphegor")) return { accent: "#FFFF5555", stage: "VII. MACABRE (1/6)", title: "Hạ Morphegor — Sứ Giả 1", line1: "• Dùng Sacrificial Dirk 4 lần vào Macabre", line2: "• Crawling Field + Root of Infestation", line3: "" };
    if (!isDone(p, "w7_valamon")) return { accent: "#FFFF5555", stage: "VII. MACABRE (2/6)", title: "Hạ Valamon — Sứ Giả 2", line1: "• Biome: macabre:deathless_valley", line2: "• Root of Infestation lên tượng Valamon", line3: "" };
    if (!isDone(p, "w7_gomoria")) return { accent: "#FFFF5555", stage: "VII. MACABRE (3/6)", title: "Hạ Gomoria — Sứ Giả 3", line1: "• Biome: macabre:mortem_swamp", line2: "• Root of Infestation lên tượng Gomoria", line3: "" };
    if (!isDone(p, "w7_baal")) return { accent: "#FFFF5555", stage: "VII. MACABRE (4/6)", title: "Hạ Baal — Giai Đoạn Cuối", line1: "• Biome: macabre:teething_forest", line2: "• Root of Infestation lên tượng Baal", line3: "" };
    if (!isDone(p, "w7_gargamaw")) return { accent: "#FFFF5555", stage: "VII. MACABRE (5/6)", title: "Hạ Gargamaw — Sứ Giả 5", line1: "• Biome: macabre:mountain_maw", line2: "• Sứ giả cuối trước Trùm Cuối!", line3: "" };
    if (!isDone(p, "w7_dead_god")) return { accent: "#FFFF2222", stage: "VII. MACABRE — TRẬN CUỐI (6/6)", title: "Hạ ☠ DEAD GOD ☠", line1: "• Ghép Perturbation từ 5 trái tim boss", line2: "• Giữ đội hình chặt (~1.21M HP Master)!", line3: "• Giành lại bình minh cho Lục Giới" };

    return {
        accent: "#FFFFD700",
        stage: "★ BIÊN NIÊN SỬ LỤC GIỚI • KẺ LỮ HÀNH CUỐI CÙNG ★",
        title: "Bình Minh Sau Đêm Tận Thế",
        line1: "• Đã hoàn tất cả 7 Khu Vực Thế Giới!",
        line2: "• Nhấn ] đọc Chương VII — Lời Kết",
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

function getHudPrefsMap(server) {
    var pdata = server.persistentData;
    if (!pdata.contains("doomsday_hud_prefs")) {
        pdata.put("doomsday_hud_prefs", {});
    }
    return pdata.getCompound("doomsday_hud_prefs");
}

function getHudPlayerKey(player) {
    try {
        if (player.uuid) return String(player.uuid).toLowerCase();
    } catch (e0) {}
    try {
        if (typeof player.getUUID === "function") return String(player.getUUID()).toLowerCase();
    } catch (e1) {}
    return String(player.username || "").toLowerCase();
}

function getPlayerHudHidden(player, server) {
    try {
        var s = server || player.server;
        if (s) {
            var prefs = getHudPrefsMap(s);
            var key = getHudPlayerKey(player);
            if (key && prefs.contains(key)) {
                return prefs.getCompound(key).getBoolean("hidden");
            }
            var uname = String(player.username || "").toLowerCase();
            if (uname && prefs.contains(uname)) {
                return prefs.getCompound(uname).getBoolean("hidden");
            }
        }
    } catch (e) {}
    try {
        return player.persistentData.getBoolean("doomsday_hud_hidden");
    } catch (e2) {
        return false;
    }
}

function setPlayerHudHidden(player, server, hidden) {
    var flag = Boolean(hidden);
    try { player.persistentData.putBoolean("doomsday_hud_hidden", flag); } catch (e0) {}
    try {
        var s = server || player.server;
        if (s) {
            var prefs = getHudPrefsMap(s);
            var key = getHudPlayerKey(player);
            if (!prefs.contains(key)) {
                prefs.put(key, {});
            }
            var entry = prefs.getCompound(key);
            entry.putBoolean("hidden", flag);
            if (!entry.contains("mode")) {
                entry.putString("mode", String(player.persistentData.getString("doomsday_hud_mode") || "topright"));
            }
            prefs.put(key, entry);
            s.persistentData.put("doomsday_hud_prefs", prefs);
        }
    } catch (e1) {}
}

function getPlayerHudMode(player, server) {
    try {
        var s = server || player.server;
        if (s) {
            var prefs = getHudPrefsMap(s);
            var key = getHudPlayerKey(player);
            if (key && prefs.contains(key)) {
                var pm = String(prefs.getCompound(key).getString("mode") || "");
                if (pm === "sidebar" || pm === "topright") return pm;
            }
        }
    } catch (e) {}
    var m = String(player.persistentData.getString("doomsday_hud_mode") || "");
    if (m === "sidebar") return "sidebar";
    return "topright";
}

function setPlayerHudMode(player, server, mode) {
    var m = (mode === "sidebar") ? "sidebar" : "topright";
    try { player.persistentData.putString("doomsday_hud_mode", m); } catch (e0) {}
    try {
        var s = server || player.server;
        if (s) {
            var prefs = getHudPrefsMap(s);
            var key = getHudPlayerKey(player);
            if (!prefs.contains(key)) {
                prefs.put(key, {});
            }
            var entry = prefs.getCompound(key);
            entry.putString("mode", m);
            prefs.put(key, entry);
            s.persistentData.put("doomsday_hud_prefs", prefs);
        }
    } catch (e1) {}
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
        var isHidden = getPlayerHudHidden(player, server);
        var mode = getPlayerHudMode(player, server);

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
    var hidden = !getPlayerHudHidden(player, server);
    setPlayerHudHidden(player, server, hidden);
    if (hidden) {
        clearPlayerHud(player, server);
        sendActionbar(server, player.username, "» Đã TẮT bảng nhiệm vụ cốt truyện (lần sau vào game vẫn giữ tắt; F8 hoặc /hud để bật) «", "gray");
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

PlayerEvents.respawned(event => {
    const player = event.player;
    const server = event.server;
    if (!player || !server) return;
    server.scheduleInTicks(10, () => {
        try {
            renderPlayerHud(player, server);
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
        { text: "✦ HƯỚNG DẪN PHÍM TẮT • KẺ LỮ HÀNH CUỐI CÙNG ✦\n", color: "gold", bold: true },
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
                setPlayerHudHidden(p, ctx.source.server, false);
                renderPlayerHud(p, ctx.source.server);
                sendActionbar(ctx.source.server, p.username, "» Đã BẬT bảng nhiệm vụ cốt truyện chính [F8] «", "gold");
                return 1;
            }))
            .then(Commands.literal("off").executes(ctx => {
                const p = ctx.source.player;
                if (!p) return 0;
                setPlayerHudHidden(p, ctx.source.server, true);
                clearPlayerHud(p, ctx.source.server);
                sendActionbar(ctx.source.server, p.username, "» Đã TẮT bảng nhiệm vụ cốt truyện (lần sau vào game vẫn giữ tắt) «", "gray");
                return 1;
            }))
            .then(Commands.literal("topright").executes(ctx => {
                const p = ctx.source.player;
                if (!p) return 0;
                setPlayerHudMode(p, ctx.source.server, "topright");
                setPlayerHudHidden(p, ctx.source.server, false);
                renderPlayerHud(p, ctx.source.server);
                sendActionbar(ctx.source.server, p.username, "» Đã chuyển HUD về GÓC TRÊN BÊN PHẢI «", "gold");
                return 1;
            }))
            .then(Commands.literal("sidebar").executes(ctx => {
                const p = ctx.source.player;
                if (!p) return 0;
                setPlayerHudMode(p, ctx.source.server, "sidebar");
                setPlayerHudHidden(p, ctx.source.server, false);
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
            { text: "♫ NHẠC NỀN • BIÊN NIÊN SỬ LỤC GIỚI ♫\n", color: "gold", bold: true },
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
