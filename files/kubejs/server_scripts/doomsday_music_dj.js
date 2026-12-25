// priority: 0
// Biên Niên Sử Tro Tàn — Hệ thống xoay tua nhạc Overworld mỗi 10 phút (12.000 ticks)
// Gửi gói dữ liệu trực tiếp sang Client (SimpleSoundInstance.forMusic) để phát full stereo, không giảm âm theo tọa độ!

var DD_OVERWORLD_PLAYLIST = [
    { id: "alicia", label: "Alicia" },
    { id: "whispers_of_the_old_path", label: "Whispers of the Old Path" },
    { id: "luminous_voyage", label: "Luminous Voyage" },
    { id: "windborne_journey", label: "Windborne Journey" },
    { id: "wandering_minstrel", label: "Wandering Minstrel" },
    { id: "zoltraak", label: "Zoltraak" },
    { id: "the_curvent_path", label: "The Curvent Path" }
];

var DD_ROTATION_TICKS = 12000; // Đúng 10 phút (600 giây * 20 ticks)
var DD_INITIAL_TICKS = 60;     // 3 giây sau khi vào Overworld phát ngay bài đầu tiên

var ddDjTicks = 0;
var ddMusicState = {};

function ddPickRandomTrackIndex(ddLastIdx, ddTotal) {
    if (ddTotal <= 1) return 0;
    if (ddLastIdx < 0 || ddLastIdx >= ddTotal) {
        return Math.floor(Math.random() * ddTotal);
    }
    var ddPick = Math.floor(Math.random() * (ddTotal - 1));
    if (ddPick >= ddLastIdx) {
        ddPick = ddPick + 1;
    }
    return ddPick;
}

ServerEvents.tick(function (event) {
    ddDjTicks = ddDjTicks + 1;
    if (ddDjTicks % 20 !== 0) return;

    var djServer = event.server;
    if (!djServer) return;

    var djPlayers = djServer.players;
    for (var djI = 0; djI < djPlayers.length; djI++) {
        try {
            var djP = djPlayers[djI];
            var djName = String(djP.username);
            var djDim = String(djP.level.dimension).toLowerCase();
            if (djDim.indexOf("overworld") === -1) {
                continue;
            }

            var djSt = ddMusicState[djName];
            if (!djSt) {
                djSt = {
                    lastIndex: -1,
                    nextTick: ddDjTicks + DD_INITIAL_TICKS
                };
                ddMusicState[djName] = djSt;
                continue;
            }

            if (ddDjTicks >= djSt.nextTick) {
                var djNextIdx = ddPickRandomTrackIndex(djSt.lastIndex, DD_OVERWORLD_PLAYLIST.length);
                var djTrack = DD_OVERWORLD_PLAYLIST[djNextIdx];
                djSt.lastIndex = djNextIdx;
                djSt.nextTick = ddDjTicks + DD_ROTATION_TICKS;

                djP.sendData("doomsday_play_music", { track: djTrack.id, label: djTrack.label });
                var djBar = JSON.stringify({ text: "♫ " + djTrack.label, color: "gray", italic: true });
                djServer.runCommandSilent("title " + djName + " actionbar " + djBar);
                console.info("[DOOMSDAY-MUSIC] Randomly sent " + djTrack.id + " to " + djName + " (next in 10 min)");
            }
        } catch (djErr) {
            console.error("[DOOMSDAY-MUSIC] Error: " + djErr);
        }
    }
});

PlayerEvents.loggedOut(function (event) {
    try {
        delete ddMusicState[String(event.player.username)];
    } catch (djErr2) {}
});
