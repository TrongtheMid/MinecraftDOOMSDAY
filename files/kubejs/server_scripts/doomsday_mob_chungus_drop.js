// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Tỉ lệ 1% rơi Chungus Emerald từ quái thường khi người chơi tiêu diệt
// Chạy 100% phía Server (server_scripts) -> không cần cập nhật client!
// - Áp dụng cho mọi quái thù địch thường (Vanilla, Mod, Macabre thường, Cult of Azazel thường).
// - Loại trừ toàn bộ Boss, Big Chungus (đã có rule rơi 1-5 CE riêng), pet/maid/dân làng, thực thể triệu hồi/vô tri.
// - Chỉ tính khi người chơi trực tiếp/gián tiếp tiêu diệt (cận chiến, cung, phép...) để tránh farm AFK bằng lava/rơi vực.
// - Lệnh OP (lưu vĩnh viễn): /cedrop status | on | off | chance <phần trăm> | reset

var DD_CD_DATA_KEY = "doomsday_chungus_drop";
var DD_CD_CFG_VER = 3;
var DD_CD_CFG = {
    enabled: true,
    chance: 0.01 // 1%
};

var DD_CD_EXCLUDED = {
    "minecraft:player": true,
    "minecraft:wither": true, "minecraft:ender_dragon": true,
    "minecraft:iron_golem": true, "minecraft:snow_golem": true,
    "minecraft:villager": true, "minecraft:wandering_trader": true,
    "minecraft:allay": true, "minecraft:armor_stand": true,
    "dummmmmmy:target_dummy": true,
    // Big Chungus đã có rule rơi 1-5 CE trong config/incontrol/loot.json
    "soulsweapons:big_chungus": true,
    // Bosses & boss parts
    "meetyourfight:bellringer": true, "meetyourfight:swampjaw": true,
    "meetyourfight:dame_fortuna": true, "meetyourfight:rosalyne": true,
    "dungeonnowloading:chaos_spawner": true, "dungeonnowloading:fairkeeper_boros": true,
    "dungeonnowloading:fairkeeper_ouros": true, "dungeonnowloading:fairkeeper_boros_part": true,
    "dungeonnowloading:fairkeeper_ouros_part": true,
    "irons_spellbooks:dead_king": true, "irons_spellbooks:fire_boss": true,
    "graveyard:lich": true,
    "illageandspillage:magispeller": true, "illageandspillage:spiritcaller": true,
    "illageandspillage:freakager": true, "illageandspillage:ragno": true,
    "illageandspillage:old_magispeller": true, "illageandspillage:old_freakager": true, "illageandspillage:old_ragno": true,
    "minecells:concierge": true, "minecells:conjunctivius": true,
    "minecells:spawner_rune": true, "minecells:concierge_obelisk": true,
    "minecells:conjunctivius_obelisk": true, "minecells:elite_obelisk": true, "minecells:elevator": true,
    "terramity:gob": true, "terramity:super_sniffer": true, "terramity:trial_guardian": true,
    "terramity:tg_hand": true, "terramity:enchanter_merlin": true, "terramity:sorceress_circe": true,
    "terramity:gundalf": true, "terramity:virtue": true, "terramity:ultra_sniffer": true,
    "stalwart_dungeons:awful_ghast": true, "stalwart_dungeons:nether_keeper": true,
    "stalwart_dungeons:shelterer": true, "stalwart_dungeons:shelterer_without_armor": true,
    "stalwart_dungeons:nether_wart_cocoon": true,
    "aether:slider": true, "aether:valkyrie_queen": true, "aether:sun_spirit": true,
    "lost_aether_content:aerwhale_king": true, "ancient_aether:mutated_aechor_plant": true,
    "deep_aether:eots_controller": true, "deep_aether:eots_segment": true,
    "aether_dragon:aetherdragon": true,
    "dungeons_and_combat:sunleia": true, "dungeons_and_combat:kamath": true,
    "dungeons_and_combat:weakness": true, "dungeons_and_combat:weakness_despawn": true,
    "soulsweapons:forlorn": true, "soulsweapons:warmth_entity": true, "soulsweapons:soulmass": true,
    "soulsweapons:draugr_boss": true, "soulsweapons:returning_knight": true,
    "soulsweapons:accursed_lord_boss": true, "soulsweapons:moonknight": true,
    "soulsweapons:moonknight_phase_2": true, "soulsweapons:day_stalker": true, "soulsweapons:night_prowler": true,
    "soulsweapons:night_shade": true, "soulsweapons:chaos_monarch": true,
    "legendary_monsters:posessed_paladin": true, "legendary_monsters:cloud_golem": true, "legendary_monsters:the_obliterator": true,
    "netherman:azazel": true, "netherman:azazel_human": true,
    "darkdoppelganger:dark_doppelganger": true,
    "endergetic:brood_eetle": true,
    "ec_ad:sculksaur": true,
    "macabre:morphegor": true, "macabre:morphegor_split": true,
    "macabre:valamon": true, "macabre:gomoria": true, "macabre:gomoria_clone": true,
    "macabre:baal": true, "macabre:gargamaw": true, "macabre:dead_god": true,
    "macabre:dead_god_projection": true, "macabre:the_hollow_man": true,
    "macabre:kusozu_fetus": true, "macabre:meshuggeneh": true, "macabre:tantrum": true,
    "macabre:baal_whirlpool": true, "macabre:gomoriahand": true, "macabre:valamon_bone_spike": true,
    "macabre:morphegor_bubbl": true, "macabre:baal_spawner": true, "macabre:gargamaw_spawner": true,
    "macabre:gomoria_spawner": true, "macabre:morphegor_spawner": true, "macabre:valamon_spawner": true
};

var DD_CD_HOSTILE_WHITELIST = {
    "aether:aechor_plant": true,
    "aether:evil_whirlwind": true,
    "aether_dragon:aether_naga": true,
    "illageandspillage:spirit_hand": true,
    "illageandspillage:imp": true,
    "netherman:gilded_golem": true,
    "netherman:believer": true,
    "irons_spellbooks:cultist": true,
    "irons_spellbooks:cursed_armor_stand": true,
    "friendsandfoes:mauler": true
};

var ddCdClsTried = false;
var ddCdEnemyCls = null;
var ddCdMobCatCls = null;
var ddCdTamableCls = null;

function ddCdEnsureClasses() {
    if (ddCdClsTried) return;
    ddCdClsTried = true;
    try { ddCdEnemyCls = Java.loadClass("net.minecraft.world.entity.monster.Enemy"); } catch (e1) { ddCdEnemyCls = null; }
    try { ddCdMobCatCls = Java.loadClass("net.minecraft.world.entity.MobCategory"); } catch (e2) { ddCdMobCatCls = null; }
    try { ddCdTamableCls = Java.loadClass("net.minecraft.world.entity.TamableAnimal"); } catch (e3) { ddCdTamableCls = null; }
}

function ddCdLoadCfg(srv) {
    if (!srv || !srv.persistentData) return;
    try {
        if (!srv.persistentData.contains(DD_CD_DATA_KEY)) {
            ddCdSaveCfg(srv);
            return;
        }
        var tag = srv.persistentData.getCompound(DD_CD_DATA_KEY);
        var ver = tag.contains("cfgVer") ? Number(tag.getInt("cfgVer")) : 0;
        if (ver < DD_CD_CFG_VER) { ddCdSaveCfg(srv); return; }
        if (tag.contains("enabled")) DD_CD_CFG.enabled = Boolean(tag.getBoolean("enabled"));
        if (tag.contains("chance")) {
            var c = Number(tag.getDouble("chance"));
            if (!isNaN(c) && c >= 0.0 && c <= 1.0) DD_CD_CFG.chance = c;
        }
    } catch (e) {}
}

function ddCdSaveCfg(srv) {
    if (!srv || !srv.persistentData) return;
    try {
        var tag = srv.persistentData.getCompound(DD_CD_DATA_KEY);
        tag.putInt("cfgVer", DD_CD_CFG_VER);
        tag.putBoolean("enabled", Boolean(DD_CD_CFG.enabled));
        tag.putDouble("chance", Number(DD_CD_CFG.chance));
        srv.persistentData.put(DD_CD_DATA_KEY, tag);
    } catch (e) {}
}

function ddCdGetEntityId(ent) {
    if (!ent) return "";
    try {
        if (typeof ent.getType === "function") {
            var gt = String(ent.getType() || "");
            if (gt.indexOf(":") !== -1 && gt.indexOf(" ") === -1) return gt;
        }
    } catch (e0) {}
    try {
        if (typeof ent.kjs$getType === "function") {
            var kt = String(ent.kjs$getType() || "");
            if (kt.indexOf(":") !== -1 && kt.indexOf(" ") === -1) return kt;
        }
    } catch (e1) {}
    return "";
}

function ddCdIsHostile(ent, typeId) {
    ddCdEnsureClasses();
    try {
        if (ddCdTamableCls != null && ent instanceof ddCdTamableCls) {
            if ((typeof ent.isTame === "function" && ent.isTame()) || (typeof ent.m_21824_ === "function" && ent.m_21824_())) {
                return false;
            }
        }
    } catch (e0) {}
    if (DD_CD_HOSTILE_WHITELIST[typeId]) return true;
    try { if (typeof ent.isMonster === "function" && ent.isMonster()) return true; } catch (e1) {}
    try { if (ddCdEnemyCls != null && ent instanceof ddCdEnemyCls) return true; } catch (e2) {}
    try {
        if (ddCdMobCatCls != null) {
            var et = (typeof ent.getEntityType === "function") ? ent.getEntityType()
                : ((typeof ent.m_6095_ === "function") ? ent.m_6095_() : null);
            if (et != null && typeof et !== "string") {
                var cat = (typeof et.getCategory === "function") ? et.getCategory()
                    : ((typeof et.m_20674_ === "function") ? et.m_20674_() : null);
                if (cat === ddCdMobCatCls.MONSTER) return true;
            }
        }
    } catch (e3) {}
    return false;
}

ServerEvents.loaded(function (event) {
    ddCdLoadCfg(event.server);
    console.info("[DOOMSDAY-CEDROP] Loaded OK (enabled=" + DD_CD_CFG.enabled + ", chance=" + (DD_CD_CFG.chance * 100).toFixed(2) + "%).");
});

EntityEvents.death(function (event) {
    try {
        if (!DD_CD_CFG.enabled || DD_CD_CFG.chance <= 0) return;
        var ent = event.entity;
        if (!ent || !ent.level || ent.level.isClientSide()) return;
        if (!ent.isLiving() || ent.isPlayer()) return;

        // Chỉ tính khi người chơi tiêu diệt (bao gồm cung/phép)
        var src = event.source;
        var killer = null;
        if (src) {
            try { if (src.player) killer = src.player; } catch (e1) {}
            if (!killer) {
                try { if (src.actual && src.actual.isPlayer && src.actual.isPlayer()) killer = src.actual; } catch (e2) {}
            }
        }
        if (!killer) return;

        var typeId = ddCdGetEntityId(ent);
        if (!typeId || DD_CD_EXCLUDED[typeId]) return;
        if (typeId.indexOf("touhou_little_maid:") === 0 || typeId.indexOf("dummmmmmy:") === 0) return;
        if (typeId.indexOf("summon") !== -1) return;
        if ((typeId !== "dungeonnowloading:spawner_carrier" && typeId.indexOf("spawner") !== -1) || typeId.indexOf("_projectile") !== -1) return;
        if (!ddCdIsHostile(ent, typeId)) return;

        if (Math.random() >= DD_CD_CFG.chance) return;

        var dropItem = Item.of("soulsweapons:chungus_emerald", 1);
        if (typeof ent.block !== "undefined" && ent.block && typeof ent.block.popItem === "function") {
            ent.block.popItem(dropItem);
        } else {
            var itemEnt = ent.level.createEntity("minecraft:item");
            itemEnt.x = ent.x;
            itemEnt.y = ent.y + 0.5;
            itemEnt.z = ent.z;
            itemEnt.item = dropItem;
            itemEnt.spawn();
        }
    } catch (err) {
        console.error("[DOOMSDAY-CEDROP] Error: " + err);
    }
});

ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    var Arguments = event.arguments;

    function showStatus(ctx) {
        ctx.source.sendSuccess(
            Text.gold("✦ Rớt Chungus Emerald (quái thường): ").append(
                Text.white((DD_CD_CFG.enabled ? "ĐANG BẬT" : "ĐANG TẮT")
                    + " | Tỉ lệ: " + (DD_CD_CFG.chance * 100).toFixed(2) + "%"
                    + " (loại trừ Boss & Big Chungus)")
            ), false
        );
        return 1;
    }

    event.register(
        Commands.literal("cedrop")
            .requires(function (src) { return src.hasPermission(2); })
            .executes(showStatus)
            .then(Commands.literal("status").executes(showStatus))
            .then(Commands.literal("on").executes(function (ctx) {
                DD_CD_CFG.enabled = true;
                ddCdSaveCfg(ctx.source.server);
                ctx.source.sendSuccess(Text.green("✓ ĐÃ BẬT rớt Chungus Emerald (" + (DD_CD_CFG.chance * 100).toFixed(2) + "%)."), false);
                return 1;
            }))
            .then(Commands.literal("off").executes(function (ctx) {
                DD_CD_CFG.enabled = false;
                ddCdSaveCfg(ctx.source.server);
                ctx.source.sendSuccess(Text.yellow("Đã TẮT rớt Chungus Emerald từ quái thường."), false);
                return 1;
            }))
            .then(Commands.literal("reset").executes(function (ctx) {
                DD_CD_CFG.enabled = true;
                DD_CD_CFG.chance = 0.01;
                ddCdSaveCfg(ctx.source.server);
                ctx.source.sendSuccess(Text.gold("↺ Đã đặt lại mặc định: BẬT, 1.00%."), false);
                return 1;
            }))
            .then(
                Commands.literal("chance").then(
                    Commands.argument("phan_tram", Arguments.STRING.create(event)).executes(function (ctx) {
                        var raw = String(Arguments.STRING.getResult(ctx, "phan_tram") || "").trim().replace(",", ".");
                        var pct = parseFloat(raw);
                        if (isNaN(pct) || pct < 0 || pct > 100) {
                            ctx.source.sendFailure(Text.red("Nhập tỉ lệ phần trăm từ 0 đến 100 (VD: /cedrop chance 0.5)"));
                            return 0;
                        }
                        DD_CD_CFG.chance = pct / 100.0;
                        DD_CD_CFG.enabled = true;
                        ddCdSaveCfg(ctx.source.server);
                        ctx.source.sendSuccess(Text.green("✓ Đã đặt tỉ lệ rớt Chungus Emerald = " + pct.toFixed(2) + "%."), false);
                        return 1;
                    })
                )
            )
    );
});
