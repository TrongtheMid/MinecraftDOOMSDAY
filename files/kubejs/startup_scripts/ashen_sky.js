// priority: 0
// Chuyển màu sương mù đường chân trời Overworld sang tông Tro Tàn u tối (0% tụt FPS)
// Khớp liền mạch với bầu trời tối của Resource Pack MODDOOMSDAY-Mau-Tro-Tan.zip

if (Platform.isClientEnvironment()) {
    ForgeEvents.onEvent("net.minecraftforge.client.event.ViewportEvent$ComputeFogColor", event => {
        try {
            const cam = event.getCamera();
            if (!cam) return;
            const ent = cam.getEntity();
            if (!ent) return;
            const level = ent.level;
            if (!level) return;

            // Trong KubeJS 1.20.1, level.dimension trả về "minecraft:overworld" (hoặc ResourceKey)
            const dimStr = String(level.dimension);
            if (!dimStr.includes("minecraft:overworld")) return;

            const r = event.getRed();
            const g = event.getGreen();
            const b = event.getBlue();
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;

            // Khớp chuẩn với shader position.fsh (khử 78% xanh, hạ sáng đồng bộ vòm trời)
            const nr = (r * 0.22 + lum * 0.78) * 0.32;
            const ng = (g * 0.22 + lum * 0.78) * 0.34;
            const nb = (b * 0.22 + lum * 0.78) * 0.40;

            event.setRed(nr);
            event.setGreen(ng);
            event.setBlue(nb);
        } catch (e) {
            // Không bao giờ để lỗi render làm crash game
        }
    });
}
