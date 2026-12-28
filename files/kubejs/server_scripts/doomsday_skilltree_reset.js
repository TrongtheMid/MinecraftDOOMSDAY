// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Lệnh /taydiem tẩy toàn bộ Passive Skill Tree (mất 20% tổng điểm, giống hệt Amnesia Scroll)
// Không cần OP; kết hợp với nút [Tẩy điểm (-20%)] ngay góc trên phải trong trang Skill Tree.

var DD_RESPEC_PENALTY = 0.20;
var ddRespecLastMs = {};

function ddRespecGetClasses() {
    var Provider = Java.loadClass("daripher.skilltree.capability.skill.PlayerSkillsProvider");
    var Dispatcher = Java.loadClass("daripher.skilltree.network.NetworkDispatcher");
    var SyncMsg = Java.loadClass("daripher.skilltree.network.message.SyncPlayerSkillsMessage");
    var PacketDist = Java.loadClass("net.minecraftforge.network.PacketDistributor");
    return {
        Provider: Provider,
        Dispatcher: Dispatcher,
        SyncMsg: SyncMsg,
        PacketDist: PacketDist
    };
}

function ddRespecSyncPlayer(classes, player) {
    var target = null;
    try {
        target = classes.PacketDist.PLAYER.with(function () { return player; });
    } catch (eSam) {
        var Supplier = Java.loadClass("java.util.function.Supplier");
        var sup = new JavaAdapter(Supplier, { get: function () { return player; } });
        target = classes.PacketDist.PLAYER.with(sup);
    }
    classes.Dispatcher.network_channel.send(target, new classes.SyncMsg(player));
}

function ddRespecPreview(player) {
    try {
        var classes = ddRespecGetClasses();
        var cap = classes.Provider.get(player);
        if (!cap) {
            player.tell(Text.red("[Tẩy điểm] Không đọc được dữ liệu kỹ năng của bạn."));
            return 0;
        }
        var learned = Number(cap.getPlayerSkills().size());
        var unspent = Number(cap.getSkillPoints());
        if (learned <= 0) {
            player.tell(Text.yellow("[Tẩy điểm] Bạn chưa học kỹ năng nào để tẩy (đang dư " + unspent + " điểm)."));
            return 0;
        }
        var total = learned + unspent;
        var kept = Math.floor(total * (1.0 - DD_RESPEC_PENALTY));
        var lost = total - kept;
        player.tell(
            Text.gold("[Tẩy điểm] ")
                .append(Text.white("Hiện có "))
                .append(Text.aqua(learned + " đã học"))
                .append(Text.white(" + "))
                .append(Text.green(unspent + " dư"))
                .append(Text.white(" = "))
                .append(Text.yellow(total + " điểm"))
                .append(Text.white(". Tẩy sẽ mất "))
                .append(Text.red(lost + " điểm (-20%)"))
                .append(Text.white(", còn "))
                .append(Text.green(kept + " điểm"))
                .append(Text.white(". Gõ "))
                .append(Text.gold("/taydiem confirm"))
                .append(Text.white(" để xác nhận."))
        );
        return 1;
    } catch (e) {
        console.error("[LUCGIOI-RESPEC] preview error: " + e);
        player.tell(Text.red("[Tẩy điểm] Lỗi khi đọc điểm kỹ năng: " + e));
        return 0;
    }
}

function ddRespecExecute(player) {
    try {
        var uid = String(player.uuid || player.username || "");
        var now = Date.now();
        if (uid && ddRespecLastMs[uid] && (now - ddRespecLastMs[uid]) < 1500) {
            return 0;
        }
        var classes = ddRespecGetClasses();
        var cap = classes.Provider.get(player);
        if (!cap) {
            player.tell(Text.red("[Tẩy điểm] Không đọc được dữ liệu kỹ năng của bạn."));
            return 0;
        }
        var learned = Number(cap.getPlayerSkills().size());
        var unspent = Number(cap.getSkillPoints());
        if (learned <= 0) {
            player.tell(Text.yellow("[Tẩy điểm] Bạn chưa học kỹ năng nào để tẩy (không bị trừ điểm)."));
            return 0;
        }
        if (uid) ddRespecLastMs[uid] = now;
        // Giống hệt AmnesiaScrollItem.m_7203_: resetTree() hoàn điểm đã học trước, sau đó nhân (1 - 0.20) rồi ép int
        cap.resetTree(player);
        var totalAfterReset = Number(cap.getSkillPoints());
        var kept = Math.floor(totalAfterReset * (1.0 - DD_RESPEC_PENALTY));
        var lost = totalAfterReset - kept;
        if (kept < 0) kept = 0;
        cap.setSkillPoints(kept);

        // Đồng bộ lại ngay xuống client để trang Skill Tree cập nhật tức thì
        ddRespecSyncPlayer(classes, player);

        player.tell(
            Text.green("[Tẩy điểm] ")
                .append(Text.white("Đã tẩy xong "))
                .append(Text.aqua(learned + " kỹ năng"))
                .append(Text.white(" | Mất "))
                .append(Text.red(lost + " điểm (-20%)"))
                .append(Text.white(" | Còn lại "))
                .append(Text.gold(kept + " điểm"))
                .append(Text.white("."))
        );
        return 1;
    } catch (e) {
        console.error("[LUCGIOI-RESPEC] execute error: " + e);
        player.tell(Text.red("[Tẩy điểm] Lỗi khi tẩy điểm: " + e));
        return 0;
    }
}

ServerEvents.commandRegistry(function (event) {
    var Commands = event.commands;
    event.register(
        Commands.literal("taydiem")
            .executes(function (ctx) {
                var p = ctx.source.player;
                if (!p) return 0;
                return ddRespecPreview(p);
            })
            .then(
                Commands.literal("confirm")
                    .executes(function (ctx) {
                        var p = ctx.source.player;
                        if (!p) return 0;
                        return ddRespecExecute(p);
                    })
            )
    );
});

NetworkEvents.dataReceived("dd_respec_confirm", function (event) {
    if (!event || !event.player) return;
    ddRespecExecute(event.player);
});
