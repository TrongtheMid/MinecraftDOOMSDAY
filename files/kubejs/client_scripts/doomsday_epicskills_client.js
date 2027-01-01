// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Nhận snapshot thống kê mở khóa kỹ năng Epic Fight Skill Tree từ server
// Lưu vào global.ddEsStats để startup_scripts/doomsday_epicskills_progress_hook.js hiển thị ngay trên SkillTreeScreen.

NetworkEvents.dataReceived("dd_es_stats", function (event) {
    try {
        var data = event.data;
        if (!data) return;
        var kills = {};
        var custom = {};
        if (data.contains && data.contains("kills")) {
            var kt = data.getCompound("kills");
            var kkeys = kt.getAllKeys().toArray();
            for (var i = 0; i < kkeys.length; i++) {
                var k = String(kkeys[i]);
                kills[k] = Number(kt.getInt(k) || kt.getDouble(k) || 0);
            }
        } else if (data.kills) {
            for (var k2 in data.kills) kills[k2] = Number(data.kills[k2] || 0);
        }
        if (data.contains && data.contains("custom")) {
            var ct = data.getCompound("custom");
            var ckeys = ct.getAllKeys().toArray();
            for (var j = 0; j < ckeys.length; j++) {
                var c = String(ckeys[j]);
                custom[c] = Number(ct.getInt(c) || ct.getDouble(c) || 0);
            }
        } else if (data.custom) {
            for (var c2 in data.custom) custom[c2] = Number(data.custom[c2] || 0);
        }
        global.ddEsStats = { kills: kills, custom: custom, updatedAt: Date.now() };
    } catch (e) {
        console.error("[DOOMSDAY-ES-CLI] sync parse error: " + e);
    }
});
