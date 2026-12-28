// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Nghi thức triệu hồi Brood Eetle tại The End
// (Endergetic 1.20.1-5.0.1 để trống biome tag của eetle_nest nên không tự sinh tự nhiên —
//  nghi thức này giúp người chơi triệu hồi Brood Eetle 100% ổn định, không rủi ro worldgen!)

const DD_BE_COOLDOWN = {};

BlockEvents.rightClicked("minecraft:purpur_pillar", event => {
    const player = event.player;
    const level = event.level;
    if (!player || !level || level.isClientSide()) return;
    if (event.hand != "MAIN_HAND") return;
    if (!player.isCrouching()) return;

    const item = event.item;
    if (!item || item.id != "minecraft:ender_eye") return;

    const dim = String(level.dimension);
    if (dim !== "minecraft:the_end") {
        player.tell("§5[Brood Eetle] §7Nghi thức chỉ có thể thực hiện tại chiều không gian §dThe End§7!");
        event.cancel();
        return;
    }

    const pos = event.block.pos;
    // Kiểm tra có khối Chorus Flower ngay trên đỉnh Purpur Pillar (hoặc chỉ cần đặt 1 Purpur Pillar)
    const above = level.getBlock(pos.x, pos.y + 1, pos.z);
    if (String(above.id) !== "minecraft:chorus_flower") {
        player.tell("§5[Brood Eetle] §7Hãy đặt §d1 bông Chorus Flower §7lên trên khối §dPurpur Pillar§7, sau đó giữ §eShift + Chuột Phải §7vào Purpur Pillar bằng §aEye of Ender§7!");
        event.cancel();
        return;
    }

    const now = Date.now();
    const key = String(player.uuid);
    if (DD_BE_COOLDOWN[key] && (now - DD_BE_COOLDOWN[key]) < 15000) {
        player.tell("§5[Brood Eetle] §7Đang hồi chiêu nghi thức, chờ vài giây...");
        event.cancel();
        return;
    }
    DD_BE_COOLDOWN[key] = now;

    // Tiêu thụ Chorus Flower trên đỉnh + 1 Eye of Ender
    above.set("minecraft:air");
    if (!player.isCreative()) {
        item.count -= 1;
    }

    const boss = level.createEntity("endergetic:brood_eetle");
    if (boss) {
        boss.setPosition(pos.x + 0.5, pos.y + 2.0, pos.z + 0.5);
        boss.spawn();
        level.server.runCommandSilent(`playsound minecraft:entity.ender_dragon.growl hostile @a ${pos.x} ${pos.y} ${pos.z} 1.2 1.3`);
        level.server.runCommandSilent(`particle minecraft:portal ${pos.x + 0.5} ${pos.y + 2.0} ${pos.z + 0.5} 1.5 1.5 1.5 0.2 80`);
        player.tell("§5§l[Brood Eetle] §dNữ Hoàng Bọ Hư Không đã đáp xuống từ hư vô!");
    }
    event.cancel();
});
