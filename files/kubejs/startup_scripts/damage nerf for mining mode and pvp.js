// priority: 0

// Visit the wiki for more info - https://kubejs.com/

// made by ekazuya [my friend]

		//Makes it so player does half damage in EpicFight Mining Mode and against players
ForgeEvents.onEvent("net.minecraftforge.event.entity.living.LivingHurtEvent", event => global.onHurt(event))
/**
 * 
 * @param {Internal.LivingHurtEvent} event 
 */
global.onHurt = event => {
	 //Defining things dont touch
	try {
     let { entity, amount, source } = event
	 if (!entity || !source || !entity.level || entity.level.isClientSide()) return
	 let player = source.player
	 if (!player) return
	 let sourceType = String(source.immediate?.type || "")
	 if (sourceType != "entity.minecraft.player" && sourceType != "minecraft:player") return
	 let playerData = String(player.getNbt() || "")
	 let newAmount = amount

	 //Decreased damage in Mining mode part
	 if (playerData.includes("VANILLA") && !player.isCreative()) {
		 player.displayClientMessage(Component.of(Text.of("You're in mining mode so no full damage for you").darkRed()), true)
		 newAmount = newAmount * 0.5
	 }

	 //Decreased damage against players part (fix entity.type check in KubeJS 1.20.1)
	 let isTargetPlayer = false
	 try {
		 if (typeof entity.kjs$isPlayer === "function") isTargetPlayer = Boolean(entity.kjs$isPlayer())
		 else if (typeof entity.isPlayer === "function") isTargetPlayer = Boolean(entity.isPlayer())
	 } catch (e) {}
	 if (!isTargetPlayer) {
		 let tStr = String(entity.type || "")
		 isTargetPlayer = (tStr == "minecraft:player" || tStr == "entity.minecraft.player")
	 }
	 if (isTargetPlayer) {
		 newAmount = newAmount * 0.2
	 }

	 if (newAmount != amount) {
		 event.setAmount(newAmount)
	 }

 } catch (error) {
     console.warn("[DAMAGE-NERF] Error: " + error)
 }
}