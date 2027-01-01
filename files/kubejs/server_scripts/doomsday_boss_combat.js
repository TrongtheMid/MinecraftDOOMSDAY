// priority: 6
// MODDOOMSDAY — Cân bằng Sát Thương Boss & Chống Đứng Tank Hút Máu Cận Chiến
// Hook từ kubejs/startup_scripts/doomsday_boss_combat_hook.js (100% server-side).
//
// 4 cơ chế kết hợp (đã cân chỉnh theo công thức giáp ApothicAttributes & đồ thực tế của team):
//   1. Nhân x3.1 sát thương thực tế của Boss Chặng 1-6 & Phụ (gồm cận chiến, đạn, phép, skill — tăng +30% từ x2.4).
//      Ngoại lệ: Corrupted Lich (graveyard:lich, 30/70 dame gốc) nhân riêng x1.95 -> 58.5/136.5 dame;
//      Macabre (Chặng 7, đã có sẵn bossDamageMultiplier = 3.6) nhân thêm x1.3 (+30%).
//   2. Xuyên Giáp Tối Thiểu (LivingDamageEvent, sau khi trừ giáp & Protection):
//      - Né (dodge) hoặc đỡ (guard/parry/khiên) thành công -> 0 sát thương, không dính hiệu ứng.
//      - Ăn đòn cận chiến (<= 5.5 block hoặc đánh trực tiếp): tối thiểu 15% máu tối đa / đòn.
//      - Ăn đòn tầm xa (> 5.5 block): tối thiểu 9% máu tối đa / đòn.
//      - Cooldown 1.0s/người để tránh tia/lửa multi-hit gây chết tức thì.
//   3. Phá Thủ — Áp lực cận chiến khi đứng lì ăn đòn liên tiếp (duy trì 6 giây, tối đa 4 tầng):
//      - Tầng 1: x1.0 | Tầng 2: x1.15 | Tầng 3: x1.30 | Tầng 4: x1.45 sát thương sau giáp.
//      - Biết né/đỡ/lùi ra 6 giây -> tự xóa stack về 0.
//   4. Vết Thương Sâu — Khắc chế hút máu & hồi máu trong 3 giây sau khi trúng đòn Boss:
//      - Tầng 1: giảm 70% hồi máu & hút máu (còn 30% hiệu lực).
//      - Tầng 2+: giảm 90% hồi máu & hút máu (còn 10% hiệu lực).
//      - Né được 3 giây -> hồi máu & hút máu trở lại 100%.
//   5. Hấp Thụ Sinh Lực: khi Boss hạ gục 1 người chơi (kể cả chết do hiệu ứng ngay sau khi bị Boss đánh trong 10s),
//      Boss lập tức hồi +15% máu tối đa và thông báo cho cả đội.
//   6. Trần Sát Thương Vũ Khí Cận Chiến & Khóa Phần % Máu Cộng Thêm:
//      - Sát thương gốc của vũ khí cận chiến gây ra bao nhiêu giữ nguyên (trần tổng cận chiến 1,111 HP / đòn).
//      - Phần sát thương CỘNG THÊM theo % máu (Giant Slaying, Ngọc Tyrannical, Bleed, Frost, Unequal Exchange,
//        Lethality Nightfall/Gael/Grievance/Sacrifice/Vehemence/Violence, EFN BroadBlade/Blood Explosion/Yamato/HF-Blade):
//        chỉ cộng thêm tối đa 0.5%-1.0% máu tối đa của mục tiêu (không cắt vào dame gốc của vũ khí, tổng không vượt quá 1,111 HP).
//      - Âm thầm kẹp sát thương, không gửi thông báo cho người chơi khi chạm trần.
//
// Lệnh OP (lưu vĩnh viễn): /bossdmg status | on | off | mult <số> | macabre <số> | killheal <%> | meleecap <số> | pctcap <%> | reset

var DD_BC_DATA_KEY = "doomsday_boss_combat";
var DD_BC_CFG_VER = 10;

var DD_BC_DEFAULTS = {
    enabled: true,
    bossMult: 3.1,          // Hệ số nhân dame cho boss Chặng 1-6 & Phụ (tăng ~+30% từ x2.4)
    macabreMult: 1.3,       // Tăng +30% cho Macabre (trên nền bossDamageMultiplier = 3.6)
    lichMult: 1.95,         // Corrupted Lich (30/70 gốc) x1.95 -> 58.5/136.5 dame (+30% từ x1.5)
    meleeFloorPct: 0.15,    // Tối thiểu 15% maxHP sau giáp khi ăn đòn cận chiến (<= 5.5m)
    rangedFloorPct: 0.09,   // Tối thiểu 9% maxHP sau giáp khi ăn đòn tầm xa (> 5.5m)
    stackBonusPct: 0.15,    // +15% sát thương sau giáp mỗi tầng Phá Thủ (từ tầng 2)
    maxStacks: 4,           // Tối đa 4 tầng (+45% ở tầng 4)
    stackWindowMs: 6000,    // 6 giây không dính đòn -> xóa stack
    antiHealDurationMs: 3000, // 3 giây giảm hồi/hút máu
    antiHealKeep1: 0.30,    // Tầng 1: còn 30% hồi máu (giảm 70%)
    antiHealKeep2: 0.10,    // Tầng 2+: còn 10% hồi máu (giảm 90%)
    killHealPct: 0.15,      // Hồi 15% máu tối đa cho Boss khi giết được 1 người chơi
    killCreditWindowMs: 10000, // 10 giây tính công giết nếu người chơi chết do lửa/chảy máu sau đòn Boss
    meleeDmgCap: 1111.0,    // Trần sát thương tối đa 1,111 HP / đòn cho vũ khí cận chiến của người chơi
    pctDmgCap: 0.01,        // Trần phần sát thương CỘNG THÊM theo % máu: tối đa 1.0% maxHP / đòn (giữ nguyên dame vũ khí)
    pctDmgFloorHp: 2.0,     // Sàn 2 HP cho quái máu rất nhỏ để tránh kẹp lỗi về 0
    hitCooldownMs: 1000,    // Cooldown 1.0s chống multi-hit tick
    meleeDist: 5.5,
    minPreArmorForFloor: 6.0
};

var DD_BC_EXEMPT_MULT_BOSSES = {
    "graveyard:lich": true // Corrupted Lich đã có sẵn 30 (P1) / 70 (P2) dame trong config
};

// Quái thường & quái mod thường gây Vết Thương Sâu Tầng I (-40% hồi máu gốc của ApothicAttributes, 3 giây)
// Không nhân dame x2.4, không Phá Thủ, không sàn xuyên giáp, không ghi đè làm yếu Vết Thương Sâu của Boss.
var DD_BC_GRIEVOUS_MOBS = {
    // Vanilla (6)
    "minecraft:wither_skeleton": true,
    "minecraft:husk": true,
    "minecraft:stray": true,
    "minecraft:cave_spider": true,
    "minecraft:vindicator": true,
    "minecraft:hoglin": true,
    // The Graveyard (6)
    "graveyard:ghoul": true,
    "graveyard:revenant": true,
    "graveyard:reaper": true,
    "graveyard:nightmare": true,
    "graveyard:acolyte": true,
    "graveyard:corrupted_vindicator": true,
    // Mine Cells (6)
    "minecells:leaping_zombie": true,
    "minecells:runner": true,
    "minecells:sweeper": true,
    "minecells:inquisitor": true,
    "minecells:sewers_tentacle": true,
    "minecells:shieldbearer": true,
    // Dungeons & Combat (7)
    "dungeons_and_combat:ghoul": true,
    "dungeons_and_combat:mummy": true,
    "dungeons_and_combat:torture": true,
    "dungeons_and_combat:the_aberrator": true,
    "dungeons_and_combat:the_grave_watcher": true,
    "dungeons_and_combat:remanent": true,
    "dungeons_and_combat:infernus": true,
    // Legendary Monsters (7)
    "legendary_monsters:beheaded_knight": true,
    "legendary_monsters:resurrected_knight": true,
    "legendary_monsters:haunted_knight": true,
    "legendary_monsters:flameborn_warrior": true,
    "legendary_monsters:ambusher": true,
    "legendary_monsters:annihilation_pursuer": true,
    "legendary_monsters:fractured_apostle": true,
    // Stalwart Dungeons (3)
    "stalwart_dungeons:incomplete_wither": true,
    "stalwart_dungeons:reinforced_blaze": true,
    "stalwart_dungeons:giddy_blaze": true,
    // Bygone Nether (4)
    "bygonenether:wither_skeleton_knight": true,
    "bygonenether:wraither": true,
    "bygonenether:corpor": true,
    "bygonenether:piglin_hunter": true,
    // Soulslike Weaponry (4)
    "soulsweapons:withered_demon": true,
    "soulsweapons:dark_sorcerer": true,
    "soulsweapons:remnant": true,
    "soulsweapons:rime_spectre": true,
    // Iron's Spells (4)
    "irons_spellbooks:necromancer": true,
    "irons_spellbooks:cultist": true,
    "irons_spellbooks:cryomancer": true,
    "irons_spellbooks:catacombs_zombie": true,
    // Mutant Monsters (2)
    "mutantmonsters:mutant_zombie": true,
    "mutantmonsters:mutant_enderman": true
};

var DD_BC_CFG = {
    enabled: DD_BC_DEFAULTS.enabled,
    bossMult: DD_BC_DEFAULTS.bossMult,
    macabreMult: DD_BC_DEFAULTS.macabreMult,
    killHealPct: DD_BC_DEFAULTS.killHealPct,
    meleeDmgCap: DD_BC_DEFAULTS.meleeDmgCap,
    pctDmgCap: DD_BC_DEFAULTS.pctDmgCap,
    deadlyEnabled: true
};

// Nhóm Quái Ác Mộng / Tinh Anh End-Game — gây áp lực cực nặng kể cả với full giáp Apotheosis Protection VIII
// Tier S (13 quái): x3.5 dame trước giáp + sàn xuyên giáp 22% maxHP + Vết Thương Sâu II (-90%, 3s) + Phá Thủ I (+20%, 4s)
// Tier A (22 quái): x2.5 dame trước giáp + sàn xuyên giáp 14% maxHP + Vết Thương Sâu I (-70%, 3s)
// Né/đỡ thành công -> 0 dame, không hiệu ứng; cooldown 1.0s/người; KHÔNG hồi máu cho boss khi giết người.
var DD_BC_DEADLY_MOBS = {
    // Tier S (13)
    "minecraft:warden":                       { tier: "S", mult: 3.5, floorPct: 0.22, grievAmp: 1, sunder: true },
    "mutantmonsters:mutant_zombie":           { tier: "S", mult: 3.5, floorPct: 0.22, grievAmp: 1, sunder: true },
    "mutantmonsters:mutant_enderman":         { tier: "S", mult: 3.5, floorPct: 0.22, grievAmp: 1, sunder: true },
    "mutantmonsters:mutant_creeper":          { tier: "S", mult: 3.5, floorPct: 0.22, grievAmp: 1, sunder: true },
    "mutantmonsters:mutant_skeleton":         { tier: "S", mult: 3.5, floorPct: 0.22, grievAmp: 1, sunder: true },
    "legendary_monsters:annihilation_pursuer":{ tier: "S", mult: 3.5, floorPct: 0.22, grievAmp: 1, sunder: true },
    "legendary_monsters:fractured_apostle":   { tier: "S", mult: 3.5, floorPct: 0.22, grievAmp: 1, sunder: true },
    "dungeons_and_combat:the_aberrator":      { tier: "S", mult: 3.5, floorPct: 0.22, grievAmp: 1, sunder: true },
    "dungeons_and_combat:the_grave_watcher":  { tier: "S", mult: 3.5, floorPct: 0.22, grievAmp: 1, sunder: true },
    "graveyard:reaper":                       { tier: "S", mult: 3.5, floorPct: 0.22, grievAmp: 1, sunder: true },
    "graveyard:nightmare":                    { tier: "S", mult: 3.5, floorPct: 0.22, grievAmp: 1, sunder: true },
    "soulsweapons:frost_giant":               { tier: "S", mult: 3.5, floorPct: 0.22, grievAmp: 1, sunder: true },
    "soulsweapons:withered_demon":            { tier: "S", mult: 3.5, floorPct: 0.22, grievAmp: 1, sunder: true },
    // Tier A (22)
    "minecraft:wither_skeleton":              { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "minecraft:piglin_brute":                 { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "minecraft:vindicator":                   { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "minecraft:ravager":                      { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "legendary_monsters:beheaded_knight":     { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "legendary_monsters:resurrected_knight":  { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "legendary_monsters:haunted_knight":      { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "legendary_monsters:flameborn_warrior":   { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "bygonenether:wither_skeleton_knight":    { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "minecells:inquisitor":                   { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "minecells:sweeper":                      { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "minecells:runner":                       { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "stalwart_dungeons:incomplete_wither":    { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "dungeons_and_combat:infernus":           { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "dungeons_and_combat:torture":            { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "irons_spellbooks:necromancer":           { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "irons_spellbooks:archevoker":            { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "irons_spellbooks:cryomancer":            { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "irons_spellbooks:pyromancer":            { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "terramity:elite_skeleton":               { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "terramity:hellrok":                      { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false },
    "terramity:uvogre":                       { tier: "A", mult: 2.5, floorPct: 0.14, grievAmp: 0, sunder: false }
};

var ddBcDeadlyCd = {};

var DD_BC_BOSS_ENTITIES = {
    // Vanilla
    "minecraft:wither": true,
    "minecraft:ender_dragon": true,
    // Meet Your Fight
    "meetyourfight:bellringer": true,
    "meetyourfight:swampjaw": true,
    "meetyourfight:dame_fortuna": true,
    "meetyourfight:rosalyne": true,
    // Dungeon Now Loading
    "dungeonnowloading:chaos_spawner": true,
    "dungeonnowloading:fairkeeper_boros": true,
    "dungeonnowloading:fairkeeper_ouros": true,
    "dungeonnowloading:fairkeeper_boros_part": true,
    "dungeonnowloading:fairkeeper_ouros_part": true,
    // Iron's Spells & Graveyard
    "irons_spellbooks:dead_king": true,
    "irons_spellbooks:fire_boss": true,
    "graveyard:lich": true,
    // Illage & Spillage (Raid Bosses)
    "illageandspillage:magispeller": true,
    "illageandspillage:spiritcaller": true,
    "illageandspillage:freakager": true,
    "illageandspillage:ragno": true,
    // Minecells
    "minecells:concierge": true,
    "minecells:conjunctivius": true,
    // Terramity
    "terramity:gob": true,
    "terramity:super_sniffer": true,
    "terramity:trial_guardian": true,
    "terramity:tg_hand": true,
    "terramity:enchanter_merlin": true,
    "terramity:sorceress_circe": true,
    "terramity:gundalf": true,
    "terramity:virtue": true,
    "terramity:ultra_sniffer": true,
    // Stalwart Dungeons
    "stalwart_dungeons:awful_ghast": true,
    "stalwart_dungeons:nether_keeper": true,
    "stalwart_dungeons:shelterer": true,
    "stalwart_dungeons:shelterer_without_armor": true,
    // The Aether & Addons
    "aether:slider": true,
    "aether:valkyrie_queen": true,
    "aether:sun_spirit": true,
    "lost_aether_content:aerwhale_king": true,
    "ancient_aether:mutated_aechor_plant": true,
    "deep_aether:eots_controller": true,
    "deep_aether:eots_segment": true,
    "aether_dragon:aetherdragon": true,
    // Dungeons & Combat
    "dungeons_and_combat:sunleia": true,
    "dungeons_and_combat:kamath": true,
    // Marium's Soulslike Weaponry
    "soulsweapons:draugr_boss": true,
    "soulsweapons:returning_knight": true,
    "soulsweapons:accursed_lord_boss": true,
    "soulsweapons:moonknight": true,
    "soulsweapons:moonknight_phase_2": true,
    "soulsweapons:day_stalker": true,
    "soulsweapons:night_prowler": true,
    "soulsweapons:night_shade": true,
    "soulsweapons:chaos_monarch": true,
    // Macabre (hệ số riêng DD_BC_CFG.macabreMult)
    "macabre:morphegor": true,
    "macabre:morphegor_split": true,
    "macabre:valamon": true,
    "macabre:gomoria": true,
    "macabre:gomoria_clone": true,
    "macabre:baal": true,
    "macabre:gargamaw": true,
    "macabre:dead_god": true,
    "macabre:dead_god_projection": true,
    "macabre:the_hollow_man": true,
    // Legendary Monsters
    "legendary_monsters:posessed_paladin": true,
    "legendary_monsters:cloud_golem": true,
    "legendary_monsters:the_obliterator": true,
    // Cult of Azazel
    "netherman:azazel": true,
    "netherman:azazel_human": true,
    // Boss mới bổ sung (có thanh máu Boss)
    "darkdoppelganger:dark_doppelganger": true,
    "endergetic:brood_eetle": true,
    "ec_ad:sculksaur": true,
    "illageandspillage:old_magispeller": true,
    "illageandspillage:old_freakager": true,
    "illageandspillage:old_ragno": true,
    "macabre:kusozu_fetus": true,
    "macabre:meshuggeneh": true,
    "macabre:tantrum": true
};

var DD_BC_IGNORED_MSG_IDS = {
    "infire": true,
    "onfire": true,
    "lava": true,
    "hotfloor": true,
    "wither": true,
    "poison": true,
    "starve": true,
    "drown": true,
    "cramming": true,
    "thorns": true,
    "fall": true,
    "outofworld": true,
    "generickill": true,
    "dryout": true,
    "freeze": true,
    "bleeding": true
};

var ddBcRegTried = false;
var ddBcEntityReg = null;
var ddBcBirTried = false;
var ddBcBirEntityType = null;
var ddBcItemBirTried = false;
var ddBcBirItem = null;
var ddBcPlayerState = {}; // uuid -> { stacks, lastHitMs, lastStackMs, antiHealUntil, antiHealKeep, lastNotifyMs, lastBossEnt, lastBossId, lastBossHitMs }
var ddBcPendingHit = {};  // uuid -> { ts, bossId, isMelee, isDirect, preArmor, dist }
var ddBcCapNotify = {};   // playerUuid -> lastActionBarMs
var ddBcErrOnce = {};
var ddBcHitLogTs = {};
var ddBcFxTried = false;
var ddBcGrievousFx = null;
var ddBcSunderingFx = null;
var ddBcMobEffectInstCls = null;
var ddBcEfnTagTried = false;
var ddBcEfnBroadbladeTag = null;
var ddBcAtkAttrTried = false;
var ddBcAtkAttr = null;

function ddBcGetAttackDamage(ent) {
    if (!ent) return 10.0;
    if (!ddBcAtkAttrTried) {
        ddBcAtkAttrTried = true;
        try {
            var Attrs = Java.loadClass("net.minecraft.world.entity.ai.attributes.Attributes");
            ddBcAtkAttr = Attrs.f_22281_ || Attrs.ATTACK_DAMAGE || null;
        } catch (e) {
            ddBcAtkAttr = null;
        }
    }
    if (ddBcAtkAttr != null) {
        try {
            var v = (typeof ent.m_21133_ === "function") ? Number(ent.m_21133_(ddBcAtkAttr))
                : ((typeof ent.getAttributeValue === "function") ? Number(ent.getAttributeValue(ddBcAtkAttr)) : NaN);
            if (!isNaN(v) && v > 0) return v;
        } catch (e2) {}
    }
    return 10.0;
}

var DD_BC_LETHALITY_PCT_WEAPONS = {
    "lethality:nightfall": true,
    "lethality:gaels_greatsword": true,
    "lethality:grievance": true,
    "lethality:sacrifice": true,
    "lethality:vehemence": true,
    "lethality:violence": true
};

// Vũ khí EFN gọi thẳng player.setHealth(maxHealth) + removeNegativeEffects() trong Zandatsu,
// bỏ qua LivingHealEvent và xóa Vết Thương Sâu của Boss.
var DD_BC_EFN_HEAL_BYPASS_WEAPONS = {
    "efn:hf_blade": true,
    "efn:hf_murasama": true,
    "efn:hf_murasama_blade": true,
    "efn:hf_murasama_sheath": true
};

function ddBcHoldsEfnHealBypassWeapon(ent) {
    var held = ddBcGetHeldItemIds(ent);
    for (var i = 0; i < held.length; i++) {
        if (DD_BC_EFN_HEAL_BYPASS_WEAPONS[held[i]]) return true;
    }
    return false;
}

function ddBcGetAbsorption(ent) {
    if (!ent) return 0.0;
    try {
        if (typeof ent.m_6103_ === "function") return Math.max(0.0, Number(ent.m_6103_()) || 0.0);
        if (typeof ent.getAbsorptionAmount === "function") return Math.max(0.0, Number(ent.getAbsorptionAmount()) || 0.0);
    } catch (e) {}
    return 0.0;
}

function ddBcHasEfnBroadbladeTag(source) {
    if (!source) return false;
    if (!ddBcEfnTagTried) {
        ddBcEfnTagTried = true;
        try {
            var TagKey = Java.loadClass("net.minecraft.tags.TagKey");
            var Registries = Java.loadClass("net.minecraft.core.registries.Registries");
            var RL = Java.loadClass("net.minecraft.resources.ResourceLocation");
            var dmgRegKey = Registries.f_268580_ || Registries.DAMAGE_TYPE;
            if (dmgRegKey) {
                ddBcEfnBroadbladeTag = TagKey.m_203882_
                    ? TagKey.m_203882_(dmgRegKey, new RL("efn", "efn_broadblade_extra_damage"))
                    : TagKey.create(dmgRegKey, new RL("efn", "efn_broadblade_extra_damage"));
            }
        } catch (e) {
            ddBcEfnBroadbladeTag = null;
        }
    }
    if (!ddBcEfnBroadbladeTag) return false;
    try {
        if (typeof source.m_269533_ === "function") return Boolean(source.m_269533_(ddBcEfnBroadbladeTag));
        if (typeof source.is === "function") return Boolean(source.is(ddBcEfnBroadbladeTag));
    } catch (e2) {}
    return false;
}

function ddBcLogErrOnce(tag, err) {
    if (ddBcErrOnce[tag]) return;
    ddBcErrOnce[tag] = true;
    try { console.error("[DOOMSDAY-BOSSDMG] Error (" + tag + "): " + err); } catch (e) {}
}

function ddBcEnsureEffects() {
    if (ddBcFxTried) return (ddBcGrievousFx != null || ddBcSunderingFx != null);
    ddBcFxTried = true;
    try {
        ddBcMobEffectInstCls = Java.loadClass("net.minecraft.world.effect.MobEffectInstance");
        var RL = Java.loadClass("net.minecraft.resources.ResourceLocation");
        var gKey = new RL("attributeslib", "grievous");
        var sKey = new RL("attributeslib", "sundering");
        try {
            var ForgeReg = Java.loadClass("net.minecraftforge.registries.ForgeRegistries");
            if (ForgeReg && ForgeReg.MOB_EFFECTS) {
                ddBcGrievousFx = ForgeReg.MOB_EFFECTS.getValue(gKey);
                ddBcSunderingFx = ForgeReg.MOB_EFFECTS.getValue(sKey);
            }
        } catch (e1) {}
        if (!ddBcGrievousFx || !ddBcSunderingFx) {
            try {
                var BIR = Java.loadClass("net.minecraft.core.registries.BuiltInRegistries");
                var meReg = BIR.f_256974_ || BIR.MOB_EFFECT;
                if (meReg) {
                    if (!ddBcGrievousFx) ddBcGrievousFx = (typeof meReg.m_7745_ === "function") ? meReg.m_7745_(gKey) : meReg.get(gKey);
                    if (!ddBcSunderingFx) ddBcSunderingFx = (typeof meReg.m_7745_ === "function") ? meReg.m_7745_(sKey) : meReg.get(sKey);
                }
            } catch (e2) {}
        }
        console.info("[DOOMSDAY-BOSSDMG] Apothic MobEffects icons: grievous=" + (ddBcGrievousFx != null) + ", sundering=" + (ddBcSunderingFx != null));
    } catch (e) {
        ddBcLogErrOnce("fx_init", e);
    }
    return (ddBcGrievousFx != null || ddBcSunderingFx != null);
}

function ddBcHasEffect(ent, fxObj) {
    if (!ent || !fxObj) return false;
    try {
        if (typeof ent.hasEffect === "function") return Boolean(ent.hasEffect(fxObj));
        if (typeof ent.m_21023_ === "function") return Boolean(ent.m_21023_(fxObj));
    } catch (e) {}
    return false;
}

function ddBcApplyEffect(ent, fxObj, idStr, durationTicks, amplifier) {
    if (!ent) return false;
    try {
        if (fxObj && ddBcMobEffectInstCls) {
            var inst = new ddBcMobEffectInstCls(fxObj, durationTicks, amplifier, false, true, true);
            if (typeof ent.addEffect === "function") return Boolean(ent.addEffect(inst));
            if (typeof ent.m_7292_ === "function") return Boolean(ent.m_7292_(inst));
        }
    } catch (e1) {
        ddBcLogErrOnce("addEffect_" + idStr, e1);
    }
    try {
        if (ent.potionEffects && typeof ent.potionEffects.add === "function") {
            ent.potionEffects.add(idStr, durationTicks, amplifier, false, true);
            return true;
        }
    } catch (e2) {
        ddBcLogErrOnce("potionEffects_" + idStr, e2);
    }
    return false;
}

function ddBcNormalizeId(raw) {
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

function ddBcGetEntityReg() {
    if (ddBcRegTried) return ddBcEntityReg;
    ddBcRegTried = true;
    try {
        var regCls = (typeof Java.tryLoadClass === "function")
            ? Java.tryLoadClass("dev.latvian.mods.kubejs.registry.RegistryInfo")
            : Java.loadClass("dev.latvian.mods.kubejs.registry.RegistryInfo");
        if (regCls != null) ddBcEntityReg = regCls.ENTITY_TYPE;
    } catch (e) {
        ddBcEntityReg = null;
    }
    return ddBcEntityReg;
}

function ddBcGetBirEntityType() {
    if (ddBcBirTried) return ddBcBirEntityType;
    ddBcBirTried = true;
    try {
        var birCls = (typeof Java.tryLoadClass === "function")
            ? Java.tryLoadClass("net.minecraft.core.registries.BuiltInRegistries")
            : Java.loadClass("net.minecraft.core.registries.BuiltInRegistries");
        if (birCls != null) ddBcBirEntityType = birCls.f_256780_ || birCls.ENTITY_TYPE || null;
    } catch (e) {
        ddBcBirEntityType = null;
    }
    return ddBcBirEntityType;
}

function ddBcGetEntityId(ent) {
    if (!ent) return "";
    // 1. KubeJS EntityKJS.kjs$getType() (remapped to getType() / .type) -> String "namespace:path"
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
    // 2. Vanilla Entity.getEncodeId() (SRG m_20078_) -> exact "namespace:path" cho mọi mob/boss
    try {
        var enc = (typeof ent.getEncodeId === "function") ? ent.getEncodeId()
            : ((typeof ent.m_20078_ === "function") ? ent.m_20078_() : null);
        if (enc != null) {
            var es = String(enc);
            if (es.indexOf(":") !== -1) return es;
        }
    } catch (e1c) {}
    // 3. EntityType thật sự qua getEntityType() / m_6095_() (KHÔNG bao giờ truyền String vào Registry -> tránh fallback "minecraft:pig")
    var et = null;
    try {
        if (typeof ent.getEntityType === "function") et = ent.getEntityType();
        else if (typeof ent.m_6095_ === "function") et = ent.m_6095_();
        else if (ent.entityType != null) et = ent.entityType;
    } catch (e2) {}
    if (et != null && typeof et !== "string") {
        var rawEt = String(et);
        var regInfo = ddBcGetEntityReg();
        if (regInfo != null) {
            try {
                var rl = regInfo.getId(et);
                if (rl != null) {
                    var rs = String(rl);
                    if (rs && rs.indexOf(":") !== -1 && (rs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return rs;
                }
            } catch (e3) {}
        }
        var bir = ddBcGetBirEntityType();
        if (bir != null) {
            try {
                var brl = (typeof bir.m_7981_ === "function") ? bir.m_7981_(et) : bir.getKey(et);
                if (brl != null) {
                    var bs = String(brl);
                    if (bs && bs.indexOf(":") !== -1 && (bs !== "minecraft:pig" || rawEt === "entity.minecraft.pig" || rawEt === "minecraft:pig")) return bs;
                }
            } catch (e4) {}
        }
        var ets = ddBcNormalizeId(rawEt);
        if (ets && ets.indexOf(":") !== -1) return ets;
    }
    try {
        var norm = ddBcNormalizeId(ent.type);
        if (norm && norm.indexOf(":") !== -1) return norm;
    } catch (e5) {}
    return "";
}

function ddBcIsPlayer(ent) {
    if (!ent) return false;
    try {
        if (typeof ent.kjs$isPlayer === "function") return Boolean(ent.kjs$isPlayer());
    } catch (e0) {}
    try {
        if (typeof ent.isPlayer === "function") return Boolean(ent.isPlayer());
    } catch (e1) {}
    return ddBcGetEntityId(ent) === "minecraft:player";
}

function ddBcIsCreativeOrSpec(player) {
    if (!player) return true;
    try {
        if (typeof player.isCreative === "function" && player.isCreative()) return true;
        if (typeof player.m_7500_ === "function" && player.m_7500_()) return true;
    } catch (e1) {}
    try {
        if (typeof player.isSpectator === "function" && player.isSpectator()) return true;
        if (typeof player.m_5833_ === "function" && player.m_5833_()) return true;
    } catch (e2) {}
    return false;
}

function ddBcIsClient(ent) {
    if (!ent) return true;
    try {
        var lvl = (typeof ent.getLevel === "function") ? ent.getLevel()
            : ((typeof ent.m_9236_ === "function") ? ent.m_9236_() : ent.level);
        if (!lvl) return true;
        if (typeof lvl.isClientSide === "function" && lvl.isClientSide()) return true;
        if (typeof lvl.m_5776_ === "function" && lvl.m_5776_()) return true;
        return false;
    } catch (e) {
        return true;
    }
}

function ddBcGetUuid(ent) {
    if (!ent) return "";
    try { if (typeof ent.m_20148_ === "function") return String(ent.m_20148_()); } catch (e1) {}
    try { if (typeof ent.getUUID === "function") return String(ent.getUUID()); } catch (e2) {}
    try { if (ent.uuid != null) return String(ent.uuid); } catch (e3) {}
    return "";
}

function ddBcGetMaxHp(ent) {
    try {
        if (typeof ent.m_21233_ === "function") return Number(ent.m_21233_());
        if (typeof ent.getMaxHealth === "function") return Number(ent.getMaxHealth());
        if (ent.maxHealth != null) return Number(ent.maxHealth);
    } catch (e) {}
    return 20.0;
}

function ddBcGetHp(ent) {
    try {
        if (typeof ent.m_21223_ === "function") return Number(ent.m_21223_());
        if (typeof ent.getHealth === "function") return Number(ent.getHealth());
        if (ent.health != null) return Number(ent.health);
    } catch (e) {}
    return 0.0;
}

function ddBcSetHp(ent, hp) {
    try {
        if (typeof ent.m_21153_ === "function") { ent.m_21153_(hp); return true; }
        if (typeof ent.setHealth === "function") { ent.setHealth(hp); return true; }
    } catch (e) {}
    return false;
}

function ddBcHealBoss(ent, healAmt, curHp, maxHp) {
    if (!ent || healAmt <= 0) return curHp;
    // Dùng heal() (m_5634_) trước để tương thích IAnimatedBoss của Legendary Monsters (Possessed Paladin, Cloud Golem, Obliterator)
    // vì các boss này tính máu = maxHealth - totalDamageTaken; chỉ heal() mới trừ totalDamageTaken, setHealth() sẽ bị giật lùi ở tick sau.
    try {
        if (typeof ent.heal === "function") ent.heal(healAmt);
        else if (typeof ent.m_5634_ === "function") ent.m_5634_(healAmt);
    } catch (e1) {}
    var afterHp = ddBcGetHp(ent);
    if (afterHp <= curHp + 0.5) {
        var targetHp = Math.min(maxHp, curHp + healAmt);
        ddBcSetHp(ent, targetHp);
        afterHp = ddBcGetHp(ent);
    }
    return afterHp;
}

function ddBcIsAlive(ent) {
    if (!ent) return false;
    try {
        if (typeof ent.m_213877_ === "function" && ent.m_213877_()) return false; // isRemoved
        if (typeof ent.isRemoved === "function" && ent.isRemoved()) return false;
    } catch (e0) {}
    try {
        if (typeof ent.m_6084_ === "function") return Boolean(ent.m_6084_());
        if (typeof ent.isAlive === "function") return Boolean(ent.isAlive());
    } catch (e1) {}
    return ddBcGetHp(ent) > 0;
}

function ddBcGetDisplayName(ent, fallback) {
    if (!ent) return fallback || "?";
    try {
        if (typeof ent.m_5446_ === "function") {
            var comp = ent.m_5446_();
            if (comp && typeof comp.getString === "function") {
                var s = String(comp.getString() || "").trim();
                if (s) return s;
            }
        }
    } catch (e1) {}
    try {
        if (typeof ent.getDisplayName === "function") {
            var comp2 = ent.getDisplayName();
            if (comp2 && typeof comp2.getString === "function") {
                var s2 = String(comp2.getString() || "").trim();
                if (s2) return s2;
            }
        }
    } catch (e2) {}
    try {
        if (typeof ent.getScoreboardName === "function") return String(ent.getScoreboardName());
    } catch (e3) {}
    return fallback || "?";
}

function ddBcResolveMainBossForHeal(bossEnt, bossId) {
    if (!bossEnt) return null;
    // Nếu trúng đòn từ bộ phận (part/segment), tìm thực thể boss chính để hồi máu đúng thanh HP chính
    var parentMap = {
        "dungeonnowloading:fairkeeper_boros_part": "dungeonnowloading:fairkeeper_boros",
        "dungeonnowloading:fairkeeper_ouros_part": "dungeonnowloading:fairkeeper_ouros",
        "deep_aether:eots_segment": "deep_aether:eots_controller",
        "terramity:tg_hand": "terramity:trial_guardian"
    };
    var wantedId = parentMap[bossId];
    if (!wantedId) return { ent: bossEnt, id: bossId };
    try {
        if (typeof bossEnt.getParent === "function") {
            var par = bossEnt.getParent();
            if (par && ddBcIsAlive(par)) return { ent: par, id: wantedId };
        }
    } catch (e1) {}
    try {
        var lvl = (typeof bossEnt.getLevel === "function") ? bossEnt.getLevel()
            : ((typeof bossEnt.m_9236_ === "function") ? bossEnt.m_9236_() : bossEnt.level);
        if (lvl) {
            var AABB = Java.loadClass("net.minecraft.world.phys.AABB");
            var bx = Number((typeof bossEnt.m_20185_ === "function") ? bossEnt.m_20185_() : bossEnt.x);
            var by = Number((typeof bossEnt.m_20186_ === "function") ? bossEnt.m_20186_() : bossEnt.y);
            var bz = Number((typeof bossEnt.m_20189_ === "function") ? bossEnt.m_20189_() : bossEnt.z);
            var box = new AABB(bx - 48, by - 48, bz - 48, bx + 48, by + 48, bz + 48);
            var list = (typeof lvl.m_45933_ === "function") ? lvl.m_45933_(null, box)
                : ((typeof lvl.getEntities === "function") ? lvl.getEntities(null, box) : null);
            if (list != null) {
                var len = (typeof list.size === "function") ? list.size() : list.length;
                for (var i = 0; i < len; i++) {
                    var cand = (typeof list.get === "function") ? list.get(i) : list[i];
                    if (cand && ddBcGetEntityId(cand) === wantedId && ddBcIsAlive(cand)) {
                        return { ent: cand, id: wantedId };
                    }
                }
            }
        }
    } catch (e2) {}
    return { ent: bossEnt, id: bossId };
}

function ddBcGetDistance(a, b) {
    if (!a || !b) return 999.0;
    try {
        if (typeof a.m_20270_ === "function") return Number(a.m_20270_(b));
        if (typeof a.distanceTo === "function") return Number(a.distanceTo(b));
    } catch (e) {}
    return 999.0;
}

function ddBcGetMsgId(source) {
    if (!source) return "";
    try {
        if (typeof source.m_19385_ === "function") return String(source.m_19385_() || "").toLowerCase();
        if (typeof source.getMsgId === "function") return String(source.getMsgId() || "").toLowerCase();
    } catch (e) {}
    return "";
}

function ddBcGetItemId(stack) {
    if (!stack) return "";
    try {
        if (typeof stack.m_41619_ === "function" && stack.m_41619_()) return "";
        if (typeof stack.isEmpty === "function" && stack.isEmpty()) return "";
    } catch (e0) {}
    try {
        if (typeof stack.getId === "function") {
            var sid = String(stack.getId() || "");
            if (sid && sid.indexOf(":") !== -1) return sid;
        }
    } catch (e1) {}
    try {
        var item = (typeof stack.m_41720_ === "function") ? stack.m_41720_()
            : ((typeof stack.getItem === "function") ? stack.getItem() : null);
        if (item != null) {
            if (!ddBcItemBirTried) {
                ddBcItemBirTried = true;
                try {
                    var birCls = (typeof Java.tryLoadClass === "function")
                        ? Java.tryLoadClass("net.minecraft.core.registries.BuiltInRegistries")
                        : Java.loadClass("net.minecraft.core.registries.BuiltInRegistries");
                    if (birCls != null) ddBcBirItem = birCls.f_257033_ || birCls.ITEM || null;
                } catch (eb) { ddBcBirItem = null; }
            }
            if (ddBcBirItem != null) {
                var rl = (typeof ddBcBirItem.m_7981_ === "function") ? ddBcBirItem.m_7981_(item) : ddBcBirItem.getKey(item);
                if (rl != null) return String(rl);
            }
        }
    } catch (e2) {}
    return "";
}

function ddBcGetHeldItemIds(ent) {
    var out = [];
    if (!ent) return out;
    try {
        var main = (typeof ent.m_21205_ === "function") ? ent.m_21205_()
            : ((typeof ent.getMainHandItem === "function") ? ent.getMainHandItem() : null);
        var mid = ddBcGetItemId(main);
        if (mid) out.push(mid);
    } catch (e1) {}
    try {
        var off = (typeof ent.m_21206_ === "function") ? ent.m_21206_()
            : ((typeof ent.getOffhandItem === "function") ? ent.getOffhandItem() : null);
        var oid = ddBcGetItemId(off);
        if (oid) out.push(oid);
    } catch (e2) {}
    return out;
}

function ddBcIsRangedProjectile(msgId, atk) {
    // Bỏ qua các đòn bắn tầm xa thuần (cung/nỏ/súng/cầu lửa), vẫn giữ mọi đòn cận chiến & chiêu chém kiếm (EFN, Nightfall, current_hp_damage, bleed...)
    if (atk.direct && atk.main && atk.direct === atk.main) return false;
    if (msgId) {
        if (msgId.indexOf("current_hp") !== -1 || msgId.indexOf("bleed") !== -1
            || msgId.indexOf("unequal") !== -1 || msgId.indexOf("nightfall") !== -1
            || msgId.indexOf("judgement") !== -1 || msgId === "player") {
            return false;
        }
        if (msgId === "arrow" || msgId === "trident" || msgId === "thrown"
            || msgId === "fireball" || msgId === "witherskull" || msgId.indexOf("bullet") !== -1) {
            return true;
        }
    }
    if (atk.directId) {
        if (atk.directId.indexOf("efn:") === 0) return false;
        if (atk.directId.indexOf("arrow") !== -1 || atk.directId.indexOf("bullet") !== -1
            || atk.directId.indexOf("fireball") !== -1 || atk.directId.indexOf("bolt") !== -1) {
            return true;
        }
    }
    return false;
}

function ddBcResolveAttacker(source) {
    if (!source) return { main: null, direct: null, directId: "" };
    var mainEnt = null;
    var directEnt = null;
    try {
        mainEnt = (typeof source.m_7639_ === "function") ? source.m_7639_()
            : ((typeof source.getEntity === "function") ? source.getEntity() : source.actual);
    } catch (e1) {}
    try {
        directEnt = (typeof source.m_7640_ === "function") ? source.m_7640_()
            : ((typeof source.getDirectEntity === "function") ? source.getDirectEntity() : source.immediate);
    } catch (e2) {}
    var did = directEnt ? ddBcGetEntityId(directEnt) : "";
    return { main: mainEnt, direct: directEnt, directId: did };
}

function ddBcGetPercentHpProcInfo(victim, source, msgId, atk, isFromPlayer) {
    // mode = "bonus_only": đòn này CHỈ là phần sát thương % máu cộng thêm (đòn đánh gốc của vũ khí chạy riêng, giữ nguyên 100%).
    // mode = "combined_swing": mod cộng gộp % máu vào chung 1 đòn đánh với dame vũ khí -> phải cộng thêm allowance cho dame gốc vũ khí!

    // 1. Nguồn % máu tách riêng (ApothicAttributes current_hp_damage, Soulslike Bleed / Frost, EnigmaticDice, EFN)
    if (msgId) {
        if (msgId.indexOf("current_hp") !== -1) return { kind: "current_hp", mode: "bonus_only" };
        if (msgId.indexOf("bleed") !== -1) return { kind: "bleed", mode: "bonus_only" };
        if (msgId.indexOf("unequal") !== -1 || msgId.indexOf("judgement") !== -1) return { kind: "pct_skill", mode: "bonus_only" };
        if (msgId === "freeze") return { kind: "frost", mode: "bonus_only" };
    }

    // 2. EFN BroadBlade (Revolution 5% currentHP) & HF-Blade Slash: cộng gộp chung với dame vũ khí -> giữ nguyên dame vũ khí + kẹp phần % máu
    if (ddBcHasEfnBroadbladeTag(source)) return { kind: "efn_broadblade", mode: "combined_swing" };
    if (atk.directId && atk.directId.indexOf("efn:") === 0) return { kind: "efn_skill", mode: "combined_swing" };

    // 3. Lethality (% máu tách riêng qua indirectMagic / magic; đòn chém vật lý "player" vẫn chạy riêng giữ nguyên)
    var held = isFromPlayer ? ddBcGetHeldItemIds(atk.main) : [];
    if (isFromPlayer && (msgId === "indirectmagic" || msgId === "magic")) {
        for (var i = 0; i < held.length; i++) {
            if (DD_BC_LETHALITY_PCT_WEAPONS[held[i]] || held[i].indexOf("lethality:") === 0) {
                return { kind: "lethality_pct", mode: "bonus_only" };
            }
        }
    }

    // 4. EFN Blood Explosion (5% maxHP) & Yamato Judgement Cut End dùng DamageSources.generic() (tách riêng khỏi đòn đánh thường)
    if (msgId === "generic") {
        var vid = ddBcGetEntityId(victim);
        var isBossVictim = Boolean(vid && DD_BC_BOSS_ENTITIES[vid]);
        var holdsEfn = false;
        for (var j = 0; j < held.length; j++) {
            if (held[j].indexOf("efn:") === 0) { holdsEfn = true; break; }
        }
        if (isBossVictim || holdsEfn) return { kind: "efn_generic_pct", mode: "bonus_only" };
    }

    return null;
}

function ddBcComputePctCap(victimMaxHp) {
    var pct = Number(DD_BC_CFG.pctDmgCap);
    var flatCap = Number(DD_BC_CFG.meleeDmgCap);
    if (isNaN(pct) || pct <= 0) return (flatCap > 0 ? flatCap : 0);
    var eff = Math.max(DD_BC_DEFAULTS.pctDmgFloorHp, Math.max(1.0, victimMaxHp) * pct);
    if (!isNaN(flatCap) && flatCap > 0) eff = Math.min(flatCap, eff);
    return eff;
}

function ddBcNotifyPlayerCap(player, isPctCap, capHp) {
    // Tắt thông báo khi chạm trần sát thương theo yêu cầu
}

function ddBcTryClampMeleeDamage(event, victim, source, amount) {
    if (!DD_BC_CFG.enabled) return;

    var msgId = ddBcGetMsgId(source);
    var atk = ddBcResolveAttacker(source);
    var isFromPlayer = Boolean(atk.main && ddBcIsPlayer(atk.main));
    var flatCap = Number(DD_BC_CFG.meleeDmgCap);

    // Bước A: Kẹp phần sát thương CỘNG THÊM theo % máu tối đa pctDmgCap (mặc định 1.0% maxHP), giữ nguyên dame gốc vũ khí!
    var pctCap = Number(DD_BC_CFG.pctDmgCap);
    if (!isNaN(pctCap) && pctCap > 0) {
        var proc = ddBcGetPercentHpProcInfo(victim, source, msgId, atk, isFromPlayer);
        if (proc) {
            var pctBonusCap = ddBcComputePctCap(ddBcGetMaxHp(victim));
            var allowed = pctBonusCap;
            if (proc.mode === "combined_swing" && isFromPlayer) {
                // Giữ nguyên dame gốc của vũ khí (tính cả crit / motion multiplier x1.75) + phần % máu cộng thêm, tổng không quá meleeDmgCap
                var weaponAllowance = Math.max(20.0, ddBcGetAttackDamage(atk.main) * 1.75);
                allowed = weaponAllowance + pctBonusCap;
                if (!isNaN(flatCap) && flatCap > 0) allowed = Math.min(flatCap, allowed);
            }
            if (allowed > 0 && amount > allowed) {
                if (typeof event.setAmount === "function") {
                    event.setAmount(allowed);
                }
                return;
            }
        }
    }

    // Bước B: Kẹp trần sát thương cận chiến chung <= meleeDmgCap (mặc định 1,111 HP / đòn) — dame vũ khí dưới 1,111 HP giữ nguyên 100%
    if (isNaN(flatCap) || flatCap <= 0 || amount <= flatCap) return;

    var isMeleeProc = Boolean(msgId && (msgId.indexOf("current_hp") !== -1 || msgId.indexOf("bleed") !== -1));
    if (!isFromPlayer && !isMeleeProc) return;
    if (isFromPlayer && ddBcIsRangedProjectile(msgId, atk)) return;

    if (typeof event.setAmount === "function") {
        event.setAmount(flatCap);
    }
}

function ddBcResolveBossSource(source) {
    if (!source) return null;
    var mainEnt = null;
    var directEnt = null;
    try {
        mainEnt = (typeof source.m_7639_ === "function") ? source.m_7639_()
            : ((typeof source.getEntity === "function") ? source.getEntity() : source.actual);
    } catch (e1) {}
    try {
        directEnt = (typeof source.m_7640_ === "function") ? source.m_7640_()
            : ((typeof source.getDirectEntity === "function") ? source.getDirectEntity() : source.immediate);
    } catch (e2) {}

    if (mainEnt) {
        var mid = ddBcGetEntityId(mainEnt);
        if (DD_BC_BOSS_ENTITIES[mid]) {
            return {
                bossEnt: mainEnt,
                bossId: mid,
                isDirect: (directEnt === mainEnt)
            };
        }
    }
    if (directEnt) {
        var did = ddBcGetEntityId(directEnt);
        if (DD_BC_BOSS_ENTITIES[did]) {
            return {
                bossEnt: directEnt,
                bossId: did,
                isDirect: true
            };
        }
        // Fallback: projectile / spell entity có getOwner() là boss
        try {
            var owner = (typeof directEnt.m_19749_ === "function") ? directEnt.m_19749_()
                : ((typeof directEnt.getOwner === "function") ? directEnt.getOwner() : null);
            if (owner) {
                var oid = ddBcGetEntityId(owner);
                if (DD_BC_BOSS_ENTITIES[oid]) {
                    return {
                        bossEnt: owner,
                        bossId: oid,
                        isDirect: false
                    };
                }
            }
        } catch (e3) {}
    }
    return null;
}

function ddBcLoadConfig(srv) {
    if (!srv || !srv.persistentData) return;
    try {
        if (!srv.persistentData.contains(DD_BC_DATA_KEY)) return;
        var tag = srv.persistentData.getCompound(DD_BC_DATA_KEY);
        if (!tag) return;
        var savedVer = tag.contains("cfgVer") ? Number(tag.getInt("cfgVer")) : 1;
        if (tag.contains("enabled")) DD_BC_CFG.enabled = Boolean(tag.getBoolean("enabled"));
        if (tag.contains("bossMult")) {
            var bm = Number(tag.getDouble("bossMult"));
            if (!isNaN(bm) && bm >= 0.1 && bm <= 20.0) DD_BC_CFG.bossMult = bm;
        }
        if (tag.contains("macabreMult")) {
            var mm = Number(tag.getDouble("macabreMult"));
            if (!isNaN(mm) && mm >= 0.1 && mm <= 20.0) DD_BC_CFG.macabreMult = mm;
        }
        if (tag.contains("killHealPct")) {
            var kh = Number(tag.getDouble("killHealPct"));
            if (!isNaN(kh) && kh >= 0.0 && kh <= 1.0) DD_BC_CFG.killHealPct = kh;
        }
        if (tag.contains("deadlyEnabled")) {
            DD_BC_CFG.deadlyEnabled = Boolean(tag.getBoolean("deadlyEnabled"));
        }
        // Tự động di trú lên cfgVer mới để áp dụng đúng thông số cân bằng (tránh kẹt số cũ trong persistentData)
        if (savedVer >= DD_BC_CFG_VER) {
            if (tag.contains("meleeDmgCap")) {
                var mc = Number(tag.getDouble("meleeDmgCap"));
                if (!isNaN(mc) && mc >= 0.0 && mc <= 1000000.0) DD_BC_CFG.meleeDmgCap = mc;
            }
            if (tag.contains("pctDmgCap")) {
                var pc = Number(tag.getDouble("pctDmgCap"));
                if (!isNaN(pc) && pc >= 0.0 && pc <= 1.0) DD_BC_CFG.pctDmgCap = pc;
            }
        } else {
            DD_BC_CFG.bossMult = DD_BC_DEFAULTS.bossMult;
            DD_BC_CFG.macabreMult = DD_BC_DEFAULTS.macabreMult;
            DD_BC_CFG.killHealPct = DD_BC_DEFAULTS.killHealPct;
            DD_BC_CFG.meleeDmgCap = DD_BC_DEFAULTS.meleeDmgCap;
            DD_BC_CFG.pctDmgCap = DD_BC_DEFAULTS.pctDmgCap;
            ddBcSaveConfig(srv);
        }
    } catch (e) {}
}

function ddBcSaveConfig(srv) {
    if (!srv || !srv.persistentData) return;
    try {
        var tag = srv.persistentData.getCompound(DD_BC_DATA_KEY);
        tag.putInt("cfgVer", DD_BC_CFG_VER);
        tag.putBoolean("enabled", Boolean(DD_BC_CFG.enabled));
        tag.putDouble("bossMult", Number(DD_BC_CFG.bossMult));
        tag.putDouble("macabreMult", Number(DD_BC_CFG.macabreMult));
        tag.putDouble("killHealPct", Number(DD_BC_CFG.killHealPct));
        tag.putDouble("meleeDmgCap", Number(DD_BC_CFG.meleeDmgCap));
        tag.putDouble("pctDmgCap", Number(DD_BC_CFG.pctDmgCap));
        tag.putBoolean("deadlyEnabled", Boolean(DD_BC_CFG.deadlyEnabled));
        srv.persistentData.put(DD_BC_DATA_KEY, tag);
    } catch (e) {}
}

ServerEvents.loaded(function (event) {
    ddBcLoadConfig(event.server);
    ddBcEnsureEffects();
    console.info("[DOOMSDAY-BOSSDMG] Loaded config: enabled=" + DD_BC_CFG.enabled
        + " | bossMult=x" + DD_BC_CFG.bossMult
        + " | macabreMult=x" + DD_BC_CFG.macabreMult
        + " | killHeal=" + Math.round(DD_BC_CFG.killHealPct * 100) + "%"
        + " | meleeCap=" + Math.round(DD_BC_CFG.meleeDmgCap) + " HP"
        + " | pctCap=" + (Math.round(DD_BC_CFG.pctDmgCap * 1000) / 10) + "% maxHP"
        + " | meleeFloor=" + Math.round(DD_BC_DEFAULTS.meleeFloorPct * 100) + "%"
        + " | antiHeal=" + Math.round((1 - DD_BC_DEFAULTS.antiHealKeep1) * 100) + "%-" + Math.round((1 - DD_BC_DEFAULTS.antiHealKeep2) * 100) + "%"
        + " | icons=GrievousWounds+Sundering");
});

// Khi người chơi chết: nếu bị Boss giết (hoặc vừa ăn đòn Boss trong 10s), Boss hồi +20% máu tối đa; đồng thời xóa stack người chơi
EntityEvents.death(function (event) {
    try {
        var ent = event.entity;
        if (!ent || !ddBcIsPlayer(ent) || ddBcIsClient(ent)) return;

        var uuid = ddBcGetUuid(ent);
        var st = uuid ? ddBcPlayerState[uuid] : null;
        var now = Date.now();

        if (DD_BC_CFG.enabled && DD_BC_CFG.killHealPct > 0) {
            var killerBoss = ddBcResolveBossSource(event.source);
            var targetBossEnt = killerBoss ? killerBoss.bossEnt : null;
            var targetBossId = killerBoss ? killerBoss.bossId : "";

            // Fallback: nếu chết do cháy/chảy máu/rơi ngay sau khi trúng đòn Boss trong 10 giây
            if (!targetBossEnt && st && st.lastBossEnt && (now - st.lastBossHitMs) <= DD_BC_DEFAULTS.killCreditWindowMs) {
                if (ddBcIsAlive(st.lastBossEnt)) {
                    targetBossEnt = st.lastBossEnt;
                    targetBossId = st.lastBossId || ddBcGetEntityId(targetBossEnt);
                }
            }

            if (targetBossEnt && ddBcIsAlive(targetBossEnt)) {
                var mainBoss = ddBcResolveMainBossForHeal(targetBossEnt, targetBossId);
                if (mainBoss && mainBoss.ent && ddBcIsAlive(mainBoss.ent)) {
                    var bMaxHp = ddBcGetMaxHp(mainBoss.ent);
                    var bCurHp = ddBcGetHp(mainBoss.ent);
                    if (bMaxHp > 0 && bCurHp > 0 && bCurHp < bMaxHp) {
                        var healAmt = Math.min(bMaxHp - bCurHp, bMaxHp * DD_BC_CFG.killHealPct);
                        if (healAmt > 0.5) {
                            var newHp = ddBcHealBoss(mainBoss.ent, healAmt, bCurHp, bMaxHp);
                            var actualHeal = newHp - bCurHp;
                            if (actualHeal > 0.5) {
                                var pctText = Math.round(DD_BC_CFG.killHealPct * 100);
                                var bossName = ddBcGetDisplayName(mainBoss.ent, mainBoss.id);
                                var playerName = ddBcGetDisplayName(ent, "Người chơi");
                                var srv = event.server;
                                if (srv) {
                                    var tell = JSON.stringify([
                                        { text: "☠ ", color: "dark_red", bold: true },
                                        { text: bossName, color: "red", bold: true },
                                        { text: " đã hạ gục ", color: "gray" },
                                        { text: playerName, color: "yellow" },
                                        { text: " và hấp thụ sinh lực hồi ", color: "gray" },
                                        { text: "+" + pctText + "% máu", color: "green", bold: true },
                                        { text: " (+" + Math.round(actualHeal) + " HP | " + Math.round(newHp) + "/" + Math.round(bMaxHp) + ")!", color: "dark_green" }
                                    ]);
                                    try { srv.runCommandSilent("tellraw @a " + tell); } catch (tErr) {}
                                }
                                console.info("[DOOMSDAY-BOSSDMG] Kill-Heal: " + mainBoss.id + " killed " + playerName
                                    + " -> healed +" + Math.round(actualHeal) + " HP (" + Math.round(bCurHp) + " -> " + Math.round(newHp) + "/" + Math.round(bMaxHp) + ").");
                            }
                        }
                    }
                }
            }
        }

        if (uuid) {
            delete ddBcPlayerState[uuid];
            delete ddBcPendingHit[uuid];
            delete ddBcDeadlyCd[uuid];
        }
    } catch (e) {
        ddBcLogErrOnce("death", e);
    }
});

// 0. LivingAttackEvent: chặn lỗ hổng Unequal Exchange gọi thẳng setHealth() bỏ qua LivingHurtEvent (giới hạn <= min(meleeDmgCap, pctDmgCap * maxHP))
global.doomsdayOnBossPreAttack = function (event) {
    if (!DD_BC_CFG.enabled || (DD_BC_CFG.meleeDmgCap <= 0 && DD_BC_CFG.pctDmgCap <= 0) || !event) return;
    try {
        if (typeof event.isCanceled === "function" && event.isCanceled()) return;
        var victim = (typeof event.getEntity === "function") ? event.getEntity() : event.entity;
        if (!victim || ddBcIsClient(victim) || ddBcIsPlayer(victim)) return;

        var source = (typeof event.getSource === "function") ? event.getSource() : event.source;
        var atk = ddBcResolveAttacker(source);
        if (!atk.main || !ddBcIsPlayer(atk.main)) return;

        var held = ddBcGetHeldItemIds(atk.main);
        var hasUnequal = false;
        for (var i = 0; i < held.length; i++) {
            if (held[i] === "enigmaticdice:unequal_exchange") { hasUnequal = true; break; }
        }
        if (!hasUnequal) return;

        var prevHp = ddBcGetHp(victim);
        var vMaxHp = ddBcGetMaxHp(victim);
        var pctBonus = ddBcComputePctCap(vMaxHp);
        var weaponAllowance = Math.max(10.0, ddBcGetAttackDamage(atk.main) * 1.75);
        var cap = weaponAllowance + pctBonus;
        if (DD_BC_CFG.meleeDmgCap > 0) cap = Math.min(DD_BC_CFG.meleeDmgCap, cap);
        if (prevHp <= cap || cap <= 0) return;

        var srv = (typeof victim.getServer === "function") ? victim.getServer()
            : ((typeof victim.m_20194_ === "function") ? victim.m_20194_() : null);
        if (!srv) return;
        var schedFn = (typeof srv.scheduleInTicks === "function") ? "scheduleInTicks"
            : ((typeof srv.kjs$scheduleInTicks === "function") ? "kjs$scheduleInTicks" : "");
        if (!schedFn) return;

        var attackerPlayer = atk.main;
        srv[schedFn](1, function () {
            try {
                if (!victim || !ddBcIsAlive(victim)) return;
                var curHp = ddBcGetHp(victim);
                var minAllowed = Math.max(1.0, prevHp - cap);
                if (curHp > 0 && (prevHp - curHp) > cap && curHp < minAllowed) {
                    ddBcHealBoss(victim, minAllowed - curHp, curHp, ddBcGetMaxHp(victim));
                }
            } catch (ueErr) {}
        });
    } catch (e) {}
};

// 1. LivingHurtEvent (trước giáp):
//    - Nếu nạn nhân là Player & nguồn là Boss: nhân sát thương thực tế của boss (x1.6, Macabre/Lich x1.0).
//    - Nếu nạn nhân là Boss/Quái: khóa trần sát thương cận chiến <= meleeDmgCap (mặc định 1,111 HP).
global.doomsdayOnBossHurt = function (event) {
    if (!DD_BC_CFG.enabled || !event) return;
    try {
        if (typeof event.isCanceled === "function" && event.isCanceled()) return;
        var victim = (typeof event.getEntity === "function") ? event.getEntity() : event.entity;
        if (!victim || ddBcIsClient(victim)) return;

        var amount = Number((typeof event.getAmount === "function") ? event.getAmount() : event.amount);
        if (isNaN(amount) || amount <= 0) return;

        var source = (typeof event.getSource === "function") ? event.getSource() : event.source;

        if (!ddBcIsPlayer(victim)) {
            ddBcTryClampMeleeDamage(event, victim, source, amount);
            return;
        }
        if (ddBcIsCreativeOrSpec(victim)) return;

        var msgId = ddBcGetMsgId(source);
        if (msgId && DD_BC_IGNORED_MSG_IDS[msgId]) return;

        var resolved = ddBcResolveBossSource(source);
        if (!resolved) {
            if (DD_BC_CFG.deadlyEnabled) {
                var dAtk = ddBcResolveAttacker(source);
                var dId = dAtk.main ? ddBcGetEntityId(dAtk.main) : "";
                if (!dId && dAtk.direct) dId = ddBcGetEntityId(dAtk.direct);
                var dSpec = dId ? DD_BC_DEADLY_MOBS[dId] : null;
                if (dSpec && typeof event.setAmount === "function") {
                    event.setAmount(amount * dSpec.mult);
                }
            }
            return;
        }

        var isMacabre = (resolved.bossId.indexOf("macabre:") === 0);
        var isLich = Boolean(DD_BC_EXEMPT_MULT_BOSSES[resolved.bossId]);
        var mult = isMacabre ? DD_BC_CFG.macabreMult : (isLich ? DD_BC_DEFAULTS.lichMult : DD_BC_CFG.bossMult);
        var newAmount = amount * mult;
        if (mult !== 1.0 && typeof event.setAmount === "function") {
            event.setAmount(newAmount);
        }

        var uuid = ddBcGetUuid(victim);
        if (uuid) {
            var dist = ddBcGetDistance(victim, resolved.bossEnt);
            var isMelee = resolved.isDirect || (dist <= DD_BC_DEFAULTS.meleeDist);
            ddBcPendingHit[uuid] = {
                ts: Date.now(),
                bossId: resolved.bossId,
                isMelee: isMelee,
                isDirect: resolved.isDirect,
                preArmor: newAmount,
                dist: dist
            };
        }
    } catch (e) {
        ddBcLogErrOnce("hurt", e);
    }
};

// 2. LivingDamageEvent (sau khi trừ giáp & Protection):
//    - Nếu nạn nhân là Boss/Quái & nguồn là % máu: khóa trần lần 2 sau các modifier.
//    - Nếu nạn nhân là Player: áp dụng sàn xuyên giáp cận chiến + cộng dồn Phá Thủ + kích hoạt Vết Thương Sâu.
global.doomsdayOnBossDamage = function (event) {
    if (!DD_BC_CFG.enabled || !event) return;
    try {
        if (typeof event.isCanceled === "function" && event.isCanceled()) return;
        var victim = (typeof event.getEntity === "function") ? event.getEntity() : event.entity;
        if (!victim || ddBcIsClient(victim)) return;

        var afterArmor = Number((typeof event.getAmount === "function") ? event.getAmount() : event.amount);
        if (isNaN(afterArmor) || afterArmor <= 0) return;

        var source = (typeof event.getSource === "function") ? event.getSource() : event.source;

        if (!ddBcIsPlayer(victim)) {
            ddBcTryClampMeleeDamage(event, victim, source, afterArmor);
            return;
        }
        if (ddBcIsCreativeOrSpec(victim)) return;

        var msgId = ddBcGetMsgId(source);
        if (msgId && DD_BC_IGNORED_MSG_IDS[msgId]) return;

        var resolved = ddBcResolveBossSource(source);
        if (!resolved) {
            if (afterArmor < 1.0) return;
            var regAtk = ddBcResolveAttacker(source);
            var regId = regAtk.main ? ddBcGetEntityId(regAtk.main) : "";
            if (!regId && regAtk.direct) regId = ddBcGetEntityId(regAtk.direct);
            if (!regId) return;

            var rUuid = ddBcGetUuid(victim);
            if (!rUuid) return;
            var rNow = Date.now();

            // 1) Quái Ác Mộng / Tinh Anh End-Game (DD_BC_DEADLY_MOBS): sàn xuyên giáp 14%-22% + Vết Thương Sâu -70%/-90% + Phá Thủ I (Tier S)
            var dSpec = DD_BC_CFG.deadlyEnabled ? DD_BC_DEADLY_MOBS[regId] : null;
            if (dSpec) {
                var dSt = ddBcPlayerState[rUuid];
                if (!dSt) {
                    dSt = { stacks: 0, lastHitMs: 0, lastStackMs: 0, antiHealUntil: 0, antiHealKeep: 1.0, rawKeep: 1.0, grievAmp: 0, lastHp: null, legitHealTick: 0.0, lethalRiskUntil: 0, lastBypassLogMs: 0, nativeGrievous: false, isBossAntiHeal: false, lastNotifyMs: 0, lastBossEnt: null, lastBossId: "", lastBossHitMs: 0 };
                    ddBcPlayerState[rUuid] = dSt;
                }
                if (!ddBcDeadlyCd[rUuid] || (rNow - ddBcDeadlyCd[rUuid]) >= DD_BC_DEFAULTS.hitCooldownMs) {
                    ddBcDeadlyCd[rUuid] = rNow;
                    var dMaxHp = Math.max(20.0, ddBcGetMaxHp(victim));
                    var dFloor = dMaxHp * dSpec.floorPct;
                    var dFinal = Math.max(afterArmor, dFloor);
                    if (dFloor > afterArmor && typeof event.setAmount === "function") {
                        event.setAmount(dFloor);
                    }
                    var dCurHp = ddBcGetHp(victim);
                    if (dSt.lastHp == null) dSt.lastHp = dCurHp;
                    if (dFinal >= (dCurHp + ddBcGetAbsorption(victim) - 0.5)) {
                        dSt.lethalRiskUntil = rNow + 300;
                    }
                    ddBcEnsureEffects();
                    var dSunderApplied = false;
                    if (dSpec.sunder) {
                        dSunderApplied = ddBcApplyEffect(victim, ddBcSunderingFx, "attributeslib:sundering", 80, 0);
                    }
                    // Chỉ ghi đè Vết Thương Sâu nếu không đang dính debuff mạnh hơn từ Boss/Tier S
                    var hasStrongerBossGriev = (rNow < dSt.antiHealUntil && dSt.isBossAntiHeal && dSt.antiHealKeep <= 0.11);
                    if (!hasStrongerBossGriev) {
                        var dGrievOk = ddBcApplyEffect(victim, ddBcGrievousFx, "attributeslib:grievous", 60, dSpec.grievAmp);
                        dSt.nativeGrievous = dGrievOk;
                        dSt.isBossAntiHeal = true; // Bảo vệ khỏi bị quái thường -40% ghi đè làm yếu đi
                        dSt.grievAmp = dSpec.grievAmp;
                        dSt.rawKeep = (dSpec.grievAmp >= 1) ? DD_BC_DEFAULTS.antiHealKeep2 : DD_BC_DEFAULTS.antiHealKeep1;
                        dSt.antiHealUntil = Math.max(dSt.antiHealUntil, rNow + DD_BC_DEFAULTS.antiHealDurationMs);
                        if (dGrievOk) {
                            dSt.antiHealKeep = (dSpec.grievAmp >= 1)
                                ? (DD_BC_DEFAULTS.antiHealKeep2 / 0.20)
                                : (DD_BC_DEFAULTS.antiHealKeep1 / 0.60);
                        } else {
                            dSt.antiHealKeep = dSt.rawKeep;
                        }
                    }
                    if ((rNow - dSt.lastNotifyMs) >= 1200 && typeof victim.displayClientMessage === "function") {
                        dSt.lastNotifyMs = rNow;
                        if (dSpec.tier === "S") {
                            victim.displayClientMessage(
                                Text.darkRed("☠ Quái Ác Mộng")
                                    .append(Text.darkGray(" | "))
                                    .append(Text.red("Vết Thương Sâu II (3s, -90% hồi máu)"))
                                    .append(dSunderApplied ? Text.gold(" | Phá Thủ I") : Text.of("")),
                                true
                            );
                        } else {
                            victim.displayClientMessage(
                                Text.gold("⚠ Quái Tinh Anh")
                                    .append(Text.darkGray(" | "))
                                    .append(Text.red("Vết Thương Sâu I (3s, -70% hồi máu)")),
                                true
                            );
                        }
                    }
                }
                return;
            }

            // 2) Quái thường & quái mod thường trong danh sách DD_BC_GRIEVOUS_MOBS -> gắn Vết Thương Sâu I (-40% hồi máu, 3s)
            if (!DD_BC_GRIEVOUS_MOBS[regId]) return;
            var rSt = ddBcPlayerState[rUuid];
            // Không bao giờ ghi đè nếu người chơi đang dính Vết Thương Sâu mạnh hơn từ Boss/Quái Ác Mộng (-70%/-90%)
            if (rSt && rNow < rSt.antiHealUntil && rSt.isBossAntiHeal) return;

            ddBcEnsureEffects();
            var regGrievOk = ddBcApplyEffect(victim, ddBcGrievousFx, "attributeslib:grievous", 60, 0);
            if (!rSt) {
                rSt = { stacks: 0, lastHitMs: 0, lastStackMs: 0, antiHealUntil: 0, antiHealKeep: 1.0, nativeGrievous: false, isBossAntiHeal: false, lastNotifyMs: 0, lastBossEnt: null, lastBossId: "", lastBossHitMs: 0 };
                ddBcPlayerState[rUuid] = rSt;
            }
            rSt.nativeGrievous = regGrievOk;
            rSt.isBossAntiHeal = false;
            rSt.antiHealUntil = Math.max(rSt.antiHealUntil, rNow + DD_BC_DEFAULTS.antiHealDurationMs);
            // Native Grievous I đã tự trừ 40% trong ApothicAttributes -> giữ antiHealKeep = 1.0 để không trừ chồng 2 lần
            rSt.antiHealKeep = regGrievOk ? 1.0 : 0.60;

            if ((rNow - rSt.lastNotifyMs) >= 1500 && typeof victim.displayClientMessage === "function") {
                rSt.lastNotifyMs = rNow;
                victim.displayClientMessage(Text.red("☠ Vết Thương Sâu I (3s, -40% hồi máu)"), true);
            }
            return;
        }

        var uuid = ddBcGetUuid(victim);
        if (!uuid) return;
        var now = Date.now();

        var pend = ddBcPendingHit[uuid];
        delete ddBcPendingHit[uuid];

        var isDirect = (pend && (now - pend.ts) <= 500) ? pend.isDirect : resolved.isDirect;
        var dist = (pend && (now - pend.ts) <= 500) ? pend.dist : ddBcGetDistance(victim, resolved.bossEnt);
        var isMelee = (pend && (now - pend.ts) <= 500) ? pend.isMelee : (isDirect || dist <= DD_BC_DEFAULTS.meleeDist);
        var preArmor = (pend && (now - pend.ts) <= 500) ? pend.preArmor : afterArmor;

        var st = ddBcPlayerState[uuid];
        if (!st) {
            st = { stacks: 0, lastHitMs: 0, lastStackMs: 0, antiHealUntil: 0, antiHealKeep: 1.0, rawKeep: 1.0, grievAmp: 0, lastHp: null, legitHealTick: 0.0, lethalRiskUntil: 0, lastBypassLogMs: 0, nativeGrievous: false, isBossAntiHeal: false, lastNotifyMs: 0, lastBossEnt: null, lastBossId: "", lastBossHitMs: 0 };
            ddBcPlayerState[uuid] = st;
        }
        // Ghi nhận boss cuối cùng đánh trúng người chơi để tính hồi máu khi người chơi tử trận
        st.lastBossEnt = resolved.bossEnt;
        st.lastBossId = resolved.bossId;
        st.lastBossHitMs = now;

        // Bỏ qua tick sát thương quá nhỏ (không phải đòn đánh trực tiếp)
        var isRealHit = isDirect || (preArmor >= DD_BC_DEFAULTS.minPreArmorForFloor);
        if (!isRealHit) return;

        ddBcEnsureEffects();

        var curHpBeforeHit = ddBcGetHp(victim);
        var absBeforeHit = ddBcGetAbsorption(victim);
        if (st.lastHp == null) st.lastHp = curHpBeforeHit;

        // Cooldown 1.0s chống multi-hit beam/lửa ăn 4 tầng trong nháy mắt
        if ((now - st.lastHitMs) < DD_BC_DEFAULTS.hitCooldownMs) {
            if (afterArmor >= 1.0) {
                if (afterArmor >= (curHpBeforeHit + absBeforeHit - 0.5)) {
                    st.lethalRiskUntil = now + 300;
                }
                st.antiHealUntil = Math.max(st.antiHealUntil, now + DD_BC_DEFAULTS.antiHealDurationMs);
                var cdGrievAmp = (st.stacks >= 2) ? 1 : 0;
                st.grievAmp = cdGrievAmp;
                st.rawKeep = (st.stacks >= 2) ? DD_BC_DEFAULTS.antiHealKeep2 : DD_BC_DEFAULTS.antiHealKeep1;
                if (ddBcApplyEffect(victim, ddBcGrievousFx, "attributeslib:grievous", 60, cdGrievAmp)) {
                    st.nativeGrievous = true;
                    st.isBossAntiHeal = true;
                    st.antiHealKeep = (st.stacks >= 2)
                        ? (DD_BC_DEFAULTS.antiHealKeep2 / 0.20)
                        : (DD_BC_DEFAULTS.antiHealKeep1 / 0.60);
                } else {
                    st.isBossAntiHeal = true;
                    st.antiHealKeep = st.rawKeep;
                }
            }
            return;
        }

        // Kiểm tra Sundering đã đang có sẵn trên người chơi trước đòn này chưa (để không cộng dồn x2 sát thương)
        var hadNativeSundering = ddBcHasEffect(victim, ddBcSunderingFx);

        st.lastHitMs = now;
        if (st.lastStackMs > 0 && (now - st.lastStackMs) <= DD_BC_DEFAULTS.stackWindowMs) {
            st.stacks = Math.min(DD_BC_DEFAULTS.maxStacks, st.stacks + 1);
        } else {
            st.stacks = 1;
        }
        st.lastStackMs = now;

        var stackMult = 1.0 + (st.stacks - 1) * DD_BC_DEFAULTS.stackBonusPct;
        var maxHp = Math.max(20.0, ddBcGetMaxHp(victim));
        var floorPct = isMelee ? DD_BC_DEFAULTS.meleeFloorPct : DD_BC_DEFAULTS.rangedFloorPct;
        var floorDmg = maxHp * floorPct * stackMult;
        // Nếu Apothic Sundering đã đang kích hoạt trên đòn này (+20%/+40%/+60% trong getDamageAfterMagicAbsorb),
        // giữ nguyên afterArmor để không nhân chồng 2 lần.
        var effectiveAfter = hadNativeSundering ? afterArmor : (afterArmor * stackMult);
        var finalDmg = Math.max(effectiveAfter, floorDmg);

        if (finalDmg > afterArmor && typeof event.setAmount === "function") {
            event.setAmount(finalDmg);
        }
        if (finalDmg >= (curHpBeforeHit + absBeforeHit - 0.5)) {
            st.lethalRiskUntil = now + 300;
        }

        // Gắn icon thật lên HUD & túi đồ (ApothicAttributes):
        //   - Vết Thương Sâu:
        //       + Tầng 1: Grievous Wounds I (amp=0, -40% gốc = còn 60%) + script nhân 0.50 -> đúng -70% (còn 30%)
        //       + Tầng 2+: Grievous Wounds II (amp=1, -80% gốc = còn 20%) + script nhân 0.50 -> đúng -90% (còn 10%)
        //   - Phá Thủ: Sundering I (tầng 2, +20%) / II (tầng 3, +40%) / III (tầng 4, +60%) trong 6 giây
        var grievAmp = (st.stacks >= 2) ? 1 : 0;
        var grievOk = ddBcApplyEffect(victim, ddBcGrievousFx, "attributeslib:grievous", 60, grievAmp);
        st.nativeGrievous = grievOk;
        st.isBossAntiHeal = true;
        st.grievAmp = grievAmp;
        st.rawKeep = (st.stacks >= 2) ? DD_BC_DEFAULTS.antiHealKeep2 : DD_BC_DEFAULTS.antiHealKeep1;
        st.antiHealUntil = now + DD_BC_DEFAULTS.antiHealDurationMs;
        if (grievOk) {
            st.antiHealKeep = (st.stacks >= 2)
                ? (DD_BC_DEFAULTS.antiHealKeep2 / 0.20)   // 0.10 / 0.20 = 0.50 -> tổng còn 10% (-90%)
                : (DD_BC_DEFAULTS.antiHealKeep1 / 0.60);  // 0.30 / 0.60 = 0.50 -> tổng còn 30% (-70%)
        } else {
            st.antiHealKeep = st.rawKeep;
        }

        var sunderLevel = 0;
        if (st.stacks >= 2) {
            var sunderAmp = Math.min(2, st.stacks - 2); // stack 2 -> I (0), stack 3 -> II (1), stack 4 -> III (2)
            if (ddBcApplyEffect(victim, ddBcSunderingFx, "attributeslib:sundering", 120, sunderAmp)) {
                sunderLevel = sunderAmp + 1;
            }
        }

        // Log gọn (tối đa 1 dòng / 30s cho mỗi loại boss) để dễ xác minh trong server.log
        if (!ddBcHitLogTs[resolved.bossId] || (now - ddBcHitLogTs[resolved.bossId]) >= 30000) {
            ddBcHitLogTs[resolved.bossId] = now;
            console.info("[DOOMSDAY-BOSSDMG] Applied: " + resolved.bossId + " -> " + ddBcGetDisplayName(victim, "player")
                + " | after=" + afterArmor.toFixed(1) + "->" + finalDmg.toFixed(1)
                + " | stack=" + st.stacks + "/" + DD_BC_DEFAULTS.maxStacks
                + " | grievous=" + (grievOk ? ("Lv" + (grievAmp + 1)) : "script")
                + " | sundering=" + (sunderLevel > 0 ? ("Lv" + sunderLevel) : "none"));
        }

        // Nhắc gọn trên ActionBar (chống spam 1.2s)
        if ((now - st.lastNotifyMs) >= 1200 && typeof victim.displayClientMessage === "function") {
            st.lastNotifyMs = now;
            var totalCutPct = (st.stacks >= 2)
                ? Math.round((1.0 - DD_BC_DEFAULTS.antiHealKeep2) * 100)
                : Math.round((1.0 - DD_BC_DEFAULTS.antiHealKeep1) * 100);
            var sunderRoman = sunderLevel === 1 ? "I (+20%)" : (sunderLevel === 2 ? "II (+40%)" : (sunderLevel >= 3 ? "III (+60%)" : "1/4"));
            var bar = Text.red("☠ Vết Thương Sâu " + (grievAmp === 1 ? "II" : "I") + " (3s, -" + totalCutPct + "% hồi máu)")
                .append(Text.darkGray(" | "))
                .append(st.stacks >= 3
                    ? Text.darkRed("Phá Thủ " + sunderRoman)
                    : Text.gold("Phá Thủ " + sunderRoman));
            victim.displayClientMessage(bar, true);
        }
    } catch (e) {
        ddBcLogErrOnce("damage", e);
    }
};

// 3. LivingHealEvent: giảm hiệu lực hồi máu & hút máu khi đang dính Vết Thương Sâu từ Boss
global.doomsdayOnBossHeal = function (event) {
    if (!DD_BC_CFG.enabled || !event) return;
    try {
        if (typeof event.isCanceled === "function" && event.isCanceled()) return;
        var entity = (typeof event.getEntity === "function") ? event.getEntity() : event.entity;
        if (!entity || !ddBcIsPlayer(entity) || ddBcIsClient(entity) || ddBcIsCreativeOrSpec(entity)) return;

        var amount = Number((typeof event.getAmount === "function") ? event.getAmount() : event.amount);
        if (isNaN(amount) || amount <= 0) return;

        var uuid = ddBcGetUuid(entity);
        if (!uuid) return;
        var st = ddBcPlayerState[uuid];
        if (!st) return;

        var now = Date.now();
        var finalHeal = amount;
        if (now < st.antiHealUntil && st.antiHealKeep < 0.999) {
            // Nếu dùng native Grievous Wounds mà người chơi đã giải hiệu ứng (uống sữa/totem) thì tôn trọng việc giải hiệu ứng
            if (st.nativeGrievous && ddBcGrievousFx && !ddBcHasEffect(entity, ddBcGrievousFx)) {
                st.legitHealTick = (st.legitHealTick || 0.0) + finalHeal;
                return;
            }
            finalHeal = amount * st.antiHealKeep;
            if (typeof event.setAmount === "function") {
                event.setAmount(finalHeal);
            }
        }
        if (now < st.antiHealUntil) {
            st.legitHealTick = (st.legitHealTick || 0.0) + finalHeal;
        }
    } catch (e) {
        ddBcLogErrOnce("heal", e);
    }
};

// 3b. PlayerEvents.tick: chặn lỗ hổng EFN (HF-Blade / HF-Murasama Zandatsu) gọi thẳng player.setHealth(maxHp)
//     và removeNegativeEffects() bỏ qua LivingHealEvent & Vết Thương Sâu của Boss / Quái Ác Mộng.
//     Chỉ chạy trong cửa sổ 3 giây người chơi đang dính Vết Thương Sâu từ Boss -> 0 lag, 0 ảnh hưởng hồi sinh/totem/uống sữa.
PlayerEvents.tick(function (event) {
    if (!DD_BC_CFG.enabled || !event) return;
    try {
        var player = event.player;
        if (!player || ddBcIsClient(player) || ddBcIsCreativeOrSpec(player)) return;

        var uuid = ddBcGetUuid(player);
        if (!uuid) return;
        var st = ddBcPlayerState[uuid];
        if (!st || !st.isBossAntiHeal) return;

        var now = Date.now();
        if (now >= st.antiHealUntil) {
            st.lastHp = null;
            st.legitHealTick = 0.0;
            return;
        }

        if (!ddBcIsAlive(player)) {
            st.lastHp = 0.0;
            st.legitHealTick = 0.0;
            return;
        }

        var curHp = ddBcGetHp(player);
        if (curHp <= 0.01) {
            st.lastHp = 0.0;
            st.legitHealTick = 0.0;
            return;
        }

        if (typeof st.lastHp !== "number" || st.lastHp <= 0.01) {
            st.lastHp = curHp;
            st.legitHealTick = 0.0;
            return;
        }

        var legit = (typeof st.legitHealTick === "number" && st.legitHealTick > 0.0) ? st.legitHealTick : 0.0;
        st.legitHealTick = 0.0;

        var bypassJump = (curHp - st.lastHp) - legit;
        if (bypassJump > 1.5 && now >= (st.lethalRiskUntil || 0)) {
            if (ddBcHoldsEfnHealBypassWeapon(player)) {
                var keep = (typeof st.rawKeep === "number" && st.rawKeep > 0.0 && st.rawKeep < 1.0)
                    ? st.rawKeep
                    : DD_BC_DEFAULTS.antiHealKeep1;
                var maxHp = Math.max(20.0, ddBcGetMaxHp(player));
                var allowedHp = Math.min(maxHp, st.lastHp + legit + bypassJump * keep);
                if (allowedHp < curHp - 0.1) {
                    ddBcSetHp(player, allowedHp);
                    curHp = allowedHp;
                }
                // Nếu Zandatsu vừa xóa mất icon Vết Thương Sâu bằng removeNegativeEffects(), gắn lại cho phần thời gian còn lại
                ddBcEnsureEffects();
                if (st.nativeGrievous && ddBcGrievousFx && !ddBcHasEffect(player, ddBcGrievousFx)) {
                    var remTicks = Math.max(10, Math.ceil((st.antiHealUntil - now) / 50.0));
                    ddBcApplyEffect(player, ddBcGrievousFx, "attributeslib:grievous", remTicks, st.grievAmp || 0);
                }
                if (!st.lastBypassLogMs || (now - st.lastBypassLogMs) >= 30000) {
                    st.lastBypassLogMs = now;
                    console.info("[DOOMSDAY-BOSSDMG] Clamped EFN setHealth bypass for "
                        + ddBcGetDisplayName(player, "player")
                        + " | jump=+" + bypassJump.toFixed(1)
                        + " -> allowed=+" + (bypassJump * keep).toFixed(1)
                        + " (keep=" + Math.round(keep * 100) + "%)");
                }
                if ((now - st.lastNotifyMs) >= 1200 && typeof player.displayClientMessage === "function") {
                    st.lastNotifyMs = now;
                    player.displayClientMessage(
                        Text.red("☠ Vết Thương Sâu chặn hồi máu trực tiếp (còn " + Math.round(keep * 100) + "%)"),
                        true
                    );
                }
            }
        }

        st.lastHp = curHp;
    } catch (e) {
        ddBcLogErrOnce("tick_antiheal", e);
    }
});

// 4. Lệnh OP /bossdmg để xem & chỉnh nóng trực tiếp trong game
ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    var Arguments = event.arguments;

    function sendStatus(ctx) {
        var capStr = DD_BC_CFG.meleeDmgCap > 0
            ? (Math.round(DD_BC_CFG.meleeDmgCap) + " HP / đòn")
            : "TẮT";
        var pctStr = DD_BC_CFG.pctDmgCap > 0
            ? ((Math.round(DD_BC_CFG.pctDmgCap * 1000) / 10) + "% maxHP / đòn")
            : "TẮT";
        var msg = (DD_BC_CFG.enabled ? "ĐANG BẬT" : "ĐANG TẮT")
            + " | Boss Chặng 1-5 & Phụ: x" + DD_BC_CFG.bossMult
            + " | Lich: x" + DD_BC_DEFAULTS.lichMult
            + " | Macabre: x" + DD_BC_CFG.macabreMult
            + " | Hồi khi giết người: +" + Math.round(DD_BC_CFG.killHealPct * 100) + "%"
            + " | Trần dame cận chiến: " + capStr
            + " | Trần dame % máu: " + pctStr
            + " | Sàn xuyên giáp: " + Math.round(DD_BC_DEFAULTS.meleeFloorPct * 100) + "% (cận chiến) / " + Math.round(DD_BC_DEFAULTS.rangedFloorPct * 100) + "% (tầm xa)"
            + " | Phá Thủ: +" + Math.round(DD_BC_DEFAULTS.stackBonusPct * 100) + "%/tầng (max 4)"
            + " | Giảm hút/hồi máu: " + Math.round((1.0 - DD_BC_DEFAULTS.antiHealKeep1) * 100) + "%-" + Math.round((1.0 - DD_BC_DEFAULTS.antiHealKeep2) * 100) + "% (3s)"
            + " | Quái Tinh Anh/Ác Mộng: " + (DD_BC_CFG.deadlyEnabled ? "BẬT (35 quái)" : "TẮT");
        ctx.source.sendSuccess(Text.gold("⚔ Boss Combat: ").append(Text.white(msg)), false);
        return 1;
    }

    event.register(
        Commands.literal("bossdmg")
            .requires(function (src) { return src.hasPermission(2); })
            .executes(sendStatus)
            .then(Commands.literal("status").executes(sendStatus))
            .then(Commands.literal("deadly")
                .then(Commands.literal("on").executes(function (ctx) {
                    DD_BC_CFG.deadlyEnabled = true;
                    ddBcSaveConfig(ctx.source.server);
                    ctx.source.sendSuccess(Text.green("⚔ ĐÃ BẬT tăng mạnh dame & xuyên giáp cho 35 Quái Ác Mộng / Tinh Anh!"), false);
                    return 1;
                }))
                .then(Commands.literal("off").executes(function (ctx) {
                    DD_BC_CFG.deadlyEnabled = false;
                    ddBcDeadlyCd = {};
                    ddBcSaveConfig(ctx.source.server);
                    ctx.source.sendSuccess(Text.yellow("⚔ ĐÃ TẮT tăng dame Quái Ác Mộng / Tinh Anh."), false);
                    return 1;
                }))
            )
            .then(Commands.literal("on").executes(function (ctx) {
                DD_BC_CFG.enabled = true;
                ddBcSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.green("⚔ ĐÃ BẬT tăng sát thương Boss & chống tank hút máu!"), false);
                return 1;
            }))
            .then(Commands.literal("off").executes(function (ctx) {
                DD_BC_CFG.enabled = false;
                ddBcPlayerState = {};
                ddBcPendingHit = {};
                ddBcSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.yellow("⚔ ĐÃ TẮT tăng sát thương Boss & chống tank hút máu (về nguyên bản)."), false);
                return 1;
            }))
            .then(Commands.literal("reset").executes(function (ctx) {
                DD_BC_CFG.enabled = DD_BC_DEFAULTS.enabled;
                DD_BC_CFG.bossMult = DD_BC_DEFAULTS.bossMult;
                DD_BC_CFG.macabreMult = DD_BC_DEFAULTS.macabreMult;
                DD_BC_CFG.killHealPct = DD_BC_DEFAULTS.killHealPct;
                DD_BC_CFG.meleeDmgCap = DD_BC_DEFAULTS.meleeDmgCap;
                DD_BC_CFG.pctDmgCap = DD_BC_DEFAULTS.pctDmgCap;
                DD_BC_CFG.deadlyEnabled = true;
                ddBcPlayerState = {};
                ddBcPendingHit = {};
                ddBcDeadlyCd = {};
                ddBcSaveConfig(ctx.source.server);
                ctx.source.sendSuccess(Text.green("⚔ Đã khôi phục mặc định: Boss x" + DD_BC_CFG.bossMult + " | Macabre x" + DD_BC_CFG.macabreMult + " | Hồi khi giết: +" + Math.round(DD_BC_CFG.killHealPct * 100) + "% | Trần cận chiến: " + Math.round(DD_BC_CFG.meleeDmgCap) + " HP | Trần % máu: " + (Math.round(DD_BC_CFG.pctDmgCap * 1000) / 10) + "%"), false);
                return 1;
            }))
            .then(
                Commands.literal("pctcap").then(
                    Commands.argument("percent", Arguments.STRING.create(event)).executes(function (ctx) {
                        var raw = String(Arguments.STRING.getResult(ctx, "percent") || "").trim().replace("%", "");
                        var pct = parseFloat(raw);
                        if (isNaN(pct) || pct < 0 || pct > 100) {
                            ctx.source.sendFailure(Text.red("Giá trị không hợp lệ! Nhập % từ 0 (tắt) đến 100 (VD: /bossdmg pctcap 2 hoặc /bossdmg pctcap 1.5)"));
                            return 0;
                        }
                        DD_BC_CFG.pctDmgCap = pct / 100.0;
                        ddBcSaveConfig(ctx.source.server);
                        ctx.source.sendSuccess(Text.green(pct > 0
                            ? ("⚔ Đã đặt trần sát thương theo % máu = " + pct + "% maxHP / đòn (áp dụng ngay!).")
                            : "⚔ Đã TẮT giới hạn trần sát thương theo % máu."), false);
                        return 1;
                    })
                )
            )
            .then(
                Commands.literal("meleecap").then(
                    Commands.argument("hp", Arguments.STRING.create(event)).executes(function (ctx) {
                        var raw = String(Arguments.STRING.getResult(ctx, "hp") || "").trim();
                        var val = parseFloat(raw);
                        if (isNaN(val) || val < 0 || val > 1000000) {
                            ctx.source.sendFailure(Text.red("Giá trị không hợp lệ! Nhập số HP từ 0 (tắt) đến 1000000 (VD: /bossdmg meleecap 10000)"));
                            return 0;
                        }
                        DD_BC_CFG.meleeDmgCap = val;
                        ddBcSaveConfig(ctx.source.server);
                        ctx.source.sendSuccess(Text.green(val > 0
                            ? ("⚔ Đã đặt trần sát thương cận chiến = " + Math.round(val) + " HP / đòn (áp dụng ngay!).")
                            : "⚔ Đã TẮT giới hạn trần sát thương cận chiến."), false);
                        return 1;
                    })
                )
            )
            .then(
                Commands.literal("killheal").then(
                    Commands.argument("percent", Arguments.STRING.create(event)).executes(function (ctx) {
                        var raw = String(Arguments.STRING.getResult(ctx, "percent") || "").trim().replace("%", "");
                        var pct = parseFloat(raw);
                        if (isNaN(pct) || pct < 0 || pct > 100) {
                            ctx.source.sendFailure(Text.red("Giá trị không hợp lệ! Nhập % từ 0 đến 100 (VD: /bossdmg killheal 20)"));
                            return 0;
                        }
                        DD_BC_CFG.killHealPct = pct / 100.0;
                        ddBcSaveConfig(ctx.source.server);
                        ctx.source.sendSuccess(Text.green("⚔ Đã đặt hồi máu khi Boss giết người = +" + pct + "% máu tối đa (áp dụng ngay!)."), false);
                        return 1;
                    })
                )
            )
            .then(
                Commands.literal("mult").then(
                    Commands.argument("value", Arguments.STRING.create(event)).executes(function (ctx) {
                        var raw = String(Arguments.STRING.getResult(ctx, "value") || "").trim();
                        var val = parseFloat(raw);
                        if (isNaN(val) || val < 0.1 || val > 20.0) {
                            ctx.source.sendFailure(Text.red("Giá trị không hợp lệ! Nhập số từ 0.1 đến 20 (VD: /bossdmg mult 3)"));
                            return 0;
                        }
                        DD_BC_CFG.bossMult = val;
                        ddBcSaveConfig(ctx.source.server);
                        ctx.source.sendSuccess(Text.green("⚔ Đã đặt sát thương Boss (trừ Macabre) = x" + val + " (áp dụng ngay!)."), false);
                        return 1;
                    })
                )
            )
            .then(
                Commands.literal("macabre").then(
                    Commands.argument("value", Arguments.STRING.create(event)).executes(function (ctx) {
                        var raw = String(Arguments.STRING.getResult(ctx, "value") || "").trim();
                        var val = parseFloat(raw);
                        if (isNaN(val) || val < 0.1 || val > 20.0) {
                            ctx.source.sendFailure(Text.red("Giá trị không hợp lệ! Nhập số từ 0.1 đến 20 (VD: /bossdmg macabre 1)"));
                            return 0;
                        }
                        DD_BC_CFG.macabreMult = val;
                        ddBcSaveConfig(ctx.source.server);
                        ctx.source.sendSuccess(Text.green("⚔ Đã đặt sát thương riêng Boss Macabre = x" + val + " (áp dụng ngay!)."), false);
                        return 1;
                    })
                )
            )
    );
});

console.info("[DOOMSDAY-BOSSDMG] Boss combat scaling loaded (bossMult=x" + DD_BC_CFG.bossMult + ", macabreMult=x" + DD_BC_CFG.macabreMult + ").");
