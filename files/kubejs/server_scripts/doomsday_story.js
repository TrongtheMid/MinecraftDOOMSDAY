// priority: 0
// Biên Niên Sử Tro Tàn — Hệ thống dẫn truyện tự động (68 phân cảnh)
// Hiển thị chữ lớn rõ nét không khung nền bằng ImmersiveMessages + in song song xuống thanh chat

const STORY_SCENES = {
    "q01_start": {
        "title": "BIÊN NIÊN SỬ TRO TÀN",
        "titleColor": "gold",
        "subtitle": "Lời Thức Tỉnh Giữa Đêm Trường",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.7,
        "lines": [
            "Tôi không còn nhớ bầu trời thực sự có màu gì nữa...",
            "Ấn Tín Bình Minh vỡ tan, tro phủ xuống nhân gian.",
            "Sáu kẻ sống sót thức dậy với thanh thép và la bàn cổ."
        ],
        "actionbar": "» Khởi đầu Chặng 1: Chế Haunted Bell triệu hồi Bellringer «"
    },
    "q02_bellringer": {
        "title": "TIẾNG CHUÔNG TẮT LỊM",
        "titleColor": "green",
        "subtitle": "Linh hồn gõ chuông giữa đồng sương",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Tiếng chuông ma vỡ nát giữa màn sương ẩm lạnh.",
            "Phía đầm lầy đen xa xa, một cổ thú vừa tỉnh giấc."
        ],
        "actionbar": "» Tiếp theo: Chế Fossil Bait triệu hồi Swampjaw «"
    },
    "q03_swampjaw": {
        "title": "QUÁI THÚ ĐẦM LẦY GỤC NGÃ",
        "titleColor": "green",
        "subtitle": "Hàm răng cổ đại ẩn dưới bùn đen",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Swampjaw chìm sâu xuống bùn, vùng đầm lầy lại yên ắng.",
            "La bàn rung mạnh hướng về mê cung dưới lòng rừng già."
        ],
        "actionbar": "» Tiếp theo: Tìm dungeonnowloading:labyrinth phá hủy Chaos Spawner «"
    },
    "q04_chaos_spawner": {
        "title": "MÊ CUNG HỖN MANG SỤP ĐỔ",
        "titleColor": "green",
        "subtitle": "Cỗ máy cổ đại bơm quái vật ra mặt đất",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Lồng sắt đổ sụp, cỗ máy sinh quái ngừng hẳn hoạt động.",
            "Dấu vết tử linh dẫn lối thẳng xuống hầm mộ Catacombs."
        ],
        "actionbar": "» Tiếp theo: Tìm irons_spellbooks:catacombs đánh thức Dead King «"
    },
    "q05_dead_king": {
        "title": "VUA XÁC SỐNG NGÃ XUỐNG",
        "titleColor": "aqua",
        "subtitle": "Kẻ bị giam cầm trên chính ngai vàng của mình",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.8,
        "lines": [
            "Ánh lửa trong mắt Dead King tắt lịm trên ngai vàng lạnh.",
            "Trên mặt đất chỉ còn hòn đảo nghĩa địa của Corrupted Lich."
        ],
        "actionbar": "» Tiếp theo: Tìm graveyard:lich_prison thanh tẩy Corrupted Lich «"
    },
    "q06_lich": {
        "title": "MẶT ĐẤT ĐƯỢC THANH TẨY",
        "titleColor": "green",
        "subtitle": "Trùm cuối của hành trình trên mặt đất",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.9,
        "lines": [
            "Corrupted Lich tan thành tro xanh dưới vầng trăng đỏ.",
            "Mặt đất tạm yên, nhưng la bàn đã chỉ về cổng Minecells.",
            "Chương I Tiểu Thuyết đã mở khóa."
        ],
        "actionbar": "» Đã mở Chương I Tiểu Thuyết! Chặng 2: Tìm minecells:overworld_portal «"
    },
    "q07_colossus": {
        "title": "CỰ NHÂN RÊU PHONG YÊN NGHỈ",
        "titleColor": "green",
        "subtitle": "Người khổng lồ ngủ quên trong đền rêu cổ",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Tảng đá rêu phong đổ rạp, khu rừng cổ dần lắng cơn nộ.",
            "Ký hiệu trên bệ đá hé lộ nhiều cổ thú khác đang thức giấc."
        ],
        "actionbar": ""
    },
    "q08_frostbitten": {
        "title": "BĂNG GIÁ NGÔI ĐỀN TAN VỠ",
        "titleColor": "aqua",
        "subtitle": "Cự nhân băng giá nơi đền tuyết hoang",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Lớp giáp băng vỡ vụn giữa ngôi đền tuyết hoang vắng.",
            "Bão tuyết dịu xuống khi người gác đền cuối cùng yên nghỉ."
        ],
        "actionbar": ""
    },
    "q09_skeletosaurus": {
        "title": "CỔ THÚ XƯƠNG KHÔ HÓA BỤI",
        "titleColor": "white",
        "subtitle": "Bộ xương cổ thú vùng dậy giữa tổ đá",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Bộ xương khổng lồ hóa bụi giữa vùng tổ đá hoang vu.",
            "Oán khí tan đi, trả cổ thú về giấc ngủ ngàn năm."
        ],
        "actionbar": ""
    },
    "q10_dune_sentinel": {
        "title": "BÃO CÁT LĂNG MỘ LẮNG XUỐNG",
        "titleColor": "yellow",
        "subtitle": "Hộ vệ sa mạc trong kim tự tháp đổ nát",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Ngọn giáo vàng đổ xuống, cơn bão cát lăng mộ dần tan.",
            "Người hộ vệ cuối cùng đã rời khỏi ca gác vĩnh cửu."
        ],
        "actionbar": ""
    },
    "q11_paladin": {
        "title": "LỜI NGUYỀN HIỆP SĨ ĐỨT ĐOẠN",
        "titleColor": "aqua",
        "subtitle": "Hiệp sĩ bị nguyền giữa vương quốc sụp đổ",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Vị hiệp sĩ khuỵu gối, lớp sương đen rút sạch khỏi giáp bạc.",
            "Lời nguyền trong vương quốc sụp đổ cuối cùng đã đứt đoạn."
        ],
        "actionbar": ""
    },
    "q12_boros": {
        "title": "MƯA TÊN NGỪNG RƠI",
        "titleColor": "aqua",
        "subtitle": "Hộ vệ của Sức Mạnh tại Đền Lưỡng Cực",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Fairkeeper Boros hạ cung, đại điện phía Tây chìm vào tĩnh lặng.",
            "Cánh cửa đối diện mở ra — Fairkeeper Ouros đã thức tỉnh."
        ],
        "actionbar": ""
    },
    "q13_ouros": {
        "title": "CỔ ĐIỆN LƯỠNG CỰC TĨNH LẶNG",
        "titleColor": "aqua",
        "subtitle": "Hộ vệ của Trí Tuệ tại Đền Lưỡng Cực",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Ánh sáng đỏ trong Đền Lưỡng Cực đồng loạt tắt dịu.",
            "Cả Sức Mạnh lẫn Trí Tuệ của cổ điện đều đã bị vượt qua."
        ],
        "actionbar": ""
    },
    "q14_novel_1": {
        "title": "CHƯƠNG I: NGÀY TRO RƠI",
        "titleColor": "gold",
        "subtitle": "Ngày Tro Rơi — Ngọn Lửa Đầu Tiên Giữa Sáu Kẻ Không Tên",
        "subtitleColor": "yellow",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.9,
        "lines": [
            "Mưa tro phủ kín, nhưng lửa trại đầu tiên vẫn cháy sáng.",
            "Từ hôm nay, sáu kẻ xa lạ trở thành một đội."
        ],
        "actionbar": "» Đã đọc xong Chương I! Chặng 2: Tiến vào cổng Minecells và Terramity I «"
    },
    "q15_concierge": {
        "title": "CÂY CẦU ĐEN THẤT THỦ",
        "titleColor": "dark_green",
        "subtitle": "Người lính gác bị lãng quên giữa nhà tù không bầu trời",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Gã gác ngục gục ngã, xích sắt tắt hẳn trên Cầu Đen.",
            "Bên dưới hầm Insufferable Crypt đang giữ chìa khóa Nether."
        ],
        "actionbar": "» Tiếp theo: Xuống Insufferable Crypt hạ Conjunctivius «"
    },
    "q16_conjunctivius": {
        "title": "PHONG ẤN ĐỊA NGỤC RẠN VỠ",
        "titleColor": "dark_red",
        "subtitle": "Đoạt Boss Stem Cell để mở khóa cổng Nether",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.8,
        "lines": [
            "Con mắt bị xiềng xích vỡ tan, rơi ra viên Boss Stem Cell.",
            "Phong ấn ngăn cánh cổng Địa Ngục Nether đã bị gỡ bỏ!",
            "Lời đồn về Court of Gnomes gọi cả đội quay lại mặt đất."
        ],
        "actionbar": "» Cổng Nether đã mở! Tiếp theo: Tìm terramity:court_of_gnomes gọi Gob «"
    },
    "q17_gob": {
        "title": "HỒI CHUÔNG THỨ NHẤT",
        "titleColor": "yellow",
        "subtitle": "Đánh thức Giai Đoạn 1 trên toàn thế giới",
        "subtitleColor": "gray",
        "sound": "minecraft:entity.wither.spawn",
        "pitch": 1.1,
        "lines": [
            "Vua Gnome đổ sập xuống sảnh vàng giữa tàn lửa cuối.",
            "Hồi chuông vô hình vang lên — Giai Đoạn 1 thức tỉnh!",
            "Từ đêm nay, quái vật khắp thế giới sẽ mạnh hơn hẳn."
        ],
        "actionbar": "» Giai Đoạn 1 kích hoạt! Tiếp theo: Gọi sét gần Sniffer triệu hồi Super Sniffer «"
    },
    "q18_super_sniffer": {
        "title": "SẴN SÀNG CHO BIỂN LỬA",
        "titleColor": "green",
        "subtitle": "Thử thách cuối cùng trước khi bước xuống biển lửa",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Dòng sét cổ đại rút khỏi thân thể Super Sniffer.",
            "Chương II đã mở; cánh cổng Địa Ngục đang chờ phía trước."
        ],
        "actionbar": "» Đã mở Chương II Tiểu Thuyết! Chặng 3: Xuống Nether hạ The Wither «"
    },
    "q19_novel_2": {
        "title": "CHƯƠNG II: CÂY CẦU ĐEN",
        "titleColor": "gold",
        "subtitle": "Cây Cầu Đen và Lời Hứa Dưới Cơn Mưa Tro",
        "subtitleColor": "yellow",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.9,
        "lines": [
            "Hồi chuông Giai Đoạn 1 vang khắp chân trời mưa tro.",
            "Sáu con người tựa lưng vào nhau tiến xuống Địa Ngục."
        ],
        "actionbar": "» Đã đọc xong Chương II! Chặng 3: Xuống Nether hạ The Wither «"
    },
    "q20_wither": {
        "title": "NGÔI SAO ĐỊA NGỤC",
        "titleColor": "dark_red",
        "subtitle": "Đoạt Nether Star mở cổng The End và kích hoạt Giai Đoạn 2",
        "subtitleColor": "gray",
        "sound": "minecraft:entity.wither.death",
        "pitch": 0.75,
        "lines": [
            "Thực thể ba đầu nổ tung, để lại viên Nether Star trắng muốt.",
            "Làn sóng áp lực quét qua — Giai Đoạn 2 chính thức bật!",
            "Trước khi vào The End, hãy lên The Aether rèn sức mạnh."
        ],
        "actionbar": "» Cổng The End mở! Tiếp theo: The Aether và Trial Guardian «"
    },
    "q21_trial_guardian": {
        "title": "NGƯỜI PHÁN XÉT CÚI ĐẦU",
        "titleColor": "gold",
        "subtitle": "Đánh thức Giai Đoạn 3 và mở đường tới The End",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.9,
        "lines": [
            "Trial Guardian thu vũ khí, cúi đầu công nhận cả đội.",
            "Hồi chuông Giai Đoạn 3 vang lên, mở quặng tầng cuối.",
            "Chương III đã mở. Hãy tiến tới Stronghold và The End."
        ],
        "actionbar": "» Đã mở Chương III Tiểu Thuyết! Chặng 4: Tiêu diệt Ender Dragon «"
    },
    "q22_awful_ghast": {
        "title": "ĐỈNH THÁP LỬA LẶNG IM",
        "titleColor": "red",
        "subtitle": "Ác linh gào thét trên đỉnh tháp địa ngục",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Tiếng khóc ai oán trên đỉnh tháp dung nham đã tắt hẳn.",
            "Phía xa qua màn khói, pháo đài Keeping Castle vẫn rực cháy."
        ],
        "actionbar": ""
    },
    "q23_nether_keeper": {
        "title": "PHÁO ĐÀI ĐỊA NGỤC THẤT THỦ",
        "titleColor": "red",
        "subtitle": "Chúa tể thiết giáp của pháo đài địa ngục",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Chúa tể thiết giáp ngã xuống giữa đại sảnh gạch đen.",
            "Hơi nóng từ đáy sâu báo hiệu còn cổ thú đang ẩn mình."
        ],
        "actionbar": ""
    },
    "q24_lava_eater": {
        "title": "LÕI DUNG NHAM NGUỘI LẠNH",
        "titleColor": "red",
        "subtitle": "Cự thú nuốt chửng dung nham",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Cự thú lõi lửa đông cứng thành đá đen nguội lạnh.",
            "Con đường tiếp theo dẫn về pháo đài thung lũng cát linh hồn."
        ],
        "actionbar": ""
    },
    "q25_withered_abom": {
        "title": "PHÁO ĐÀI LINH HỒN ĐƯỢC GIẢI THOÁT",
        "titleColor": "dark_red",
        "subtitle": "Quái thai khô héo giữa tàn tích linh hồn",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Khối oán niệm cháy rụi tan thành làn khói trắng lạnh lẽo.",
            "Bên kia thung lũng, rừng nấm Warped vẫn sáng đầy cảnh báo."
        ],
        "actionbar": ""
    },
    "q26_warped_fungus": {
        "title": "RỪNG NẤM DỊ GIỚI BÌNH YÊN",
        "titleColor": "aqua",
        "subtitle": "Cổ nấm đột biến giữa rừng xanh dị giới",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Tổ nấm đột biến đổ sập, đám bào tử độc dần tiêu tan.",
            "Biển lửa đã lặng — đã đến lúc hướng lên The Aether."
        ],
        "actionbar": ""
    },
    "q27_slider": {
        "title": "CỔ MÁY ĐỀN ĐỒNG VỠ TAN",
        "titleColor": "aqua",
        "subtitle": "Khối đá sống chỉ khuất phục trước lưỡi cúp",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Vỏ đá ngàn năm của Slider vỡ vụn trong Đền Đồng.",
            "Trên tầng mây cao, ngôi Đền Bạc vẫn tỏa sáng lạnh lẽo."
        ],
        "actionbar": ""
    },
    "q28_valkyrie": {
        "title": "CUỘC ĐẤU DANH DỰ TRÊN MÂY",
        "titleColor": "aqua",
        "subtitle": "Cuộc đấu danh dự giữa biển mây trắng",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Valkyrie Queen gác thương, nghiêng đầu nhận kết quả tỷ thí.",
            "Phía chân trời, ánh nóng Đền Vàng đang chờ phía trước."
        ],
        "actionbar": ""
    },
    "q29_sun_spirit": {
        "title": "NGỌN LỬA ĐỀN VÀNG LỤI TÀN",
        "titleColor": "gold",
        "subtitle": "Ngọn lửa vĩnh cửu thiêu đốt tầng mây",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Ngọn lửa vĩnh cửu trong Đền Vàng đột ngột lụi tàn.",
            "Nhưng từ đỉnh Đền Bạch Kim vẫn vọng về tiếng ngân trầm sâu."
        ],
        "actionbar": ""
    },
    "q30_aerwhale": {
        "title": "KHÚC NGÂN BIỂN MÂY LẮNG ĐỌNG",
        "titleColor": "aqua",
        "subtitle": "Sinh vật thống trị bầu trời Đền Bạch Kim",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Vị vua cá voi mây hóa thành sương trắng giữa trời cao.",
            "La bàn dẫn lối tới phòng thí nghiệm bỏ hoang bị phong kín."
        ],
        "actionbar": ""
    },
    "q31_aechor": {
        "title": "PHÒNG THÍ NGHIỆM ĐƯỢC THANH TẨY",
        "titleColor": "green",
        "subtitle": "Cổ hoa đột biến trong phòng thí nghiệm bỏ hoang",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Cánh hoa đột biến héo rũ, dứt hẳn luồng độc tố cổ xưa.",
            "Ngoài cửa, mây đen đã tụ quanh Đền Đồng Thau."
        ],
        "actionbar": ""
    },
    "q32_eots": {
        "title": "CON MẮT BÃO TỐ KHÉP LẠI",
        "titleColor": "aqua",
        "subtitle": "Cơn cuồng phong bất tận của Đền Đồng Thau",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Con mắt bão tố vỡ tan, những cột gió xoáy sụp đổ.",
            "Trên tầng mây cao nhất, Aether Dragon vừa chuyển mình."
        ],
        "actionbar": ""
    },
    "q33_aether_dragon": {
        "title": "RỒNG THIÊN GIỚI NGÃ XUỐNG",
        "titleColor": "aqua",
        "subtitle": "Chúa tể tối thượng cuối cùng của chín tầng mây",
        "subtitleColor": "gray",
        "sound": "minecraft:entity.ender_dragon.death",
        "pitch": 1.15,
        "lines": [
            "Đôi cánh pha lê vỡ thành ánh sáng trôi khắp biển mây.",
            "Khúc bi ca của Thiên Giới The Aether đã khép lại trọn vẹn."
        ],
        "actionbar": "★ Đã chinh phục trọn vẹn Thiên Giới The Aether! ★"
    },
    "q34_novel_3": {
        "title": "CHƯƠNG III: ĐỊA NGỤC VÀ THIÊN GIỚI",
        "titleColor": "gold",
        "subtitle": "Biển Lửa Địa Ngục và Cánh Hoa Trên Biển Mây",
        "subtitleColor": "yellow",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.9,
        "lines": [
            "Từ biển lửa đến biển mây, cả đội đã vượt ranh giới sống chết.",
            "Cánh hoa Aether vẫn tỏa sáng như hẹn ước ngày bình yên."
        ],
        "actionbar": "» Đã đọc xong Chương III! Chặng 4: Bước vào The End đánh Ender Dragon «"
    },
    "q35_dragon": {
        "title": "TIẾNG GẦM CUỐI CỦA HƯ KHÔNG",
        "titleColor": "dark_purple",
        "subtitle": "Phá vỡ ổ khóa cuối cùng của Tam Đại Chiến Dịch",
        "subtitleColor": "gray",
        "sound": "minecraft:entity.ender_dragon.death",
        "pitch": 0.85,
        "lines": [
            "Ender Dragon vỡ tung thành muôn vàn tia sáng tím.",
            "Nhưng ba vết nứt đỏ thẫm lập tức xé toạc bầu trời Hư Không.",
            "Chương IV đã mở: Tam Đại Chiến Dịch đang thức tỉnh."
        ],
        "actionbar": "» Đã mở Chương IV Tiểu Thuyết! Chặng 5: Tam Đại Chiến Dịch «"
    },
    "q36_shelterer": {
        "title": "PHÁO ĐÀI SỐNG NỨT VỠ",
        "titleColor": "light_purple",
        "subtitle": "Kẻ ẩn mình trong pháo đài Shulker ngoài đảo xa",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Lớp giáp của Shelterer nứt vỡ ngoài rìa đảo Hư Không.",
            "Xa xa, bóng tòa tháp đổ nát hiện dần trong sương tím."
        ],
        "actionbar": ""
    },
    "q37_chorusent": {
        "title": "BÓNG ĐÊM THÁP CỔ TAN BIẾN",
        "titleColor": "light_purple",
        "subtitle": "Sinh vật dị biến nơi tàn tích tháp The End",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Chorusent gục xuống, ánh tím lạnh lẽo tan vào trời đen.",
            "Trên đỉnh tháp Shulker gần đó vẫn còn một chiếc rương lạ."
        ],
        "actionbar": ""
    },
    "q38_shulker_mimic": {
        "title": "CÁI BẪY HƯ KHÔNG VỠ VỤN",
        "titleColor": "light_purple",
        "subtitle": "Cái bẫy tử thần trên đỉnh tháp Shulker",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Chiếc rương giả vỡ tan tành giữa đỉnh tháp Shulker.",
            "Đã đến lúc trở về đối mặt Tam Đại Chiến Dịch."
        ],
        "actionbar": ""
    },
    "q39_novel_4": {
        "title": "CHƯƠNG IV: BẦU TRỜI KHÔNG SAO",
        "titleColor": "gold",
        "subtitle": "Bầu Trời Không Sao — Hồi Kết Giả Dối",
        "subtitleColor": "yellow",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.9,
        "lines": [
            "Rồng Hư Không ngã xuống, nhưng trời lại nứt vết đỏ thẫm.",
            "Hồi kết giả dối vỡ tan — cả đội vẫn không buông kiếm."
        ],
        "actionbar": "» Đã đọc xong Chương IV! Chặng 5: Bắt đầu Tam Đại Chiến Dịch «"
    },
    "q40_pyro_knight": {
        "title": "LIỆT HỎA PHÁO ĐÀI TẮT LỊM",
        "titleColor": "gold",
        "subtitle": "Chiến thần đầu tiên của Pháo Đài Lửa",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Kiếm lửa của Pyro Knight rơi xuống nền đá đen hoang tàn.",
            "Xa xa, ngôi giáo đường cổ đang ngân thánh ca méo mó."
        ],
        "actionbar": ""
    },
    "q41_high_priest": {
        "title": "THÁNH CA MÉO MÓ NGỪNG NGÂN",
        "titleColor": "gold",
        "subtitle": "Tiếng thánh ca méo mó trong ngôi giáo đường cổ",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Đại Tư Tế khuỵu xuống, dứt hẳn bài thánh ca điên loạn.",
            "Phía chân trời, Thần Điện Sunleia đang chói lòa tro vàng."
        ],
        "actionbar": ""
    },
    "q42_sunleia": {
        "title": "ÁNH DƯƠNG KHẮC NGHIỆT DỊU LẠI",
        "titleColor": "yellow",
        "subtitle": "Ánh sáng chói lòa trong Thần Điện cổ",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Hào quang gay gắt của Sunleia vỡ thành bụi vàng nhẹ.",
            "Chỉ còn Kamath — người giữ ổ khóa đầu tiên của Macabre."
        ],
        "actionbar": ""
    },
    "q43_kamath": {
        "title": "Ổ KHÓA THỨ NHẤT VỠ TAN",
        "titleColor": "gold",
        "subtitle": "Ổ khóa thứ nhất dẫn tới cõi Ác Mộng Macabre",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Thanh kiếm nặng của Kamath gãy đôi giữa tàn tích cổ.",
            "Ổ khóa thứ nhất ngăn cách cõi Ác Mộng Macabre đã mở!"
        ],
        "actionbar": "★ Hoàn tất Nhánh Chiến Thần (Khóa Macabre 1/3)! ★"
    },
    "q44_dame_fortuna": {
        "title": "VÁN CƯỢC SINH TỬ KHÉP LẠI",
        "titleColor": "light_purple",
        "subtitle": "Ván cược sinh tử giữa những lá bài ma thuật",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Những lá bài ma thuật bốc cháy thành tro tím trong gió đêm.",
            "Chiếc Dusk Key rung lên báo hiệu cuộc chạm trán kế tiếp."
        ],
        "actionbar": ""
    },
    "q45_rosalyne": {
        "title": "BẢN NHẠC ĐÊM SÂU KHÉP LẠI",
        "titleColor": "light_purple",
        "subtitle": "Khúc bi ca cuối cùng của bóng tối",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Vũ điệu kiếm của Rosalyne tan thành làn sương bạc trên cỏ.",
            "Đêm lại tĩnh mịch trước khi cả đội quay về chiến dịch chính."
        ],
        "actionbar": ""
    },
    "q46_old_champion": {
        "title": "NHÀ VÔ ĐỊCH ĐẶT KIẾM XUỐNG",
        "titleColor": "gold",
        "subtitle": "Di hài nhà vô địch dưới phần mộ cổ",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Đôi tay xương trắng cuối cùng cũng buông chuôi kiếm cũ.",
            "Phía trước là Thánh Đường của vị hiệp sĩ không thể chết."
        ],
        "actionbar": ""
    },
    "q47_returning_knight": {
        "title": "LỜI THỀ THÁNH ĐƯỜNG YÊN GIẤC",
        "titleColor": "gold",
        "subtitle": "Hiệp sĩ trở về từ cõi chết nơi thánh đường",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Returning Knight gục xuống dưới mái vòm đổ nát.",
            "Dấu tích tiếp theo dẫn ngược xuống vương quốc tro Nether."
        ],
        "actionbar": ""
    },
    "q48_decaying_king": {
        "title": "NGỌN LỬA SUY TÀN TẮT HẲN",
        "titleColor": "red",
        "subtitle": "Vị vua suy tàn giữa vương quốc tro lửa",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Ngọn lửa trên vương miện Decaying King tắt hẳn.",
            "Hành trình tiếp tục hướng về tế đàn Old Moon Altar."
        ],
        "actionbar": ""
    },
    "q49_moonknight": {
        "title": "BÓNG TRĂNG TÀN TAN VÀO ĐÊM",
        "titleColor": "aqua",
        "subtitle": "Bóng trăng tàn bước ra từ tế đàn cổ",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Fallen Icon tan thành đốm sáng bạc giữa đêm tĩnh lặng.",
            "Dấu vết huyền thoại thứ năm dẫn vào khu rừng sồi tối."
        ],
        "actionbar": ""
    },
    "q50_big_chungus": {
        "title": "HUYỀN THOẠI RỪNG SỒI KHUẤT PHỤC",
        "titleColor": "yellow",
        "subtitle": "Sinh vật kỳ bí ẩn sâu trong rừng sồi tối",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Huyền thoại rừng sồi tối đã khuất phục sau màn giao tranh.",
            "Khi rút Chaos Orb, bầu không khí lập tức nặng nề hẳn."
        ],
        "actionbar": ""
    },
    "q51_day_stalker": {
        "title": "ÁNH SÁNG PHÁN XÉT DỊU XUỐNG",
        "titleColor": "gold",
        "subtitle": "Nửa ánh sáng của Song Thần Nhật Nguyệt",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Ánh sáng phán xét của Day Stalker dịu dần rồi tan biến.",
            "Cái bóng song sinh còn lại vẫn rình rập trong đêm đặc."
        ],
        "actionbar": ""
    },
    "q52_night_prowler": {
        "title": "SONG THẦN NHẬT NGUYỆT AN GIẤC",
        "titleColor": "dark_purple",
        "subtitle": "Nửa bóng tối của Song Thần Nhật Nguyệt",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Night Prowler tan vào bóng tối sau người anh em song sinh.",
            "Bệ đá Blackstone Pedestal đã sẵn sàng gọi Chaos Monarch."
        ],
        "actionbar": ""
    },
    "q53_chaos_monarch": {
        "title": "Ổ KHÓA THỨ HAI VỠ TAN",
        "titleColor": "gold",
        "subtitle": "Ổ khóa thứ hai dẫn tới cõi Ác Mộng Macabre",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.65,
        "lines": [
            "Quân Vương Hỗn Mang tan thành làn gió đen qua nền đá.",
            "Ổ khóa thứ hai ngăn cách cõi Ác Mộng Macabre đã mở!"
        ],
        "actionbar": "★ Hoàn tất Bát Đại Cô Vương (Khóa Macabre 2/3)! ★"
    },
    "q54_merlin": {
        "title": "BẬC THẦY CỔ PHÁP NGÃ XUỐNG",
        "titleColor": "light_purple",
        "subtitle": "Nửa thứ nhất của Hội Pháp Sư Bóng Tối",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Áo choàng Merlin rách toạc, ma lực tím xoáy quanh mái vòm.",
            "Sorceress Circe vẫn đứng vững giữa vòng pháp trận."
        ],
        "actionbar": ""
    },
    "q55_circe": {
        "title": "HỢP THỂ MA PHÁP BÙNG NỔ",
        "titleColor": "light_purple",
        "subtitle": "Nửa thứ hai của Hội Pháp Sư Bóng Tối",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Hai luồng ma lực cổ đại hút chặt lấy nhau giữa cơn lốc.",
            "Đại Pháp Sư hợp thể Archmage Gundalf đã giáng lâm!"
        ],
        "actionbar": ""
    },
    "q56_gundalf": {
        "title": "ĐỈNH CAO MA PHÁP BỊ PHÁ VỠ",
        "titleColor": "gold",
        "subtitle": "Đại Pháp Sư hợp thể tối thượng",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Trượng cổ của Gundalf vỡ thành bụi sao trên biển dung nham.",
            "Chỉ còn thử thách cuối: giáng sét xuống Super Sniffer."
        ],
        "actionbar": ""
    },
    "q57_ultra_sniffer": {
        "title": "ĐỈNH CAO PHÀM TRẦN",
        "titleColor": "gold",
        "subtitle": "Ổ khóa thứ ba của Macabre và đánh thức Giai Đoạn 4",
        "subtitleColor": "gray",
        "sound": "minecraft:entity.wither.spawn",
        "pitch": 0.8,
        "lines": [
            "Cơn bão sét tan rã khi Ultra Sniffer gục xuống nền đất cháy.",
            "Giai Đoạn 4 ập xuống — nhuộm trời trong màn sương đỏ lạnh.",
            "Ổ khóa 3/3 vỡ tan, dao Sacrificial Dirk đã mở cổng Macabre."
        ],
        "actionbar": "★ Giai Đoạn 4 + Khóa Macabre 3/3! Mở Macabre và đọc Chương V! ★"
    },
    "q58_novel_5": {
        "title": "CHƯƠNG V: TAM ĐẠI CHIẾN DỊCH",
        "titleColor": "gold",
        "subtitle": "Tam Đại Chiến Dịch — Lời Hẹn Đêm Trước Cổng Ác Mộng",
        "subtitleColor": "yellow",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.9,
        "lines": [
            "Ba chiến dịch khép lại, Sacrificial Dirk đã nằm trong tay.",
            "Đêm trước cổng Ác Mộng, cả đội giữ chung một lời hẹn."
        ],
        "actionbar": "» Đã đọc xong Chương V! Mở cổng Macabre bước vào Chặng Cuối «"
    },
    "q59_morphegor": {
        "title": "ẢO ẢNH ÁC MỘNG TAN BIẾN",
        "titleColor": "dark_red",
        "subtitle": "Chúa tể đầu tiên của chiều không gian Macabre",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Thân thật của Morphegor bị xuyên thủng, ảo ảnh vỡ vụn.",
            "Sâu trong sương đỏ, lãnh địa Valamon vẫn đang chờ."
        ],
        "actionbar": ""
    },
    "q60_valamon": {
        "title": "ĐỒ TỂ XÁC THỊT GỤC NGÃ",
        "titleColor": "dark_red",
        "subtitle": "Chúa tể thứ hai của Macabre",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Chiếc rìu của Valamon gãy đôi trên vùng đất mục ruỗng.",
            "Từ xa đã vọng lại tiếng kinh tụng của Gomoria."
        ],
        "actionbar": ""
    },
    "q61_gomoria": {
        "title": "LỜI KINH HUYẾT NHỤC TẮT HẲN",
        "titleColor": "dark_red",
        "subtitle": "Chúa tể thứ ba của Macabre",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Gomoria tan biến, dứt hẳn chuỗi kinh tụng điên cuồng.",
            "Phía trước chỉ còn hai nỗi kinh hoàng: Baal và Gargamaw."
        ],
        "actionbar": ""
    },
    "q62_baal": {
        "title": "GIAI ĐOẠN CUỐI GIÁNG LÂM",
        "titleColor": "dark_red",
        "subtitle": "Kích hoạt Giai Đoạn Cuối trên toàn thế giới",
        "subtitleColor": "gray",
        "sound": "minecraft:entity.wither.spawn",
        "pitch": 0.65,
        "lines": [
            "Trái tim đen của Baal ngừng đập sau trận chiến bất tận.",
            "Giai Đoạn Cuối giáng lâm — bóng tối sâu nhất bao trùm!",
            "Chỉ còn Gargamaw chắn trước trận chiến sinh tử cuối cùng."
        ],
        "actionbar": "» Tiếp theo: Đánh thức Gargamaw — chúa tể cuối cùng trước Dead Soul «"
    },
    "q63_gargamaw": {
        "title": "NĂM CHÚA TỂ ĐÃ NGÃ",
        "titleColor": "dark_red",
        "subtitle": "Chúa tể hung bạo nhất Macabre và Giai Đoạn 5",
        "subtitleColor": "gray",
        "sound": "minecraft:entity.wither.spawn",
        "pitch": 0.6,
        "lines": [
            "Tiếng gào của Gargamaw tắt ngấm, cả năm chúa tể đã ngã.",
            "Giai Đoạn 5 tràn qua, tro tàn kết thành thực thể Dead Soul.",
            "Hãy chế tạo Perturbation và bước vào trận chiến cuối!"
        ],
        "actionbar": "» TRẬN CHIẾN CUỐI: Chế Perturbation triệu hồi Dead Soul! «"
    },
    "q64_bellemoth": {
        "title": "CHUÔNG TÀ GIÁO PHÁI VỠ NÁT",
        "titleColor": "red",
        "subtitle": "Kẻ canh giữ mê cung của Giáo Phái Azazel",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Quả chuông đồng đen của Bellemoth vỡ vụn dưới hành lang.",
            "Đường tới đài tưởng niệm thủ lĩnh Azazel đã rộng mở."
        ],
        "actionbar": ""
    },
    "q65_azazel": {
        "title": "CHIẾN XA ĐỊA NGỤC SỤP ĐỔ",
        "titleColor": "dark_red",
        "subtitle": "Thủ lĩnh tối cao của Giáo Phái Địa Ngục",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Chiến xa Azazel vỡ tung, ánh sáng giả tạo vụt tắt hẳn.",
            "Chỉ còn cỗ máy cổ đại ngủ quên ngoài trạm không gian."
        ],
        "actionbar": ""
    },
    "q66_obliterator": {
        "title": "CỖ MÁY HỦY DIỆT TẮT NGẤM",
        "titleColor": "gold",
        "subtitle": "Vũ khí cổ đại ngủ quên ngoài trạm không gian",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Lõi năng lượng của The Obliterator phụt tắt giữa khoảng không.",
            "Con đường tiến tới hồi kết không còn bất kỳ trở ngại nào."
        ],
        "actionbar": ""
    },
    "q67_dead_god": {
        "title": "BÌNH MINH SAU NGÀY TẬN THẾ",
        "titleColor": "gold",
        "subtitle": "Thực thể tổng hợp sức mạnh của cả năm chúa tể",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.75,
        "lines": [
            "Dead Soul vỡ thành hàng triệu hạt tro sáng bay lên trời.",
            "Lần đầu sau ngày tận thế, tuyết tro ngừng rơi hoàn toàn.",
            "Tia nắng bình minh đầu tiên đã xuyên qua tầng mây xám!"
        ],
        "actionbar": "★ PHÁ ĐẢO THÀNH CÔNG! Mở Chương VI Tiểu Thuyết đọc Lời Kết! ★"
    },
    "q68_novel_6": {
        "title": "BẦU TRỜI XANH ĐÃ TRỞ LẠI",
        "titleColor": "gold",
        "subtitle": "Đêm Dài Nhất — Bình Minh Sau Ngày Tận Thế",
        "subtitleColor": "yellow",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.9,
        "lines": [
            "Các vị thần đã rời đi, không có phép màu nào rơi xuống.",
            "Nhưng cả đội có nhau — và bình minh đã trở lại."
        ],
        "actionbar": "★ CHÚC MỪNG SÁU VỊ ANH HÙNG ĐÃ PHÁ ĐẢO BIÊN NIÊN SỬ TRO TÀN! ★"
    }
};

var ddStoryPlayedSession = {};

function playStoryScene(server, sceneId, forceReplay) {
    const scene = STORY_SCENES[sceneId];
    if (!scene) return false;

    // Chống lặp khi nhiều người chơi trong đội cùng hoàn thành nhiệm vụ boss:
    // khóa kép (bộ nhớ phiên + persistentData) đảm bảo mỗi cảnh chỉ phát tự động DUY NHẤT 1 lần cho cả thế giới.
    if (!forceReplay) {
        if (ddStoryPlayedSession[sceneId]) {
            return false;
        }
        try {
            var playedMap = server.persistentData.getCompound("doomsday_played_scenes");
            if (playedMap.getBoolean(sceneId)) {
                ddStoryPlayedSession[sceneId] = true;
                return false;
            }
            ddStoryPlayedSession[sceneId] = true;
            playedMap.putBoolean(sceneId, true);
            server.persistentData.put("doomsday_played_scenes", playedMap);
        } catch (dedupErr) {
            ddStoryPlayedSession[sceneId] = true;
            console.error("[DOOMSDAY-STORY] Dedup error: " + dedupErr);
        }
    }

    // Cập nhật tiến độ HUD nhiệm vụ chính ngay lập tức cho cả đội
    try {
        if (global.doomsdayMarkScene) {
            global.doomsdayMarkScene(server, sceneId);
        }
    } catch (e) {}

    // Thoát màn hình FTB Quests / túi đồ 1 lần để người chơi xem đoạn chiếu thoại ngoài màn hình chính (sau đó tự do)
    try {
        server.players.forEach(p => {
            p.sendData("doomsday_close_screen", {});
        });
    } catch (e) {}

    server.scheduleInTicks(2, () => {
        const titleNbt = `{bold:1, size:2.3f, wrap:1, slideup:1, slideoutdown:1, y:-24.0f, color:"${scene.titleColor}"}`;
        const subNbt = `{italic:1, size:1.35f, wrap:1, slideup:1, slideoutdown:1, y:8.0f, color:"${scene.subtitleColor}"}`;
        server.runCommandSilent(`immersivemessages sendcustom @a ${titleNbt} 5.5 ${scene.title}`);
        server.runCommandSilent(`immersivemessages sendcustom @a ${subNbt} 5.5 ${scene.subtitle}`);
        server.runCommandSilent(`playsound ${scene.sound} master @a ~ ~ ~ 0.85 ${scene.pitch}`);
    });

    let cursorTick = 118;

    scene.lines.forEach((line) => {
        const showTick = cursorTick;
        // Tự tính thời gian hiển thị theo độ dài câu (5.5s – 8.0s), lệch trái và nhỏ gọn không mất chữ
        const lineSec = Math.max(5.5, Math.min(8.0, Math.round((3.6 + line.length * 0.042) * 10) / 10));
        server.scheduleInTicks(showTick, () => {
            const boxNbt = `{italic:1, size:1.0f, anchor:1, align:1, x:16.0f, y:20.0f, wrap:1, typewriter:1, slideup:1, slideoutdown:1, color:"white"}`;
            server.runCommandSilent(`immersivemessages sendcustom @a ${boxNbt} ${lineSec} ${line}`);
            server.runCommandSilent("playsound minecraft:block.amethyst_block.chime master @a ~ ~ ~ 0.22 0.78");
        });
        cursorTick += Math.round(lineSec * 20) + 14;
    });

    // Sau khi hiển thị hết tất cả các dòng trên màn hình mới hiện gợi ý cuối
    const hintDelay = cursorTick + 16;
    if (scene.actionbar) {
        server.scheduleInTicks(hintDelay, () => {
            const barJson = JSON.stringify({ text: scene.actionbar, color: "gold", bold: true });
            server.runCommandSilent(`title @a actionbar ${barJson}`);
            const hintNbt = `{bold:1, size:1.25f, wrap:1, slideup:1, slideoutdown:1, y:34.0f, color:"gold"}`;
            server.runCommandSilent(`immersivemessages sendcustom @a ${hintNbt} 6.5 ${scene.actionbar}`);
        });
    }

    // Chờ thêm ~3.5 giây sau khi dòng gợi ý cuối tắt hẳn mới in bản lưu cốt truyện vào khung chat
    const chatDelay = scene.actionbar ? (hintDelay + 200) : (cursorTick + 75);
    server.scheduleInTicks(chatDelay, () => {
        let storyHeaderJson = JSON.stringify([
            { text: "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" },
            { text: "✦ " + scene.title + " ✦", color: scene.titleColor, bold: true },
            { text: "\n  " + scene.subtitle, color: scene.subtitleColor, italic: true }
        ]);
        server.runCommandSilent(`tellraw @a ${storyHeaderJson}`);
        scene.lines.forEach((line) => {
            let storyChatLine = JSON.stringify([
                { text: "  " + line, color: "gray", italic: true }
            ]);
            server.runCommandSilent(`tellraw @a ${storyChatLine}`);
        });
        if (scene.actionbar) {
            let storyChatHint = JSON.stringify([
                { text: "\n  " + scene.actionbar + "\n", color: "gold", bold: true },
                { text: "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" }
            ]);
            server.runCommandSilent(`tellraw @a ${storyChatHint}`);
        } else {
            let storyFooterJson = JSON.stringify({ text: "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n", color: "dark_gray" });
            server.runCommandSilent(`tellraw @a ${storyFooterJson}`);
        }
    });

    return true;
}

ServerEvents.commandRegistry(event => {
    const { commands: Commands, arguments: Arguments } = event;
    event.register(
        Commands.literal("doomsday_story")
            .requires(src => src.hasPermission(2))
            .then(
                Commands.literal("replay")
                    .then(
                        Commands.argument("scene", Arguments.STRING.create(event))
                            .executes(ctx => {
                                var replayId = Arguments.STRING.getResult(ctx, "scene");
                                var replayOk = playStoryScene(ctx.source.server, replayId, true);
                                return replayOk ? 1 : 0;
                            })
                    )
            )
            .then(
                Commands.argument("scene", Arguments.STRING.create(event))
                    .executes(ctx => {
                        var sceneId = Arguments.STRING.getResult(ctx, "scene");
                        var ok = playStoryScene(ctx.source.server, sceneId, false);
                        return ok ? 1 : 0;
                    })
            )
    );
});
