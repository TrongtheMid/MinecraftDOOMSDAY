// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Hiệu ứng tro tàn bay nhẹ ngoài trời (100% Client-side, 0 tải server)
// Chỉ rơi ở Overworld khi đứng ngoài trời/gần trời sáng, không rơi trong hang kín hay trong nhà.

var ddAshTried = false;
var ddAshParticle = null;
var ddWhiteAshParticle = null;
var ddAshBlockPosCls = null;
var ddAshLightLayerCls = null;
var ddAshTick = 0;

if (typeof global.doomsdayAshEnabled === "undefined") {
    global.doomsdayAshEnabled = true;
}

function ddAshInit() {
    if (ddAshTried) return (ddAshParticle != null && ddAshBlockPosCls != null);
    ddAshTried = true;
    try {
        var ptCls = Java.loadClass("net.minecraft.core.particles.ParticleTypes");
        ddAshParticle = ptCls.ASH || ptCls.f_123783_;
        ddWhiteAshParticle = ptCls.WHITE_ASH || ptCls.f_123790_;
        ddAshBlockPosCls = Java.loadClass("net.minecraft.core.BlockPos");
        ddAshLightLayerCls = Java.loadClass("net.minecraft.world.level.LightLayer");
        console.info("[DOOMSDAY-ASH-CLI] Initialized drifting ash particles OK.");
        return (ddAshParticle != null && ddAshBlockPosCls != null);
    } catch (err) {
        console.error("[DOOMSDAY-ASH-CLI] Failed to init ash particles: " + err);
        return false;
    }
}

function ddAshMakePos(x, y, z) {
    if (typeof ddAshBlockPosCls.containing === "function") {
        return ddAshBlockPosCls.containing(x, y, z);
    }
    return ddAshBlockPosCls.m_274561_(x, y, z);
}

function ddAshSkyLight(level, pos) {
    if (typeof level.getBrightness === "function") {
        return level.getBrightness(ddAshLightLayerCls.SKY, pos);
    }
    if (typeof level.m_45517_ === "function") {
        return level.m_45517_(ddAshLightLayerCls.SKY, pos);
    }
    return 0;
}

function ddAshCanSeeSky(level, pos) {
    if (typeof level.canSeeSky === "function") {
        return level.canSeeSky(pos);
    }
    if (typeof level.m_45527_ === "function") {
        return level.m_45527_(pos);
    }
    return false;
}

function ddAshSpawn(level, pType, x, y, z, vx, vy, vz) {
    if (typeof level.addParticle === "function") {
        level.addParticle(pType, x, y, z, vx, vy, vz);
    } else if (typeof level.m_7106_ === "function") {
        level.m_7106_(pType, x, y, z, vx, vy, vz);
    }
}

ClientEvents.tick(function () {
    try {
        if (!global.doomsdayAshEnabled) return;
        ddAshTick++;
        if (ddAshTick % 2 !== 0) return;

        if (typeof Client === "undefined" || !Client) return;
        if (typeof Client.isPaused === "function" && Client.isPaused()) return;
        if (typeof Client.m_91104_ === "function" && Client.m_91104_()) return;

        var player = Client.player;
        var level = Client.level;
        if (!player || !level) return;

        // Chỉ tạo tro ở Overworld (Nether basalt deltas đã có sẵn tro vanilla)
        var dimStr = "";
        try {
            if (typeof level.m_46472_ === "function") {
                var rk = level.m_46472_();
                if (rk) {
                    if (typeof rk.m_135782_ === "function") dimStr = String(rk.m_135782_());
                    else if (typeof rk.location === "function") dimStr = String(rk.location());
                    else dimStr = String(rk);
                }
            } else if (typeof level.dimension === "function") {
                var dimObj = level.dimension();
                if (dimObj) {
                    if (typeof dimObj.location === "function") dimStr = String(dimObj.location());
                    else if (typeof dimObj.m_135782_ === "function") dimStr = String(dimObj.m_135782_());
                    else dimStr = String(dimObj);
                }
            } else if (level.dimension != null) {
                dimStr = String(level.dimension);
            }
        } catch (dimErr) {
            dimStr = "";
        }
        if (dimStr.indexOf("minecraft:overworld") === -1) return;

        if (!ddAshInit()) return;

        var px = Number(player.x);
        var py = Number(player.y);
        var pz = Number(player.z);
        var headPos = ddAshMakePos(px, py + 1.5, pz);
        // Không sinh hạt khi đang ở sâu trong hang tối
        if (ddAshSkyLight(level, headPos) < 10) return;

        var i;
        var sx;
        var sy;
        var sz;
        var spos;
        // 5 hạt tro sẫm + 2 hạt tro trắng bay chéo nhẹ quanh người chơi
        for (i = 0; i < 7; i++) {
            sx = px + (Math.random() - 0.5) * 34.0;
            sy = py + 1.0 + Math.random() * 12.0;
            sz = pz + (Math.random() - 0.5) * 34.0;
            spos = ddAshMakePos(sx, sy, sz);
            if (!ddAshCanSeeSky(level, spos)) continue;

            var pType = (i < 5 || !ddWhiteAshParticle) ? ddAshParticle : ddWhiteAshParticle;
            var vx = 0.012 + (Math.random() - 0.35) * 0.018;
            var vy = -0.015 - Math.random() * 0.025;
            var vz = 0.006 + (Math.random() - 0.5) * 0.015;
            ddAshSpawn(level, pType, sx, sy, sz, vx, vy, vz);
        }
    } catch (tickErr) {
        // Tránh spam log mỗi tick nếu có lỗi bất ngờ
        if (ddAshTick < 20) {
            console.error("[DOOMSDAY-ASH-CLI] Tick error: " + tickErr);
        }
    }
});
