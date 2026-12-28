// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Trình phát nhạc nền phía Client bằng SimpleSoundInstance.forMusic
// Không suy giảm theo khoảng cách (attenuation = NONE), phát stereo đầy đủ, tôn trọng thanh âm lượng Music (40%),
// và tách nhịp 5 tick sau lệnh stop để tránh xung đột với Raise Sound Limit Simplified (rsls).

var ddCliSoundEvtCls = null;
var ddCliSimpleSoundCls = null;
var ddCliResLocCls = null;
var ddCliSoundSrcCls = null;
var ddCliRandomCls = null;
var ddCliAttenCls = null;
var ddCliMusicApiTried = false;
var ddCliPendingTrack = null;
var ddCliPendingLoop = false;
var ddCliPendingDelay = 0;

function ddEnsureMusicClasses() {
    if (ddCliMusicApiTried) return (ddCliSimpleSoundCls != null);
    ddCliMusicApiTried = true;
    try {
        ddCliResLocCls = Java.loadClass("net.minecraft.resources.ResourceLocation");
        ddCliSoundEvtCls = Java.loadClass("net.minecraft.sounds.SoundEvent");
        ddCliSimpleSoundCls = Java.loadClass("net.minecraft.client.resources.sounds.SimpleSoundInstance");
        ddCliSoundSrcCls = Java.loadClass("net.minecraft.sounds.SoundSource");
        try { ddCliRandomCls = Java.loadClass("net.minecraft.util.RandomSource"); } catch (eR) { ddCliRandomCls = null; }
        try { ddCliAttenCls = Java.loadClass("net.minecraft.client.resources.sounds.SoundInstance$Attenuation"); } catch (eA) { ddCliAttenCls = null; }
        console.info("[DOOMSDAY-MUSIC-CLI] Loaded native Minecraft music classes OK.");
        return true;
    } catch (ddLoadErr) {
        console.error("[DOOMSDAY-MUSIC-CLI] Failed to load music classes: " + ddLoadErr);
        return false;
    }
}

NetworkEvents.dataReceived("doomsday_stop_music", function (event) {
    try {
        ddCliPendingTrack = null;
        ddCliPendingLoop = false;
        ddCliPendingDelay = 0;
        if (typeof Client === "undefined" || !Client) return;
        if (!ddEnsureMusicClasses()) return;
        var smStop = Client.getSoundManager();
        if (smStop) {
            smStop.stop(null, ddCliSoundSrcCls.MUSIC);
        }
    } catch (ddStopErr) {
        console.error("[DOOMSDAY-MUSIC-CLI] Stop error: " + ddStopErr);
    }
});

NetworkEvents.dataReceived("doomsday_play_music", function (event) {
    try {
        if (typeof Client === "undefined" || !Client) return;
        if (!ddEnsureMusicClasses()) return;
        var trackId = String(event.data.getString("track") || "");
        if (!trackId) return;
        var wantLoop = false;
        try { wantLoop = Boolean(event.data.getBoolean("loop")); } catch (eLoop) { wantLoop = false; }

        // Dừng nhạc cũ trước, chờ 5 tick rồi mới phát bài mới để không bị rsls hủy luồng
        var smPre = Client.getSoundManager();
        if (smPre) {
            smPre.stop(null, ddCliSoundSrcCls.MUSIC);
        }
        ddCliPendingTrack = trackId;
        ddCliPendingLoop = wantLoop;
        ddCliPendingDelay = 5;
        console.info("[DOOMSDAY-MUSIC-CLI] Queued track: doomsday_ost:" + trackId + " | loop=" + wantLoop);
    } catch (ddRecvErr) {
        console.error("[DOOMSDAY-MUSIC-CLI] Receive error: " + ddRecvErr);
    }
});

ClientEvents.tick(function (event) {
    if (ddCliPendingTrack === null) return;
    if (ddCliPendingDelay > 0) {
        ddCliPendingDelay = ddCliPendingDelay - 1;
        return;
    }
    var playId = ddCliPendingTrack;
    var playLoop = ddCliPendingLoop;
    ddCliPendingTrack = null;
    ddCliPendingLoop = false;
    try {
        if (typeof Client === "undefined" || !Client) return;
        if (!ddEnsureMusicClasses()) return;
        var smPlay = Client.getSoundManager();
        if (!smPlay) return;

        var rl = new ddCliResLocCls("doomsday_ost", playId);
        var ev = ddCliSoundEvtCls.createVariableRangeEvent(rl);
        var inst = null;
        if (playLoop && ddCliRandomCls != null && ddCliAttenCls != null) {
            var rnd = (typeof ddCliRandomCls.create === "function") ? ddCliRandomCls.create() : ddCliRandomCls.m_216327_();
            inst = new ddCliSimpleSoundCls(rl, ddCliSoundSrcCls.MUSIC, 1.0, 1.0, rnd, true, 0, ddCliAttenCls.NONE, 0.0, 0.0, 0.0, true);
        } else {
            inst = ddCliSimpleSoundCls.forMusic(ev);
        }
        var resolved = smPlay.getSoundEvent(rl);
        var hasEvent = (resolved != null);
        smPlay.play(inst);
        console.info("[DOOMSDAY-MUSIC-CLI] Playing doomsday_ost:" + playId + " | loop=" + playLoop + " | soundEventFound=" + hasEvent + " | musicVol=" + Client.options.getSoundSourceVolume(ddCliSoundSrcCls.MUSIC));
    } catch (ddPlayErr) {
        console.error("[DOOMSDAY-MUSIC-CLI] Play error: " + ddPlayErr);
    }
});
