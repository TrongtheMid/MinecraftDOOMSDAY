// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Tách toàn bộ 24 phép & chiêu con của God Wand thành Cổ Thư / Cấm Thư dùng 1 lần!
// - Dùng vật phẩm nền minecraft:knowledge_book (bìa xanh ngọc viền vàng — hoàn toàn khác Enchanted Book nâu tím)
//   kèm hiệu ứng ánh sáng enchant (HideFlags:127), tên màu + mô tả tiếng Việt + vòng hạt hào quang riêng khi cầm trên tay.
// - Không cần cài thêm mod, không cần bạn bè chạy Updater (chạy 100% phía server).
// - Gọi trực tiếp net.godwand.api.GodWandApi.castAsEntity(...) với allowTerrainDamage = false (tuyệt đối không phá map).
// - Chỉ tiêu hao 1 cuốn khi phép kích hoạt thành công (trả về true); chống bấm đúp 300ms.
// - Lệnh OP:
//     /doomsday_scroll list
//     /doomsday_scroll give <tên_người_chơi> <mã_phép> [số_lượng]
//     /doomsday_scroll all <tên_người_chơi>
// (Lưu ý: Spatial Path là trạng thái bật/tắt gắn với gậy gốc nên không thể tách thành sách dùng 1 lần.)

var DD_GW_BASE_ITEM = "minecraft:knowledge_book";
var DD_GW_DEBOUNCE_MS = 350;
var DD_GW_AURA_INTERVAL_TICKS = 8;

var ddGwApiCls = null;
var ddGwSkillCls = null;
var ddGwCastOptCls = null;
var ddGwVec3Cls = null;
var ddGwClassesTried = false;
var ddGwTickCount = 0;
var ddGwLastCastMs = {};

var DD_GW_SCROLLS = {
    // ── Nhóm Pháp Thuật Cơ Bản / Cổ Thư ──
    singularity: {
        skill: "SINGULARITY", sub: 0, charge: 3, range: 24,
        tier: "Cổ Thư", tierColor: "light_purple", symbol: "✦",
        name: "Singularity", color: "dark_purple",
        aura: "minecraft:portal", burst: "minecraft:reverse_portal",
        desc: "Tạo lỗ đen hút và nghiền nát mục tiêu"
    },
    earth_drill: {
        skill: "EARTH_DRILL", sub: 0, charge: 4, range: 20,
        tier: "Cổ Thư", tierColor: "gold", symbol: "✦",
        name: "Earth Drill", color: "gold",
        aura: "minecraft:lava", burst: "minecraft:explosion",
        desc: "Triệu hồi mũi khoan địa chấn cực đại"
    },
    supernova: {
        skill: "SUPERNOVA", sub: 0, charge: 1, range: 30,
        tier: "Cấm Thư", tierColor: "red", symbol: "☢",
        name: "Supernova", color: "red",
        aura: "minecraft:flame", burst: "minecraft:explosion_emitter",
        desc: "Gọi siêu tân tinh giáng xuống điểm ngắm"
    },
    stone_cannon: {
        skill: "STONE_CANNON", sub: 0, charge: 4, range: 35,
        tier: "Cổ Thư", tierColor: "gray", symbol: "✦",
        name: "Stone Cannon", color: "white",
        aura: "minecraft:smoke", burst: "minecraft:large_smoke",
        desc: "Bắn đại pháo đá uy lực cao (Sạc tối đa)"
    },
    silent_gate: {
        skill: "SILENT_GATE", sub: 0, charge: 1, range: 24,
        tier: "Cổ Thư", tierColor: "yellow", symbol: "◈",
        name: "Silent Gate", color: "yellow",
        aura: "minecraft:end_rod", burst: "minecraft:end_rod",
        desc: "Mở cổng ánh sáng bắn tia trừng phạt quái"
    },
    sword_rain: {
        skill: "SWORD_RAIN", sub: 0, charge: 1, range: 24,
        tier: "Cấm Thư", tierColor: "yellow", symbol: "⚔",
        name: "Sword Rain", color: "gold",
        aura: "minecraft:electric_spark", burst: "minecraft:crit",
        desc: "Mưa kiếm từ bầu trời kết thúc bằng đại kiếm"
    },

    // ── Nhóm Tuyệt Kỹ Tối Thượng ──
    atomic: {
        skill: "ATOMIC", sub: 0, charge: 1, range: 16,
        tier: "Cấm Thư", tierColor: "dark_purple", symbol: "☢",
        name: "I am Atomic", color: "light_purple",
        aura: "minecraft:reverse_portal", burst: "minecraft:flash",
        desc: "Bùng nổ năng lượng nguyên tử quét sạch diện rộng"
    },
    fuga: {
        skill: "FUGA", sub: 0, charge: 1, range: 28,
        tier: "Cấm Thư", tierColor: "gold", symbol: "🔥",
        name: "Fuga", color: "gold",
        aura: "minecraft:soul_fire_flame", burst: "minecraft:flame",
        desc: "Mũi tên hỏa ngục thiêu rụi vùng rộng"
    },

    // ── Nhóm Vô Hạn (Blue / Red / Hollow Purple / Event Horizon) ──
    purple_blue: {
        skill: "PURPLE", sub: 4, charge: 1, range: 24,
        tier: "Cổ Thư", tierColor: "blue", symbol: "●",
        name: "Blue (Lapse)", color: "blue",
        aura: "minecraft:soul_fire_flame", burst: "minecraft:soul_fire_flame",
        desc: "Cầu lực hút màu xanh cuốn mọi kẻ địch"
    },
    purple_red: {
        skill: "PURPLE", sub: 1, charge: 1, range: 28,
        tier: "Cổ Thư", tierColor: "red", symbol: "●",
        name: "Red (Reversal)", color: "red",
        aura: "minecraft:crimson_spore", burst: "minecraft:flame",
        desc: "Xung lực đẩy màu đỏ nổ cực mạnh"
    },
    purple_shot: {
        skill: "PURPLE", sub: 0, charge: 1, range: 32,
        tier: "Cấm Thư", tierColor: "dark_purple", symbol: "◉",
        name: "Hollow Purple", color: "dark_purple",
        aura: "minecraft:witch", burst: "minecraft:dragon_breath",
        desc: "Hư Thức: Tử bắn xuyên thẳng mục tiêu"
    },
    purple_small: {
        skill: "PURPLE", sub: 3, charge: 1, range: 28,
        tier: "Cổ Thư", tierColor: "light_purple", symbol: "◉",
        name: "Small Purple", color: "light_purple",
        aura: "minecraft:dragon_breath", burst: "minecraft:witch",
        desc: "Tử cầu thu nhỏ tốc độ cao"
    },
    purple_nuke: {
        skill: "PURPLE", sub: 2, charge: 1, range: 20,
        tier: "Cấm Thư", tierColor: "dark_purple", symbol: "☢",
        name: "Purple Nuke", color: "dark_purple",
        aura: "minecraft:dragon_breath", burst: "minecraft:flash",
        desc: "Vụ nổ Hư Thức: Tử toàn diện"
    },
    event_horizon: {
        skill: "PURPLE", sub: 5, charge: 1, range: 12,
        tier: "Lãnh Địa", tierColor: "aqua", symbol: "✧",
        name: "Event Horizon", color: "aqua",
        aura: "minecraft:end_rod", burst: "minecraft:portal",
        desc: "Khai triển lãnh địa chân không vô hạn"
    },

    // ── Nhóm Block Dominion ──
    dominion_volley: {
        skill: "BLOCK_DOMINION", sub: 0, charge: 1, range: 24,
        tier: "Cổ Thư", tierColor: "green", symbol: "◆",
        name: "Block Dominion (Loạt)", color: "green",
        aura: "minecraft:happy_villager", burst: "minecraft:poof",
        desc: "Triệu hồi loạt khối oanh tạc mục tiêu"
    },
    dominion_single: {
        skill: "BLOCK_DOMINION", sub: 1, charge: 1, range: 28,
        tier: "Cổ Thư", tierColor: "green", symbol: "◆",
        name: "Block Dominion (Đơn)", color: "dark_green",
        aura: "minecraft:composter", burst: "minecraft:poof",
        desc: "Phóng 1 khối công phá chính xác"
    },

    // ── Nhóm Băng (Ice Domain) ──
    ice_domain: {
        skill: "ICE_DOMAIN", sub: 0, charge: 1, range: 16,
        tier: "Lãnh Địa", tierColor: "aqua", symbol: "❄",
        name: "Ice Domain", color: "aqua",
        aura: "minecraft:snowflake", burst: "minecraft:snowflake",
        desc: "Khai triển lãnh địa băng đóng băng thời gian"
    },
    ice_lance: {
        skill: "ICE_DOMAIN", sub: 1, charge: 1, range: 28,
        tier: "Cổ Thư", tierColor: "aqua", symbol: "❄",
        name: "Frost Lance", color: "aqua",
        aura: "minecraft:snowflake", burst: "minecraft:item_snowball",
        desc: "Phóng thương băng xuyên phá mục tiêu"
    },
    ice_aura: {
        skill: "ICE_DOMAIN", sub: 2, charge: 1, range: 10,
        tier: "Cổ Thư", tierColor: "aqua", symbol: "❄",
        name: "Frost Aura", color: "white",
        aura: "minecraft:cloud", burst: "minecraft:snowflake",
        desc: "Bùng phát hàn khí xung quanh bản thân"
    },
    ice_slash: {
        skill: "ICE_DOMAIN", sub: 3, charge: 1, range: 24,
        tier: "Cổ Thư", tierColor: "aqua", symbol: "❄",
        name: "Ice Slash", color: "aqua",
        aura: "minecraft:snowflake", burst: "minecraft:sweep_attack",
        desc: "Nhát chém băng sắc lẹm phía trước"
    },

    // ── Nhóm Huyết Đền (Crimson Shrine) ──
    crimson_shrine: {
        skill: "CRIMSON_SHRINE", sub: 0, charge: 1, range: 12,
        tier: "Lãnh Địa", tierColor: "dark_red", symbol: "🩸",
        name: "Malevolent Shrine", color: "dark_red",
        aura: "minecraft:crimson_spore", burst: "minecraft:lava",
        desc: "Khai triển Phục Ma Ngự Trù Tử"
    },
    crimson_rend: {
        skill: "CRIMSON_SHRINE", sub: 1, charge: 1, range: 24,
        tier: "Cổ Thư", tierColor: "red", symbol: "🗡",
        name: "Rend (Dismantle)", color: "red",
        aura: "minecraft:crimson_spore", burst: "minecraft:sweep_attack",
        desc: "Phóng nhát chém vô hình cắt xé phía trước"
    },
    crimson_cleave: {
        skill: "CRIMSON_SHRINE", sub: 2, charge: 1, range: 20,
        tier: "Cổ Thư", tierColor: "red", symbol: "🗡",
        name: "Cleave", color: "dark_red",
        aura: "minecraft:damage_indicator", burst: "minecraft:sweep_attack",
        desc: "Liên trảm cận/trung tầm cường lực"
    },
    crimson_world_slash: {
        skill: "CRIMSON_SHRINE", sub: 3, charge: 1, range: 28,
        tier: "Cấm Thư", tierColor: "dark_red", symbol: "☢",
        name: "World Slash", color: "dark_red",
        aura: "minecraft:sweep_attack", burst: "minecraft:flash",
        desc: "Trảm Kích Cắt Đôi Thế Giới"
    }
};

var DD_GW_SCROLL_IDS = Object.keys(DD_GW_SCROLLS);

function ddGwEnsureClasses() {
    if (ddGwClassesTried) {
        return (ddGwApiCls != null && ddGwSkillCls != null && ddGwCastOptCls != null && ddGwVec3Cls != null);
    }
    ddGwClassesTried = true;
    try {
        ddGwApiCls = Java.loadClass("net.godwand.api.GodWandApi");
        ddGwSkillCls = Java.loadClass("net.godwand.api.GodWandSkill");
        ddGwCastOptCls = Java.loadClass("net.godwand.api.CastOptions");
        ddGwVec3Cls = Java.loadClass("net.minecraft.world.phys.Vec3");
        console.info("[DOOMSDAY-SCROLL] Loaded GodWand API classes OK (24 spell scrolls ready).");
        return true;
    } catch (e) {
        console.error("[DOOMSDAY-SCROLL] Cannot load GodWand API classes: " + e);
        return false;
    }
}

function ddGwReadScrollId(itemStack) {
    try {
        if (!itemStack || itemStack.isEmpty()) return "";
        if (String(itemStack.id) !== DD_GW_BASE_ITEM) return "";
        var nbt = itemStack.nbt;
        if (!nbt || !nbt.contains("doomsday_scroll")) return "";
        return String(nbt.getString("doomsday_scroll") || "");
    } catch (e) {
        return "";
    }
}

function ddGwCreateScrollItem(scrollId, count) {
    var def = DD_GW_SCROLLS[scrollId];
    if (!def) return null;
    var amt = Math.max(1, Math.min(64, Math.floor(Number(count) || 1)));

    var titleJson = JSON.stringify({
        text: def.symbol + " " + def.tier + ": " + def.name + " " + def.symbol,
        color: def.color,
        bold: true,
        italic: false
    });
    var loreList = [
        JSON.stringify({ text: "━━━━━━━━━━━━━━━━━━━━━━━━━━", color: "dark_gray", italic: false }),
        JSON.stringify({ text: "» " + def.desc, color: "white", italic: false }),
        JSON.stringify({ text: "» Nhóm: God Wand • " + def.tier, color: def.tierColor, italic: false }),
        JSON.stringify({ text: "» Chuột phải: Kích hoạt (MẤT SAU 1 LẦN DÙNG)", color: "yellow", bold: true, italic: false }),
        JSON.stringify({ text: "» An toàn: Không phá địa hình", color: "green", italic: false }),
        JSON.stringify({ text: "━━━━━━━━━━━━━━━━━━━━━━━━━━", color: "dark_gray", italic: false })
    ];

    var cmdVal = 7700 + Math.max(0, DD_GW_SCROLL_IDS.indexOf(scrollId));
    var nbt = {
        doomsday_scroll: scrollId,
        Recipes: [],
        HideFlags: 127,
        CustomModelData: cmdVal,
        Enchantments: [{ id: "minecraft:unbreaking", lvl: 1 }],
        display: {
            Name: titleJson,
            Lore: loreList
        }
    };
    var stack = Item.of(DD_GW_BASE_ITEM, amt, nbt);
    // Chuyển số từ double (Rhino) sang đúng kiểu int/short chuẩn NBT để sạch log & tương thích mọi mod
    try {
        if (stack && stack.nbt) {
            stack.nbt.putInt("HideFlags", 127);
            stack.nbt.putInt("CustomModelData", cmdVal);
            var enchList = stack.nbt.getList("Enchantments", 10);
            if (enchList && enchList.size() > 0) {
                enchList.getCompound(0).putShort("lvl", 1);
            }
        }
    } catch (nbtErr) {}
    return stack;
}

function ddGwComputeTargetVec(player, range) {
    var eyeX = Number(player.x);
    var eyeY = Number(player.y) + 1.62;
    var eyeZ = Number(player.z);
    try {
        if (typeof player.getEyePosition === "function") {
            var ep = player.getEyePosition(1.0);
            if (ep) {
                eyeX = Number(ep.x());
                eyeY = Number(ep.y());
                eyeZ = Number(ep.z());
            }
        }
    } catch (eEye) {}

    try {
        if (typeof player.rayTrace === "function") {
            var hit = player.rayTrace(range, false);
            if (hit && hit.entity) {
                var ent = hit.entity;
                return new ddGwVec3Cls(Number(ent.x), Number(ent.y) + 1.0, Number(ent.z));
            }
            if (hit && hit.block) {
                return new ddGwVec3Cls(Number(hit.block.x) + 0.5, Number(hit.block.y) + 1.0, Number(hit.block.z) + 0.5);
            }
        }
    } catch (eRay) {}

    var yawRad = (Number(player.yaw) || 0) * 3.141592653589793 / 180.0;
    var pitchRad = (Number(player.pitch) || 0) * 3.141592653589793 / 180.0;
    var dx = -Math.sin(yawRad) * Math.cos(pitchRad);
    var dy = -Math.sin(pitchRad);
    var dz = Math.cos(yawRad) * Math.cos(pitchRad);
    return new ddGwVec3Cls(eyeX + dx * range, eyeY + dy * range, eyeZ + dz * range);
}

function ddGwActionbar(server, playerName, text, color) {
    server.runCommandSilent("title " + playerName + " actionbar " + JSON.stringify({ text: text, color: color }));
}

ItemEvents.rightClicked(DD_GW_BASE_ITEM, function (event) {
    var stack = event.item;
    var scrollId = ddGwReadScrollId(stack);
    if (!scrollId) return;

    // QUAN TRỌNG: Trong KubeJS, event.cancel() ném EventExit và cắt ngang hàm ngay lập tức!
    // Vì vậy PHẢI đặt event.cancel() trong finally để luôn thi triển phép trước rồi mới chặn hành vi gốc của Knowledge Book.
    try {
        var def = DD_GW_SCROLLS[scrollId];
        var player = event.player;
        var server = event.server;
        if (!def || !player || !server) return;
        if (player.level && player.level.isClientSide && player.level.isClientSide()) return;

        var pName = String(player.username);
        var now = Date.now();
        if (ddGwLastCastMs[pName] && (now - ddGwLastCastMs[pName]) < DD_GW_DEBOUNCE_MS) {
            return;
        }
        ddGwLastCastMs[pName] = now;

        if (!ddGwEnsureClasses()) {
            ddGwActionbar(server, pName, "✗ Chưa nạp được API God Wand!", "red");
            return;
        }

        var ok = false;
        try {
            var skillEnum = ddGwSkillCls.valueOf(def.skill);
            var opts = new ddGwCastOptCls(def.charge, false, false, def.sub);
            var targetVec = ddGwComputeTargetVec(player, def.range);
            ok = Boolean(ddGwApiCls.castAsEntity(player, skillEnum, targetVec, opts));
        } catch (castErr) {
            console.error("[DOOMSDAY-SCROLL] Cast error '" + scrollId + "': " + castErr);
            ok = false;
        }
        console.info("[DOOMSDAY-SCROLL] Cast '" + scrollId + "' by " + pName + " -> ok=" + ok);

        if (!ok) {
            ddGwActionbar(server, pName, "✗ Chưa thể kích hoạt " + def.name + " (đang thi triển chiêu khác hoặc bị khóa)", "red");
            return;
        }

        // Vung tay như cầm gậy phép God Wand rồi tiêu hao đúng 1 cuốn sách phép
        try {
            if (typeof player.swing === "function") {
                player.swing();
            }
        } catch (swErr) {}

        try {
            stack.shrink(1);
        } catch (shErr) {
            try { stack.count = stack.count - 1; } catch (shErr2) {}
        }

        var px = Number(player.x).toFixed(1);
        var py = (Number(player.y) + 1.1).toFixed(1);
        var pz = Number(player.z).toFixed(1);
        server.runCommandSilent("particle " + def.burst + " " + px + " " + py + " " + pz + " 0.7 0.7 0.7 0.08 24 force @a");
        server.runCommandSilent("playsound minecraft:entity.illusioner.cast_spell master @a " + px + " " + py + " " + pz + " 0.9 1.0");
        server.runCommandSilent("playsound minecraft:block.enchantment_table.use master @a " + px + " " + py + " " + pz + " 0.8 1.25");
        ddGwActionbar(server, pName, def.symbol + " Đã kích hoạt: " + def.name + " (cuộn phép đã tan biến)", def.color);
    } finally {
        event.cancel();
    }
});

// Vòng hạt hào quang nhận diện riêng khi cầm sách phép trên tay (khác hẳn Enchanted Book!)
ServerEvents.tick(function (event) {
    ddGwTickCount = ddGwTickCount + 1;
    if (ddGwTickCount % DD_GW_AURA_INTERVAL_TICKS !== 0) return;

    var server = event.server;
    if (!server) return;

    var players = server.players;
    for (var i = 0; i < players.length; i++) {
        try {
            var p = players[i];
            if (!p || !p.isAlive()) continue;
            var sid = ddGwReadScrollId(p.mainHandItem);
            if (!sid) sid = ddGwReadScrollId(p.offHandItem);
            if (!sid) continue;

            var def = DD_GW_SCROLLS[sid];
            if (!def) continue;
            var px = Number(p.x).toFixed(2);
            var py = (Number(p.y) + 1.05).toFixed(2);
            var pz = Number(p.z).toFixed(2);
            server.runCommandSilent("particle " + def.aura + " " + px + " " + py + " " + pz + " 0.45 0.55 0.45 0.02 3 normal @a");
        } catch (auraErr) {}
    }
});

PlayerEvents.loggedOut(function (event) {
    try {
        delete ddGwLastCastMs[String(event.player.username)];
    } catch (e) {}
});

function ddGwFindPlayer(server, name) {
    var target = String(name || "").trim().toLowerCase();
    var players = server.players;
    for (var i = 0; i < players.length; i++) {
        if (String(players[i].username).toLowerCase() === target) {
            return players[i];
        }
    }
    return null;
}

ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    var Arguments = event.arguments;

    event.register(
        Commands.literal("doomsday_scroll")
            .requires(function (src) { return src.hasPermission(2); })
            .then(
                Commands.literal("list").executes(function (ctx) {
                    var src = ctx.source;
                    var p = src.player;
                    var srv = src.server;
                    if (!p) {
                        src.sendSuccess(Text.gold("24 mã sách phép: " + DD_GW_SCROLL_IDS.join(", ")), false);
                        return 1;
                    }
                    var parts = [
                        { text: "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" },
                        { text: "✦ DANH SÁCH 24 SÁCH PHÉP GOD WAND ✦\n", color: "gold", bold: true },
                        { text: "  (Bấm trực tiếp để nhận 1 cuốn — dùng 1 lần là mất)\n", color: "gray", italic: true }
                    ];
                    for (var i = 0; i < DD_GW_SCROLL_IDS.length; i++) {
                        var id = DD_GW_SCROLL_IDS[i];
                        var def = DD_GW_SCROLLS[id];
                        parts.push({
                            text: "  " + def.symbol + " [" + def.tier + ": " + def.name + "] (" + id + ")\n",
                            color: def.color,
                            clickEvent: { action: "run_command", value: "/doomsday_scroll give " + String(p.username) + " " + id + " 1" },
                            hoverEvent: { action: "show_text", value: def.desc + " — bấm để nhận" }
                        });
                    }
                    parts.push({ text: "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" });
                    srv.runCommandSilent("tellraw " + String(p.username) + " " + JSON.stringify(parts));
                    return 1;
                })
            )
            .then(
                Commands.literal("all")
                    .then(
                        Commands.argument("player_name", Arguments.STRING.create(event))
                            .executes(function (ctx) {
                                var targetName = String(Arguments.STRING.getResult(ctx, "player_name"));
                                var target = ddGwFindPlayer(ctx.source.server, targetName);
                                if (!target) {
                                    ctx.source.sendFailure(Text.red("Không tìm thấy người chơi online: " + targetName));
                                    return 0;
                                }
                                for (var i = 0; i < DD_GW_SCROLL_IDS.length; i++) {
                                    var it = ddGwCreateScrollItem(DD_GW_SCROLL_IDS[i], 1);
                                    if (it) target.give(it);
                                }
                                ctx.source.sendSuccess(Text.green("[Scroll] Đã phát đủ 24 cuốn sách phép cho " + String(target.username) + "!"), false);
                                return 1;
                            })
                    )
            )
            .then(
                Commands.literal("give")
                    .then(
                        Commands.argument("player_name", Arguments.STRING.create(event))
                            .then(
                                Commands.argument("scroll_id", Arguments.STRING.create(event))
                                    .executes(function (ctx) {
                                        var targetName = String(Arguments.STRING.getResult(ctx, "player_name"));
                                        var scrollId = String(Arguments.STRING.getResult(ctx, "scroll_id")).toLowerCase();
                                        var target = ddGwFindPlayer(ctx.source.server, targetName);
                                        if (!target) {
                                            ctx.source.sendFailure(Text.red("Không tìm thấy người chơi online: " + targetName));
                                            return 0;
                                        }
                                        var item = ddGwCreateScrollItem(scrollId, 1);
                                        if (!item) {
                                            ctx.source.sendFailure(Text.red("Không tìm thấy mã phép: " + scrollId + " (dùng /doomsday_scroll list)"));
                                            return 0;
                                        }
                                        target.give(item);
                                        ctx.source.sendSuccess(Text.green("[Scroll] Đã phát " + DD_GW_SCROLLS[scrollId].name + " x1 cho " + String(target.username)), false);
                                        return 1;
                                    })
                                    .then(
                                        Commands.argument("count", Arguments.INTEGER.create(event))
                                            .executes(function (ctx) {
                                                var targetName = String(Arguments.STRING.getResult(ctx, "player_name"));
                                                var scrollId = String(Arguments.STRING.getResult(ctx, "scroll_id")).toLowerCase();
                                                var count = Number(Arguments.INTEGER.getResult(ctx, "count")) || 1;
                                                var target = ddGwFindPlayer(ctx.source.server, targetName);
                                                if (!target) {
                                                    ctx.source.sendFailure(Text.red("Không tìm thấy người chơi online: " + targetName));
                                                    return 0;
                                                }
                                                var item = ddGwCreateScrollItem(scrollId, count);
                                                if (!item) {
                                                    ctx.source.sendFailure(Text.red("Không tìm thấy mã phép: " + scrollId + " (dùng /doomsday_scroll list)"));
                                                    return 0;
                                                }
                                                target.give(item);
                                                ctx.source.sendSuccess(Text.green("[Scroll] Đã phát " + DD_GW_SCROLLS[scrollId].name + " x" + count + " cho " + String(target.username)), false);
                                                return 1;
                                            })
                                    )
                            )
                    )
            )
    );
});
