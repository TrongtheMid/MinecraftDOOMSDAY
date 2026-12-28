// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Đồng bộ 100% tiến trình nhiệm vụ FTB Quests chung cho toàn bộ người chơi trên server
// Cơ chế:
// - Tự động tạo (hoặc nhận lại) DUY NHẤT 1 tổ đội FTB Teams chung cho toàn server ("Biên Niên Sử Lục Giới").
// - Mọi người chơi khi đăng nhập vào server (kể cả người mới vào sau hoặc đã thoát ra vào lại) sẽ tự động gia nhập tổ đội chung này.
// - Bất kỳ ai hoàn thành nhiệm vụ, hạ boss, mở khóa chương hay nhặt vật phẩm nhiệm vụ đều được tính chung cho TẤT CẢ mọi người (kể cả người đang offline).
// - Phần thưởng vật phẩm/XP của từng nhiệm vụ vẫn cho phép mỗi thành viên tự nhận riêng phần của mình.

var ddFtApiCls = null;
var ddFtPropsCls = null;
var ddFtColorCls = null;
var ddFtUuidCls = null;
var ddFtClassesTried = false;

function ddEnsureFtbTeamsClasses() {
    if (ddFtClassesTried) return (ddFtApiCls != null);
    ddFtClassesTried = true;
    try {
        ddFtApiCls = Java.loadClass("dev.ftb.mods.ftbteams.api.FTBTeamsAPI");
        ddFtPropsCls = Java.loadClass("dev.ftb.mods.ftbteams.api.property.TeamProperties");
        ddFtUuidCls = Java.loadClass("java.util.UUID");
        try {
            ddFtColorCls = Java.loadClass("dev.ftb.mods.ftblibrary.icon.Color4I");
        } catch (stColorErr) {
            ddFtColorCls = null;
        }
        console.info("[DOOMSDAY-TEAM] Loaded FTB Teams API classes OK.");
        return true;
    } catch (stLoadErr) {
        console.error("[DOOMSDAY-TEAM] Failed to load FTB Teams classes: " + stLoadErr);
        return false;
    }
}

function ddGetOrCreateSharedParty(stSrv, stTriggerPlayer) {
    if (!ddEnsureFtbTeamsClasses()) return null;
    var stApi = ddFtApiCls.api();
    if (!stApi || !stApi.isManagerLoaded()) return null;
    var stMgr = stApi.getManager();
    if (!stMgr) return null;

    // 1. Thử tìm Party chung đã lưu sẵn trong persistentData của thế giới
    var stSavedId = String(stSrv.persistentData.getString("doomsday_shared_party_id") || "");
    if (stSavedId.length > 0) {
        try {
            var stOptSaved = stMgr.getTeamByID(ddFtUuidCls.fromString(stSavedId));
            if (stOptSaved && stOptSaved.isPresent()) {
                var stSavedTeam = stOptSaved.get();
                if (stSavedTeam && stSavedTeam.isPartyTeam() && stSavedTeam.isValid()) {
                    return stSavedTeam;
                }
            }
        } catch (stFindErr) {}
    }

    // 2. Nếu chưa lưu ID (map cũ đã có đội sẵn): ưu tiên nhận lại Party đang có nhiều thành viên nhất để KHÔNG mất tiến trình cũ
    var stBestParty = null;
    var stBestSize = -1;
    try {
        var stAllTeams = stMgr.getTeams().toArray();
        for (var stTi = 0; stTi < stAllTeams.length; stTi++) {
            var stCand = stAllTeams[stTi];
            if (stCand && stCand.isPartyTeam() && stCand.isValid()) {
                var stCnt = stCand.getMembers().size();
                if (stCnt > stBestSize) {
                    stBestSize = stCnt;
                    stBestParty = stCand;
                }
            }
        }
    } catch (stScanErr) {}

    if (stBestParty != null) {
        try {
            stBestParty.setProperty(ddFtPropsCls.FREE_TO_JOIN, true);
            stBestParty.markDirty();
        } catch (stPropErr1) {}
        stSrv.persistentData.putString("doomsday_shared_party_id", String(stBestParty.getId()));
        console.info("[DOOMSDAY-TEAM] Adopted existing PartyTeam as server-wide shared quest team: " + stBestParty.getId());
        return stBestParty;
    }

    // 3. Chưa có Party nào trên thế giới -> tạo mới từ người chơi đầu tiên (FTB Quests tự chuyển toàn bộ tiến trình sẵn có của họ sang Party!)
    if (!stTriggerPlayer) return null;
    try {
        var stColor = ddFtColorCls ? ddFtColorCls.rgb(0xE8B931) : null;
        var stNewParty = stMgr.createPartyTeam(
            stTriggerPlayer,
            "Biên Niên Sử Lục Giới",
            "Tiến trình nhiệm vụ chung toàn server",
            stColor
        );
        if (stNewParty) {
            try {
                stNewParty.setProperty(ddFtPropsCls.FREE_TO_JOIN, true);
                stNewParty.markDirty();
            } catch (stPropErr2) {}
            stSrv.persistentData.putString("doomsday_shared_party_id", String(stNewParty.getId()));
            console.info("[DOOMSDAY-TEAM] Created server-wide shared quest PartyTeam: " + stNewParty.getId() + " (owner: " + stTriggerPlayer.username + ")");
            return stNewParty;
        }
    } catch (stCreateErr) {
        console.error("[DOOMSDAY-TEAM] Failed to create shared party: " + stCreateErr);
    }
    return null;
}

function ddSyncPlayerToSharedTeam(stSrv, stPlayer, stForceLeaveOtherParty) {
    if (!stSrv || !stPlayer) return false;
    if (!ddEnsureFtbTeamsClasses()) return false;
    var stApi = ddFtApiCls.api();
    if (!stApi || !stApi.isManagerLoaded()) return false;
    var stMgr = stApi.getManager();
    if (!stMgr) return false;

    var stShared = ddGetOrCreateSharedParty(stSrv, stPlayer);
    if (!stShared) return false;

    try {
        var stCurOpt = stMgr.getTeamForPlayer(stPlayer);
        if (stCurOpt && stCurOpt.isPresent()) {
            var stCurTeam = stCurOpt.get();
            if (stCurTeam && String(stCurTeam.getId()) === String(stShared.getId())) {
                return true; // Đã ở trong đội chung rồi
            }
            // Nếu người chơi đang ở trong 1 party lẻ khác (chỉ có 1 mình hoặc khi ép đồng bộ /dongdoi)
            if (stCurTeam && stCurTeam.isPartyTeam()) {
                if (stForceLeaveOtherParty || stCurTeam.getMembers().size() <= 1) {
                    stCurTeam.leave(stPlayer.uuid);
                } else {
                    return false;
                }
            }
        }

        // Gia nhập thẳng vào Party chung của toàn server
        stShared.join(stPlayer);
        stShared.markDirty();
        var stMsg = JSON.stringify([
            { text: "» ", color: "gold", bold: true },
            { text: "Đã tự động đồng bộ vào ", color: "gray" },
            { text: "Tiến Trình Nhiệm Vụ Chung", color: "gold", bold: true },
            { text: " của toàn server! «", color: "gray" }
        ]);
        stSrv.runCommandSilent("tellraw " + stPlayer.username + " " + stMsg);
        console.info("[DOOMSDAY-TEAM] Joined " + stPlayer.username + " into shared quest team " + stShared.getId());
        return true;
    } catch (stJoinErr) {
        console.error("[DOOMSDAY-TEAM] Join error for " + stPlayer.username + ": " + stJoinErr);
        return false;
    }
}

PlayerEvents.loggedIn(function (event) {
    var stPlayer = event.player;
    var stSrv = event.server;
    if (!stPlayer || !stSrv) return;

    // Chờ 30 ticks (~1.5s) để FTB Teams hoàn tất khởi tạo PlayerTeam cho người mới
    stSrv.scheduleInTicks(30, function () {
        try {
            if (stPlayer) {
                ddSyncPlayerToSharedTeam(stSrv, stPlayer, false);
            }
        } catch (stTickErr) {}
    });
});

ServerEvents.commandRegistry(function (event) {
    var stCommands = event.commands;

    function buildSyncTeamCmd(stCmdName) {
        return stCommands.literal(stCmdName)
            .executes(function (ctx) {
                var stSrv = ctx.source.server;
                var stCaller = ctx.source.player;
                if (!stSrv) return 0;

                // Nếu là OP (hoặc Console) -> kéo toàn bộ người chơi đang online vào đội chung
                if (!stCaller || ctx.source.hasPermission(2)) {
                    var stCount = 0;
                    var stList = stSrv.players;
                    for (var stIdx = 0; stIdx < stList.length; stIdx++) {
                        if (ddSyncPlayerToSharedTeam(stSrv, stList[stIdx], true)) {
                            stCount = stCount + 1;
                        }
                    }
                    if (stCaller) {
                        stCaller.tell("§6» Đã đồng bộ §e" + stCount + " người chơi §6vào cùng 1 tiến trình nhiệm vụ chung!");
                    }
                    return 1;
                }

                // Người chơi thường -> tự đồng bộ bản thân vào đội chung
                if (ddSyncPlayerToSharedTeam(stSrv, stCaller, true)) {
                    stCaller.tell("§6» Đã ở trong Tiến Trình Nhiệm Vụ Chung của toàn server!");
                    return 1;
                }
                return 0;
            });
    }

    event.register(buildSyncTeamCmd("dongdoi"));
    event.register(buildSyncTeamCmd("chungteam"));
});
