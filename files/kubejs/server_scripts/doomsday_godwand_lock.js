// priority: 0
// Biên Niên Sử Tro Tàn — Khóa chế tạo tự do God Wand (chỉ OP lấy bằng /give)

ServerEvents.recipes(function (event) {
    event.remove({ id: "godwand:god_wand" });
    event.remove({ output: "godwand:god_wand" });
});
