// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Cutscene thức tỉnh khi nhân vật lần đầu bước vào thế giới
// Tự chạy đúng 1 lần cho từng người chơi khi vào map mới (có lệnh /doomsday_intro để xem lại bất cứ lúc nào).

function playIntroCutscene(server, player) {
    if (!server || !player) return false;
    const name = String(player.username);

    // 1. Đóng mọi giao diện đang mở + kích hoạt góc nhìn thức tỉnh mượt phía Client (~3.8s)
    try {
        player.sendData("doomsday_close_screen", {});
        player.sendData("doomsday_intro_cam", {});
    } catch (e) {}

    // 2. Tạo cảm giác tỉnh dậy từ màn đêm (mờ tối ngắn + bảo hộ tuyệt đối 10s tránh quái cắn lúc mới vào)
    server.runCommandSilent(`effect give ${name} minecraft:resistance 10 4 true`);
    server.runCommandSilent(`effect give ${name} minecraft:blindness 2 0 true`);
    server.runCommandSilent(`effect give ${name} minecraft:darkness 4 0 true`);
    server.runCommandSilent(`effect give ${name} minecraft:slowness 3 4 true`);

    // Âm thanh mở màn trầm lắng
    server.runCommandSilent(`playsound minecraft:ambient.cave master ${name} ~ ~ ~ 0.8 0.65`);
    server.runCommandSilent(`playsound minecraft:entity.lightning_bolt.thunder master ${name} ~ ~ ~ 0.35 0.55`);

    // 3. Hạt tro tàn bay lơ lửng quanh nhân vật trong 6 giây đầu
    const ashTicks = [4, 18, 34, 52, 72, 94, 118];
    ashTicks.forEach(tk => {
        server.scheduleInTicks(tk, () => {
            try {
                if (!player || !player.isAlive()) return;
                const x = player.x.toFixed(1);
                const y = (player.y + 1.8).toFixed(1);
                const z = player.z.toFixed(1);
                server.runCommandSilent(`particle minecraft:white_ash ${x} ${y} ${z} 4.5 2.5 4.5 0.02 65 force ${name}`);
                server.runCommandSilent(`particle minecraft:ash ${x} ${y} ${z} 4.0 2.0 4.0 0.01 45 force ${name}`);
            } catch (e) {}
        });
    });

    // 4. Tiêu đề điện ảnh (t = 1.8s) — chỉ hiện trên màn hình, chưa in vào khung chat
    server.scheduleInTicks(36, () => {
        const titleNbt = `{bold:1, size:2.5f, wrap:1, slideup:1, slideoutdown:1, y:-24.0f, color:"gold"}`;
        const subNbt = `{italic:1, size:1.35f, wrap:1, slideup:1, slideoutdown:1, y:10.0f, color:"gray"}`;
        server.runCommandSilent(`immersivemessages sendcustom ${name} ${titleNbt} 4.2 BIÊN NIÊN SỬ LỤC GIỚI`);
        server.runCommandSilent(`immersivemessages sendcustom ${name} ${subNbt} 4.2 Kẻ Lữ Hành Cuối Cùng • by Noirius`);
        server.runCommandSilent(`playsound minecraft:block.bell.resonate master ${name} ~ ~ ~ 0.85 0.62`);
    });

    // 5. Các dòng độc thoại thức tỉnh hào hùng, gửi sang client vẽ bằng KubeJS Painter lệch trái rõ nét
    const introLines = [
        "Ngày Ấn Tín Bình Minh nứt vỡ, mưa tro phủ kín bảy cõi — còn các vị thần thì ngoảnh mặt bỏ mặc thế gian.",
        "Những kẻ sống sót chỉ biết nép bên đống lửa tàn nơi sảnh cũ, truyền lại vài lời dặn dò ngắn ngủi cho kẻ dám rời đi.",
        "Một thanh thép lạnh, chiếc la bàn cổ chỉ lối, và con đường đơn độc xuyên qua sáu mươi hai cơn ác mộng.",
        "Từ mặt đất đến đáy vực Macabre, từng chúa tể rồi sẽ ngã xuống dưới một dấu chân không chịu dừng lại!"
    ];

    // Chờ tiêu đề + phụ đề giữa màn hình (t=36, 4.2s + hiệu ứng tắt) biến mất hẳn rồi mới hiện thoại bên trái
    let cursorTick = 190; // 9.5s
    introLines.forEach(line => {
        const t = cursorTick;
        const lineSec = Math.max(5.5, Math.min(8.0, Math.round((3.6 + line.length * 0.042) * 10) / 10));
        const lineTicks = Math.round(lineSec * 20);
        server.scheduleInTicks(t, () => {
            try {
                if (player && player.isAlive()) {
                    player.sendData("doomsday_story_line", {
                        text: String(line),
                        ticks: lineTicks
                    });
                }
            } catch (sendErr) {}
            server.runCommandSilent(`playsound minecraft:block.amethyst_block.chime master ${name} ~ ~ ~ 0.22 0.75`);
        });
        cursorTick += lineTicks + 14;
    });

    // 6. Sau khi hiển thị hết tất cả các dòng trên màn hình mới hiện gợi ý cuối
    const hintTick = cursorTick + 16;
    const hint = "» Nhấn phím ] mở Sách Nhiệm Vụ (Biên Niên Sử Lục Giới) để bắt đầu Khu Vực I «";
    server.scheduleInTicks(hintTick, () => {
        const barJson = JSON.stringify({ text: hint, color: "gold", bold: true });
        server.runCommandSilent(`title ${name} actionbar ${barJson}`);
        server.runCommandSilent(`playsound minecraft:ui.toast.challenge_complete master ${name} ~ ~ ~ 0.65 0.95`);
    });

    // 7. Chờ thêm ~2.5 giây sau khi dòng gợi ý cuối tắt hẳn mới in bản lưu cốt truyện vào khung chat
    server.scheduleInTicks(hintTick + 120, () => {
        let introHeaderJson = JSON.stringify([
            { text: "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" },
            { text: "✦ BIÊN NIÊN SỬ LỤC GIỚI: KẺ LỮ HÀNH CUỐI CÙNG ✦", color: "gold", bold: true },
            { text: "\n  Ngày Ấn Tín Bình Minh Vỡ Tan • by Noirius", color: "gray", italic: true }
        ]);
        server.runCommandSilent(`tellraw ${name} ${introHeaderJson}`);
        introLines.forEach(line => {
            let introChatLine = JSON.stringify([{ text: "  " + line, color: "gray", italic: true }]);
            server.runCommandSilent(`tellraw ${name} ${introChatLine}`);
        });
        let introChatHint = JSON.stringify([
            { text: "\n  " + hint + "\n", color: "gold", bold: true },
            { text: "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" }
        ]);
        server.runCommandSilent(`tellraw ${name} ${introChatHint}`);
    });

    return true;
}

PlayerEvents.loggedIn(event => {
    try {
        const player = event.player;
        const server = event.server;
        if (!player || !server) return;
        if (player.persistentData.getBoolean("doomsday_intro_done")) return;

        player.persistentData.putBoolean("doomsday_intro_done", true);
        // Chờ 35 tick (~1.75s) để client tải xong hình ảnh thế giới rồi mới mở cutscene
        server.scheduleInTicks(35, () => {
            try {
                if (player && player.isAlive()) {
                    playIntroCutscene(server, player);
                }
            } catch (e) {}
        });
    } catch (e) {}
});

ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event;
    event.register(
        Commands.literal("doomsday_intro")
            .executes(ctx => {
                const player = ctx.source.player;
                if (!player) return 0;
                playIntroCutscene(ctx.source.server, player);
                return 1;
            })
    );
});
