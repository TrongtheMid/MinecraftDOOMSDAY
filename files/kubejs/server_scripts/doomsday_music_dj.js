// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Hệ thống xoay tua nhạc Overworld mỗi 20 phút (24.000 ticks)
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

var DD_ROTATION_TICKS = 24000; // Đúng 20 phút (1200 giây * 20 ticks)
var DD_INITIAL_TICKS = 60;     // 3 giây sau khi vào Overworld phát ngay bài đầu tiên

var ddDjTicks = 0;
var ddMusicState = {};

if (typeof global.ddMusicPrefs === "undefined" || !global.ddMusicPrefs) {
    global.ddMusicPrefs = {};
}

global.ddGetMusicPref = function (pName) {
    var key = String(pName || "");
    var pref = global.ddMusicPrefs[key];
    if (!pref) {
        pref = { mode: "auto", trackId: "", label: "" };
        global.ddMusicPrefs[key] = pref;
    }
    return pref;
};

global.ddSetMusicPref = function (pName, mode, trackId, label) {
    var key = String(pName || "");
    global.ddMusicPrefs[key] = {
        mode: String(mode || "auto"),
        trackId: String(trackId || ""),
        label: String(label || "")
    };
    var st = ddMusicState[key];
    if (!st) {
        st = { lastIndex: -1, nextTick: ddDjTicks + DD_ROTATION_TICKS };
        ddMusicState[key] = st;
    } else {
        st.nextTick = ddDjTicks + DD_ROTATION_TICKS;
    }
    if (trackId) {
        for (var idx = 0; idx < DD_OVERWORLD_PLAYLIST.length; idx++) {
            if (DD_OVERWORLD_PLAYLIST[idx].id === String(trackId)) {
                st.lastIndex = idx;
                break;
            }
        }
    }
    return global.ddMusicPrefs[key];
};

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
            var djPref = global.ddGetMusicPref(djName);
            if (djPref.mode === "off" || djPref.mode === "loop") {
                continue;
            }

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

                djP.sendData("doomsday_play_music", { track: djTrack.id, label: djTrack.label, loop: false });
                var djBar = JSON.stringify({ text: "♫ " + djTrack.label, color: "gray", italic: true });
                djServer.runCommandSilent("title " + djName + " actionbar " + djBar);
                console.info("[DOOMSDAY-MUSIC] Randomly sent " + djTrack.id + " to " + djName + " (next in 20 min)");
            }
        } catch (djErr) {
            console.error("[DOOMSDAY-MUSIC] Error: " + djErr);
        }
    }
});

PlayerEvents.loggedIn(function (event) {
    try {
        var inName = String(event.player.username);
        var inPref = global.ddGetMusicPref(inName);
        if (inPref.mode === "loop" && inPref.trackId) {
            event.server.scheduleInTicks(60, function () {
                try {
                    var target = event.server.getPlayer(inName);
                    if (target && global.ddGetMusicPref(inName).mode === "loop") {
                        target.sendData("doomsday_play_music", { track: inPref.trackId, label: inPref.label, loop: true });
                    }
                } catch (reErr) {}
            });
        }
    } catch (loginErr) {}
});

PlayerEvents.loggedOut(function (event) {
    try {
        delete ddMusicState[String(event.player.username)];
    } catch (djErr2) {}
});
