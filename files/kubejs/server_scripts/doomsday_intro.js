// priority: 0
// Biên Niên Sử Tro Tàn — Cutscene thức tỉnh khi nhân vật lần đầu bước vào thế giới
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
        server.runCommandSilent(`immersivemessages sendcustom ${name} ${titleNbt} 5.5 BIÊN NIÊN SỬ TRO TÀN`);
        server.runCommandSilent(`immersivemessages sendcustom ${name} ${subNbt} 5.5 Ngày Ấn Tín Bình Minh Vỡ Tan`);
        server.runCommandSilent(`playsound minecraft:block.bell.resonate master ${name} ~ ~ ~ 0.85 0.62`);
    });

    // 5. Các dòng độc thoại thức tỉnh (lúc này nhân vật đã tự do di chuyển & nhìn quanh!)
    const introLines = [
        "Tôi không còn nhớ bầu trời thực sự có màu gì nữa...",
        "Khi Ấn Tín Bình Minh vỡ tan, tro bụi rơi xuống như tuyết — và các vị thần dần biến mất.",
        "Tỉnh dậy giữa đống lửa tàn này, chỉ còn thanh thép trong tay và những người đồng đội đứng cạnh tôi."
    ];

    let cursorTick = 152; // 7.6s
    introLines.forEach(line => {
        const t = cursorTick;
        const lineSec = Math.max(7.5, Math.min(10.5, Math.round((4.5 + line.length * 0.048) * 10) / 10));
        server.scheduleInTicks(t, () => {
            const boxNbt = `{italic:1, size:1.45f, wrap:1, typewriter:1, slideup:1, slideoutdown:1, y:24.0f, color:"white"}`;
            server.runCommandSilent(`immersivemessages sendcustom ${name} ${boxNbt} ${lineSec} ${line}`);
            server.runCommandSilent(`playsound minecraft:block.amethyst_block.chime master ${name} ~ ~ ~ 0.22 0.75`);
        });
        cursorTick += Math.round(lineSec * 20) + 14;
    });

    // 6. Sau khi hiển thị hết tất cả các dòng trên màn hình mới hiện gợi ý cuối
    const hintTick = cursorTick + 16;
    const hint = "» Nhấn phím ] mở Sách Nhiệm Vụ để đọc Chương I và bắt đầu hành trình «";
    server.scheduleInTicks(hintTick, () => {
        const barJson = JSON.stringify({ text: hint, color: "gold", bold: true });
        server.runCommandSilent(`title ${name} actionbar ${barJson}`);
        const hintNbt = `{bold:1, size:1.25f, wrap:1, slideup:1, slideoutdown:1, y:34.0f, color:"gold"}`;
        server.runCommandSilent(`immersivemessages sendcustom ${name} ${hintNbt} 6.5 ${hint}`);
        server.runCommandSilent(`playsound minecraft:ui.toast.challenge_complete master ${name} ~ ~ ~ 0.65 0.95`);
    });

    // 7. Chờ thêm ~3.5 giây sau khi dòng gợi ý cuối tắt hẳn mới in bản lưu cốt truyện vào khung chat
    server.scheduleInTicks(hintTick + 200, () => {
        let introHeaderJson = JSON.stringify([
            { text: "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" },
            { text: "✦ BIÊN NIÊN SỬ TRO TÀN ✦", color: "gold", bold: true },
            { text: "\n  Ngày Ấn Tín Bình Minh Vỡ Tan", color: "gray", italic: true }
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
