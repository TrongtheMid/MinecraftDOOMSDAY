// priority: 0

// Visit the wiki for more info - https://kubejs.com/

// made by blueversal

const VAGABOND_ADV = 'dungeons_and_combat:the_vagabond'

function setStats(player, requireAdvancement) {
  const server = player.server
  const gate = requireAdvancement ? ` if entity @s[advancements={${VAGABOND_ADV}=true}]` : ''
  const base = `execute as ${player.username}${gate} run attribute @s`
  server.runCommandSilent(`${base} minecraft:generic.movement_speed base set 0.1`)
  server.runCommandSilent(`${base} minecraft:generic.attack_speed base set 4`)
}
function fixSoon(player, requireAdvancement) {
  setStats(player, requireAdvancement)
  player.server.scheduleInTicks(5, () => setStats(player, requireAdvancement))
  player.server.scheduleInTicks(40, () => setStats(player, requireAdvancement))
}
function wearingVagabondSet(player) {
  return String(player.headArmorItem.id) === 'dungeons_and_combat:vagabond_helmet'
      && String(player.chestArmorItem.id) === 'dungeons_and_combat:vagabond_chestplate'
      && String(player.legsArmorItem.id) === 'dungeons_and_combat:vagabond_leggings'
      && String(player.feetArmorItem.id) === 'dungeons_and_combat:vagabond_boots'
}
PlayerEvents.inventoryChanged(event => {
  const player = event.player
  const was = player.persistentData.getBoolean('dac_vagabond_worn')
  const now = wearingVagabondSet(player)
  if (was === now) return
  player.persistentData.putBoolean('dac_vagabond_worn', now)
  if (now) fixSoon(player, false)
})
PlayerEvents.respawned(event => fixSoon(event.player, true))
PlayerEvents.loggedIn(event => {
  event.player.persistentData.putBoolean('dac_vagabond_worn', wearingVagabondSet(event.player))
  fixSoon(event.player, true)
})