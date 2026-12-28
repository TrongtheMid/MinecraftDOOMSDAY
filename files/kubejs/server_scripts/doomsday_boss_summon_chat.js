// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Lời thoại ngắn trên thanh chat (T) khi người chơi triệu hồi Boss
// Chỉ áp dụng cho 29 boss phải triệu hồi (không spawn sẵn ngoài thế giới).
// Chống lặp khi load lại chunk / restart server / cặp boss sinh cùng lúc.

var ddBsCooldown = {};
var ddBsCooldownMs = 15000;  // 15 giây giữa hai lần thoại cùng nhóm boss
var ddBsMaxRadius = 110;     // chỉ gửi tới người chơi cùng dimension trong bán kính 110 block

var ddBsDialogues = {
    "meetyourfight:bellringer": {
        group: "bellringer",
        boss: "Bellringer",
        color: "green",
        line: "Tiếng chuông đã gọi tên ngươi... bước vào màn sương đi.",
        sound: "minecraft:block.bell.resonate",
        pitch: 0.72
    },
    "meetyourfight:swampjaw": {
        group: "swampjaw",
        boss: "Swampjaw",
        color: "dark_green",
        line: "Mồi ngon vừa rơi xuống bùn đen... hàm răng này đã đói lâu rồi.",
        sound: "minecraft:entity.ravager.roar",
        pitch: 0.75
    },
    "meetyourfight:dame_fortuna": {
        group: "dame_fortuna",
        boss: "Dame Fortuna",
        color: "light_purple",
        line: "Đặt cược mạng sống của ngươi đi — ván bài bắt đầu rồi!",
        sound: "minecraft:block.amethyst_block.chime",
        pitch: 0.9
    },
    "meetyourfight:rosalyne": {
        group: "rosalyne",
        boss: "Rosalyne",
        color: "light_purple",
        line: "Dưới ánh trăng này, hãy cùng ta hoàn tất vũ điệu cuối cùng.",
        sound: "minecraft:block.bell.resonate",
        pitch: 1.15
    },
    "graveyard:lich": {
        group: "lich",
        boss: "Corrupted Lich",
        color: "dark_green",
        line: "Kẻ sống cả gan phá giấc ngủ của nghĩa địa... máu ngươi sẽ hiến tế!",
        sound: "minecraft:entity.wither.spawn",
        pitch: 0.82
    },
    "dungeonnowloading:fairkeeper_boros": {
        group: "fairkeepers",
        boss: "Fairkeeper Boros",
        color: "aqua",
        line: "Muốn vượt qua cổ điện này, hãy chứng minh sức mạnh trước cung tên ta!",
        sound: "minecraft:block.bell.resonate",
        pitch: 0.85,
        replyBoss: "Fairkeeper Ouros",
        replyColor: "aqua",
        replyLine: "Và đừng hòng qua mặt được trí tuệ của kẻ canh giữ phía đối diện.",
        replyDelay: 26
    },
    "dungeonnowloading:fairkeeper_ouros": {
        group: "fairkeepers",
        boss: "Fairkeeper Boros",
        color: "aqua",
        line: "Muốn vượt qua cổ điện này, hãy chứng minh sức mạnh trước cung tên ta!",
        sound: "minecraft:block.bell.resonate",
        pitch: 0.85,
        replyBoss: "Fairkeeper Ouros",
        replyColor: "aqua",
        replyLine: "Và đừng hòng qua mặt được trí tuệ của kẻ canh giữ phía đối diện.",
        replyDelay: 26
    },
    "terramity:gob": {
        group: "gob",
        boss: "Gob, King of Gnomes",
        color: "yellow",
        line: "Dám động vào tượng vàng của ta?! Cả thế giới sẽ phải trả giá!",
        sound: "minecraft:entity.evoker.prepare_attack",
        pitch: 1.2
    },
    "terramity:super_sniffer": {
        group: "super_sniffer",
        boss: "Super Sniffer",
        color: "green",
        line: "Sấm sét vừa đánh thức huyết mạch cổ đại đang ngủ yên!",
        sound: "minecraft:entity.lightning_bolt.thunder",
        pitch: 0.9
    },
    "terramity:ultra_sniffer": {
        group: "ultra_sniffer",
        boss: "Ultra Sniffer",
        color: "gold",
        line: "Lại dám giáng sét lên ta lần nữa? Chịu đựng cơn bão này đi!",
        sound: "minecraft:entity.lightning_bolt.thunder",
        pitch: 0.65
    },
    "terramity:trial_guardian": {
        group: "trial_guardian",
        boss: "Trial Guardian",
        color: "gold",
        line: "Chìa khóa đã tra vào ổ. Rút vũ khí ra — bài phán xét bắt đầu.",
        sound: "minecraft:block.end_portal_frame.fill",
        pitch: 0.75
    },
    "terramity:enchanter_merlin": {
        group: "merlin_circe",
        boss: "Enchanter Merlin",
        color: "light_purple",
        line: "Khách lạ tìm tới Thánh Đường... ngươi đã sẵn sàng chịu pháp trận chưa?",
        sound: "minecraft:block.enchantment_table.use",
        pitch: 0.85,
        replyBoss: "Sorceress Circe",
        replyColor: "light_purple",
        replyLine: "Đừng chớp mắt nhé, vì tro bụi sẽ là thứ cuối cùng ngươi thấy.",
        replyDelay: 26
    },
    "terramity:sorceress_circe": {
        group: "merlin_circe",
        boss: "Enchanter Merlin",
        color: "light_purple",
        line: "Khách lạ tìm tới Thánh Đường... ngươi đã sẵn sàng chịu pháp trận chưa?",
        sound: "minecraft:block.enchantment_table.use",
        pitch: 0.85,
        replyBoss: "Sorceress Circe",
        replyColor: "light_purple",
        replyLine: "Đừng chớp mắt nhé, vì tro bụi sẽ là thứ cuối cùng ngươi thấy.",
        replyDelay: 26
    },
    "terramity:gundalf": {
        group: "gundalf",
        boss: "Archmage Gundalf",
        color: "gold",
        line: "Hai dòng ma lực hòa làm một... hãy chiêm ngưỡng đỉnh cao cổ pháp!",
        sound: "minecraft:entity.wither.spawn",
        pitch: 0.95
    },
    "minecraft:wither": {
        group: "wither",
        boss: "The Wither",
        color: "dark_red",
        line: "Tro tàn Địa Ngục hội tụ — mọi sinh linh rồi sẽ khô héo trước ta!",
        sound: "minecraft:entity.wither.spawn",
        pitch: 0.8
    },
    "stalwart_dungeons:awful_ghast": {
        group: "awful_ghast",
        boss: "Awful Ghast",
        color: "red",
        line: "Ngọn lửa trên đỉnh tháp chưa từng tha mạng cho kẻ nào xâm nhập!",
        sound: "minecraft:entity.ghast.scream",
        pitch: 0.72
    },
    "stalwart_dungeons:nether_keeper": {
        group: "nether_keeper",
        boss: "Nether Keeper",
        color: "red",
        line: "Chốn ngục tù này do ta trấn giữ. Quỳ xuống trước lưỡi búa thiết giáp!",
        sound: "minecraft:entity.iron_golem.hurt",
        pitch: 0.62
    },
    "dungeons_and_combat:sunleia": {
        group: "sunleia",
        boss: "Sunleia",
        color: "yellow",
        line: "Ánh dương phán xét đã giáng xuống — không một tội lỗi nào thoát được.",
        sound: "minecraft:block.beacon.activate",
        pitch: 1.05
    },
    "dungeons_and_combat:kamath": {
        group: "kamath",
        boss: "Kamath",
        color: "gold",
        line: "Ngươi đã đánh thức chiến thần của đống tàn tích... chứng minh bản lĩnh đi!",
        sound: "minecraft:entity.blaze.ambient",
        pitch: 0.68
    },
    "soulsweapons:returning_knight": {
        group: "returning_knight",
        boss: "Returning Knight",
        color: "gold",
        line: "Lời thề vẫn chưa tàn... ta trở về từ cõi chết để canh giữ thánh đường!",
        sound: "minecraft:block.bell.resonate",
        pitch: 0.78
    },
    "soulsweapons:moonknight": {
        group: "moonknight",
        boss: "Fallen Icon",
        color: "aqua",
        line: "Ánh trăng cổ lại rỏ máu... kẻ phàm trần, ngươi muốn bị nguyền rủa sao?",
        sound: "minecraft:block.end_portal.spawn",
        pitch: 0.9
    },
    "soulsweapons:day_stalker": {
        group: "twin_gods",
        boss: "Day Stalker",
        color: "gold",
        line: "Ánh sáng sẽ thiêu rụi mọi dấu vết của ngươi trước khi mặt trời lặn!",
        sound: "minecraft:entity.wither.spawn",
        pitch: 1.05,
        replyBoss: "Night Prowler",
        replyColor: "dark_purple",
        replyLine: "Và bóng đêm sẽ nuốt chửng phần linh hồn còn sót lại.",
        replyDelay: 26
    },
    "soulsweapons:night_prowler": {
        group: "twin_gods",
        boss: "Day Stalker",
        color: "gold",
        line: "Ánh sáng sẽ thiêu rụi mọi dấu vết của ngươi trước khi mặt trời lặn!",
        sound: "minecraft:entity.wither.spawn",
        pitch: 1.05,
        replyBoss: "Night Prowler",
        replyColor: "dark_purple",
        replyLine: "Và bóng đêm sẽ nuốt chửng phần linh hồn còn sót lại.",
        replyDelay: 26
    },
    "soulsweapons:chaos_monarch": {
        group: "chaos_monarch",
        boss: "Chaos Monarch",
        color: "dark_purple",
        line: "Mảnh vỡ hỗn mang đã gọi ta tỉnh giấc... ngai vàng đen lại khát máu!",
        sound: "minecraft:entity.wither.spawn",
        pitch: 0.65
    },
    "macabre:morphegor": {
        group: "morphegor",
        boss: "Morphegor",
        color: "dark_red",
        line: "Mắt ngươi có chắc đang nhìn thấy thân xác thật của ta không?",
        sound: "minecraft:ambient.cave",
        pitch: 0.72
    },
    "macabre:valamon": {
        group: "valamon",
        boss: "Valamon",
        color: "dark_red",
        line: "Lưỡi rìu này đang nóng lòng đón thêm những xác thịt tươi mới.",
        sound: "minecraft:entity.ravager.roar",
        pitch: 0.6
    },
    "macabre:gomoria": {
        group: "gomoria",
        boss: "Gomoria",
        color: "dark_red",
        line: "Quỳ xuống nghe kinh tụng huyết nhục đi, hỡi những kẻ lạc lối.",
        sound: "minecraft:block.bell.resonate",
        pitch: 0.58
    },
    "macabre:baal": {
        group: "baal",
        boss: "Baal",
        color: "dark_red",
        line: "Cõi Ác Mộng sẽ không tha cho ngươi — bóng tối cuối cùng sắp giáng lâm!",
        sound: "minecraft:entity.wither.spawn",
        pitch: 0.55
    },
    "macabre:gargamaw": {
        group: "gargamaw",
        boss: "Gargamaw",
        color: "dark_red",
        line: "Chẳng có thứ gì thoát khỏi cơn đói vô tận của vực thẳm này đâu!",
        sound: "minecraft:entity.ender_dragon.growl",
        pitch: 0.55
    },
    "macabre:dead_god": {
        group: "dead_god",
        boss: "Dead God",
        color: "dark_red",
        line: "Năm chúa tể ngã xuống chỉ để đánh thức ta... đêm nay trời sẽ không sáng!",
        sound: "minecraft:entity.wither.spawn",
        pitch: 0.5
    },
    "netherman:azazel": {
        group: "azazel",
        boss: "Azazel",
        color: "red",
        line: "Chiến xa địa ngục đã lăn bánh! Quỳ xuống trước ánh sáng thật sự!",
        sound: "minecraft:entity.wither.spawn",
        pitch: 0.72
    },
    "legendary_monsters:the_obliterator": {
        group: "the_obliterator",
        boss: "The Obliterator",
        color: "gold",
        line: "Lõi năng lượng đã kích hoạt. Mục tiêu phát hiện — tiến hành thanh trừng!",
        sound: "minecraft:block.beacon.power_select",
        pitch: 0.65
    }
};

function ddBsSendLine(server, targets, bossName, bossColor, lineText, soundId, soundPitch) {
    if (!targets || targets.length === 0) return;
    var ddBsPayload = JSON.stringify([
        { text: "[", color: "dark_gray" },
        { text: bossName, color: bossColor, bold: true },
        { text: "] ", color: "dark_gray" },
        { text: "\"" + lineText + "\"", color: "gray", italic: true }
    ]);
    for (var ddBsIdx = 0; ddBsIdx < targets.length; ddBsIdx++) {
        var ddBsTargetName = targets[ddBsIdx];
        server.runCommandSilent("tellraw " + ddBsTargetName + " " + ddBsPayload);
        if (soundId) {
            server.runCommandSilent("playsound " + soundId + " master " + ddBsTargetName + " ~ ~ ~ 0.65 " + soundPitch);
        }
    }
}

function ddBsGetNearbyPlayers(server, level, ex, ey, ez) {
    var ddBsNames = [];
    var ddBsDim = "";
    try {
        ddBsDim = String(level.dimension);
    } catch (ddBsDimErr) {
        ddBsDim = "";
    }
    var ddBsMaxSq = ddBsMaxRadius * ddBsMaxRadius;
    server.players.forEach(function (ddBsPl) {
        try {
            if (!ddBsPl) return;
            if (ddBsDim && String(ddBsPl.level.dimension) !== ddBsDim) return;
            var ddBsDx = Number(ddBsPl.x) - ex;
            var ddBsDy = Number(ddBsPl.y) - ey;
            var ddBsDz = Number(ddBsPl.z) - ez;
            if (ddBsDx * ddBsDx + ddBsDy * ddBsDy + ddBsDz * ddBsDz <= ddBsMaxSq) {
                ddBsNames.push(String(ddBsPl.username));
            }
        } catch (ddBsPlErr) {}
    });
    return ddBsNames;
}

function ddBsNormalizeEntityId(raw) {
    var s = String(raw || "");
    if (!s) return "";
    if (s.indexOf(":") !== -1) return s;
    if (s.indexOf("entity.") === 0) {
        var rest = s.substring(7);
        var dot = rest.indexOf(".");
        if (dot > 0) return rest.substring(0, dot) + ":" + rest.substring(dot + 1);
    }
    return s;
}

function ddBsGetEntityId(ent) {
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
    } catch (e1b) {}
    try {
        var enc = (typeof ent.getEncodeId === "function") ? ent.getEncodeId()
            : ((typeof ent.m_20078_ === "function") ? ent.m_20078_() : null);
        if (enc != null) {
            var es = String(enc);
            if (es.indexOf(":") !== -1) return es;
        }
    } catch (e1c) {}
    try {
        var et = (typeof ent.getEntityType === "function") ? ent.getEntityType()
            : ((typeof ent.m_6095_ === "function") ? ent.m_6095_() : ent.entityType);
        if (et != null && typeof et !== "string") {
            var rawEt = String(et);
            try {
                var regCls = (typeof Java.tryLoadClass === "function")
                    ? Java.tryLoadClass("dev.latvian.mods.kubejs.registry.RegistryInfo")
                    : Java.loadClass("dev.latvian.mods.kubejs.registry.RegistryInfo");
                if (regCls && regCls.ENTITY_TYPE) {
                    var rl = regCls.ENTITY_TYPE.getId(et);
                    if (rl != null) {
                        var rs = String(rl);
                        if (rs && rs.indexOf(":") !== -1 && (rs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return rs;
                    }
                }
            } catch (e2) {}
            var normEt = ddBsNormalizeEntityId(rawEt);
            if (normEt && normEt.indexOf(":") !== -1) return normEt;
        }
    } catch (e3) {}
    try {
        return ddBsNormalizeEntityId(ent.type);
    } catch (e4) {}
    try {
        return ddBsNormalizeEntityId(ent.entityType);
    } catch (e5) {}
    return "";
}

EntityEvents.spawned(function (event) {
    try {
        var ddBsEnt = event.entity;
        if (!ddBsEnt || !ddBsEnt.level || ddBsEnt.level.isClientSide()) return;

        var ddBsEntId = ddBsGetEntityId(ddBsEnt);
        if (!ddBsEntId) return;

        var ddBsCfg = ddBsDialogues[ddBsEntId];
        if (!ddBsCfg) return;

        // Chống lặp khi load lại chunk / restart server
        try {
            if (ddBsEnt.persistentData && ddBsEnt.persistentData.getBoolean("dd_summon_spoke")) return;
        } catch (ddBsPdErr1) {}

        // Nếu boss đã bị mất máu từ trước (reload chunk cũ) thì chỉ đánh dấu rồi bỏ qua
        try {
            var ddBsHp = Number(ddBsEnt.health);
            var ddBsMaxHp = Number(ddBsEnt.maxHealth);
            if (!isNaN(ddBsHp) && !isNaN(ddBsMaxHp) && ddBsMaxHp > 0 && ddBsHp < ddBsMaxHp * 0.98) {
                if (ddBsEnt.persistentData) ddBsEnt.persistentData.putBoolean("dd_summon_spoke", true);
                return;
            }
        } catch (ddBsHpErr) {}

        var ddBsSrv = event.server;
        if (!ddBsSrv) return;

        // Kiểm tra có người chơi ở gần cùng dimension không (tránh tin nhắn ảo)
        var ddBsTargets = ddBsGetNearbyPlayers(ddBsSrv, ddBsEnt.level, Number(ddBsEnt.x), Number(ddBsEnt.y), Number(ddBsEnt.z));
        if (ddBsTargets.length === 0) return;

        // Chống lặp cặp boss cùng spawn hoặc animation tạo lại entity trong 15 giây
        var ddBsNowMs = Date.now();
        var ddBsLastMs = ddBsCooldown[ddBsCfg.group];
        if (typeof ddBsLastMs === "number" && ddBsNowMs >= ddBsLastMs && (ddBsNowMs - ddBsLastMs) < ddBsCooldownMs) {
            if (ddBsEnt.persistentData) ddBsEnt.persistentData.putBoolean("dd_summon_spoke", true);
            return;
        }

        ddBsCooldown[ddBsCfg.group] = ddBsNowMs;
        try {
            if (ddBsEnt.persistentData) ddBsEnt.persistentData.putBoolean("dd_summon_spoke", true);
        } catch (ddBsPdErr2) {}

        ddBsSendLine(ddBsSrv, ddBsTargets, ddBsCfg.boss, ddBsCfg.color, ddBsCfg.line, ddBsCfg.sound, ddBsCfg.pitch);

        if (ddBsCfg.replyBoss && ddBsCfg.replyLine) {
            var ddBsReplyTargets = ddBsTargets.slice();
            var ddBsReplyBoss = ddBsCfg.replyBoss;
            var ddBsReplyColor = ddBsCfg.replyColor || ddBsCfg.color;
            var ddBsReplyLine = ddBsCfg.replyLine;
            var ddBsReplyDelay = ddBsCfg.replyDelay || 26;
            ddBsSrv.scheduleInTicks(ddBsReplyDelay, function () {
                try {
                    ddBsSendLine(ddBsSrv, ddBsReplyTargets, ddBsReplyBoss, ddBsReplyColor, ddBsReplyLine, "", 1.0);
                } catch (ddBsRepErr) {}
            });
        }
    } catch (ddBsOuterErr) {
        console.error("[DOOMSDAY-SUMMON-CHAT] Error: " + ddBsOuterErr);
    }
});

ServerEvents.commandRegistry(function (event) {
    var ddBsCommands = event.commands;
    var ddBsArguments = event.arguments;
    event.register(
        ddBsCommands.literal("doomsday_summon_chat")
            .requires(function (ddBsSrc) { return ddBsSrc.hasPermission(2); })
            .then(
                ddBsCommands.argument("entity_id", ddBsArguments.GREEDY_STRING.create(event))
                    .executes(function (ddBsCtx) {
                        var ddBsTestId = String(ddBsArguments.GREEDY_STRING.getResult(ddBsCtx, "entity_id") || "").trim();
                        var ddBsTestCfg = ddBsDialogues[ddBsTestId];
                        if (!ddBsTestCfg) {
                            ddBsCtx.source.sendFailure(Text.red("Không tìm thấy lời thoại triệu hồi cho: " + ddBsTestId));
                            return 0;
                        }
                        var ddBsTestSrv = ddBsCtx.source.server;
                        var ddBsTestTargets = [];
                        if (ddBsCtx.source.player) {
                            ddBsTestTargets.push(String(ddBsCtx.source.player.username));
                        } else {
                            ddBsTestSrv.players.forEach(function (ddBsP) { ddBsTestTargets.push(String(ddBsP.username)); });
                        }
                        ddBsSendLine(ddBsTestSrv, ddBsTestTargets, ddBsTestCfg.boss, ddBsTestCfg.color, ddBsTestCfg.line, ddBsTestCfg.sound, ddBsTestCfg.pitch);
                        if (ddBsTestCfg.replyBoss && ddBsTestCfg.replyLine) {
                            var ddBsTestRT = ddBsTestTargets.slice();
                            ddBsTestSrv.scheduleInTicks(ddBsTestCfg.replyDelay || 26, function () {
                                ddBsSendLine(ddBsTestSrv, ddBsTestRT, ddBsTestCfg.replyBoss, ddBsTestCfg.replyColor || ddBsTestCfg.color, ddBsTestCfg.replyLine, "", 1.0);
                            });
                        }
                        return 1;
                    })
            )
    );
});
