// priority: 0
// ASHFALL — Biên Niên Sử Lục Giới (7 Khu Vực Thế Giới • 70 phân cảnh dẫn truyện)
// Hiển thị chữ lớn rõ nét không khung nền bằng ImmersiveMessages + in song song xuống thanh chat

const STORY_SCENES = {
    "w0_start": {
        "title": "BIÊN NIÊN SỬ LỤC GIỚI",
        "titleColor": "gold",
        "subtitle": "Bảy Vùng Đất • Một Sứ Mệnh",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.72,
        "lines": [
            "Ấn Tín Bình Minh vỡ tan đã xé toạc ranh giới giữa bảy chiều không gian: Overworld, Mine Cells, Nether, Aether, The End và cõi ác mộng Macabre.",
            "Toàn bộ hành trình giờ đây đã được khắc lại thành bản đồ Lục Giới — đi từ Mặt Đất đổ nát, vượt Ngục Tù, băng qua Biển Lửa, chinh phục Thiên Giới, đập tan The End rồi tiến thẳng vào Trái Tim Macabre.",
            "Hãy cầm La Bàn Cổ lên: cuộc viễn chinh mới của đội quân Tro Tàn chính thức khai hỏa!"
        ],
        "actionbar": "» Khu Vực I (Overworld): Chế Haunted Bell triệu hồi Bellringer «"
    },
    "w1_bellringer": {
        "title": "TIẾNG CHUÔNG TẮT LỊM",
        "titleColor": "green",
        "subtitle": "Khu Vực I • Overworld (1/7)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Nhát chém đầu tiên xé toạc màn sương trắng, đập tan tiếng chuông ma của Bellringer thành tro bụi.",
            "Chiến công mở màn trên mặt đất đã khắc dấu ấn của đội quân Tro Tàn — phía đầm lầy đen, Swampjaw đang trồi lên."
        ],
        "actionbar": "» Tiếp theo: Chế Fossil Bait triệu hồi Swampjaw «"
    },
    "w1_swampjaw": {
        "title": "QUÁI THÚ ĐẦM LẦY GỤC NGÃ",
        "titleColor": "green",
        "subtitle": "Khu Vực I • Overworld (2/7)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Swampjaw chìm nghỉm xuống lớp bùn sâu, giải thoát vùng đầm lầy khỏi nỗi kinh hoàng cổ đại.",
            "La bàn cổ chỉ về Mê Cung Hỗn Mang dưới lòng đất, nơi Chaos Spawner đang bơm quái vật tràn ra mặt đất."
        ],
        "actionbar": "» Tiếp theo: Tìm dungeonnowloading:labyrinth hạ Chaos Spawner «"
    },
    "w1_chaos_spawner": {
        "title": "MÊ CUNG HỖN MANG SỤP ĐỔ",
        "titleColor": "green",
        "subtitle": "Khu Vực I • Overworld (3/7)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Lõi sắt đen của Chaos Spawner nổ tung giữa đại sảnh mê cung, cắt đứt nguồn sinh quái vật dưới lòng đất.",
            "Giữa đống tro còn vương dấu ấn tử linh dẫn thẳng tới hầm mộ Catacombs của vị Vua Xác Sống."
        ],
        "actionbar": "» Tiếp theo: Tìm irons_spellbooks:catacombs hạ Dead King «"
    },
    "w1_dead_king": {
        "title": "VUA XÁC SỐNG NGÃ XUỐNG",
        "titleColor": "aqua",
        "subtitle": "Khu Vực I • Overworld (4/7)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.8,
        "lines": [
            "Ánh lửa tử linh trong hốc mắt Dead King tắt lịm trên ngai vàng xương giữa hầm mộ Catacombs.",
            "Trên mặt đất, hòn đảo nghĩa địa của Corrupted Lich là tụ điểm oán khí nặng nề tiếp theo cần thanh tẩy."
        ],
        "actionbar": "» Tiếp theo: Tìm graveyard:lich_prison hạ Corrupted Lich «"
    },
    "w1_lich": {
        "title": "NGHĨA ĐỊA ĐƯỢC THANH TẨY",
        "titleColor": "green",
        "subtitle": "Khu Vực I • Overworld (5/7)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Corrupted Lich vỡ tan thành tro xanh dưới vầng trăng máu, chấm dứt hàng thế kỷ ác mộng tại đảo nghĩa địa.",
            "Thế nhưng ở vùng đầm lầy tối, tiếng cười ngạo mạn của Vua Lùn Gob đang báo hiệu một cơn biến động lớn sắp ập tới toàn thế giới!"
        ],
        "actionbar": "» Tiếp theo: Tìm terramity:court_of_gnomes khiêu chiến Gob «"
    },
    "w1_gob": {
        "title": "HỒI CHUÔNG VƯƠNG QUỐC LÙN",
        "titleColor": "yellow",
        "subtitle": "Khu Vực I • Overworld (6/7)",
        "subtitleColor": "gray",
        "sound": "minecraft:entity.wither.spawn",
        "pitch": 0.9,
        "lines": [
            "Tượng vàng vỡ tan và Vua Lùn Gob gục xuống trước mũi kiếm — hồi chuông đầu tiên của Terramity vang rền khắp đại lục.",
            "Sức mạnh lôi đình vừa thức tỉnh trong lòng đất: hãy gọi sấm đánh thức Super Sniffer để khép lại Khu Vực I!"
        ],
        "actionbar": "» Tiếp theo: Dùng sét lên Sniffer gọi Super Sniffer «"
    },
    "w1_super_sniffer": {
        "title": "MẶT ĐẤT KHAI THÔNG",
        "titleColor": "green",
        "subtitle": "Hoàn Tất Khu Vực I • Overworld (7/7)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.9,
        "lines": [
            "Cổ thú lôi đình Super Sniffer đổ gục giữa tiếng sấm rền — toàn bộ 7 Đại Trùm mở màn trên Overworld đã khuất phục!",
            "Cánh cổng cổ đại dẫn vào Nhà Tù Không Bầu Trời Mine Cells vừa bừng sáng rực rỡ.",
            "Đọc Chương I Tiểu Thuyết rồi tiến sang Khu Vực II: Mine Cells!"
        ],
        "actionbar": "» Xong Overworld! Khu Vực II: Tìm minecells:overworld_portal hạ The Concierge «"
    },
    "novel_1": {
        "title": "CHƯƠNG I: ĐẠI LỤC ĐỔ NÁT",
        "titleColor": "gold",
        "subtitle": "Biên Niên Sử Overworld",
        "subtitleColor": "gray",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.9,
        "lines": [
            "Từ tiếng chuông ma Bellringer cho đến sấm sét của Super Sniffer, bảy Đại Trùm mặt đất đã lần lượt ngã xuống.",
            "Đội quân Tro Tàn giờ đây đã đủ bản lĩnh rời khỏi mặt đất quen thuộc để bước qua cánh cổng dị giới đầu tiên: Mine Cells."
        ],
        "actionbar": "» Tiến vào Khu Vực II: Mine Cells! «"
    },
    "s1_magispeller": {
        "title": "ẢO THUẬT GIA ĐỘT KÍCH GỤC NGÃ",
        "titleColor": "green",
        "subtitle": "Boss Phụ Overworld • Illage & Spillage",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Từng phân thân ảo ảnh của Magispeller vỡ tan trước lưỡi thép đội quân Tro Tàn, giải cứu ngôi làng khỏi trận Raid khốc liệt."
        ],
        "actionbar": ""
    },
    "s1_spiritcaller": {
        "title": "TIẾNG GỌI OÁN HỒN TẮT LỊM",
        "titleColor": "green",
        "subtitle": "Boss Phụ Overworld • Illage & Spillage",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Những bàn tay linh hồn xanh xao tan biến ngay khi Spiritcaller ngã xuống giữa quảng trường làng."
        ],
        "actionbar": ""
    },
    "s1_freakager": {
        "title": "MÀN KỊCH ĐẪM MÁU HẠ MÀN",
        "titleColor": "green",
        "subtitle": "Boss Phụ Overworld • Illage & Spillage",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Tiếng cười điên dại của Freakager tắt ngấm giữa mùi thuốc súng và những mảnh bí ngô cháy xém."
        ],
        "actionbar": ""
    },
    "s1_ragno": {
        "title": "QUÁI NHỆN ĐỘT KÍCH ĐỨT HƠI",
        "titleColor": "green",
        "subtitle": "Boss Phụ Overworld • Illage & Spillage",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Tám chiếc chân sắc nhọn của Ragno co quắp lại rồi đổ rầm xuống nền đất sau cú kết liễu dứt khoát."
        ],
        "actionbar": ""
    },
    "s1_fortuna": {
        "title": "VÁN BÀI ĐỊNH MỆNH KHÉP LẠI",
        "titleColor": "light_purple",
        "subtitle": "Boss Phụ Overworld • Meet Your Fight",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Những quân bài ma thuật của Dame Fortuna rơi lả tả xuống đất — may mắn đã đứng về phía lưỡi thép."
        ],
        "actionbar": ""
    },
    "s1_rosalyne": {
        "title": "VŨ ĐIỆU ÁNH TRĂNG TAN BIẾN",
        "titleColor": "light_purple",
        "subtitle": "Boss Phụ Overworld • Meet Your Fight",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Rosalyne khép lại vũ điệu cuối cùng dưới ánh trăng, để lại thanh kiếm ánh bạc giữa cánh đồng tro."
        ],
        "actionbar": ""
    },
    "s1_boros": {
        "title": "MƯA TÊN NGỪNG RƠI",
        "titleColor": "aqua",
        "subtitle": "Boss Phụ Overworld • Dungeon Now Loading",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Hộ vệ Sức Mạnh Fairkeeper Boros hạ cung khuỵu gối giữa đại điện Đền Lưỡng Cực — nửa còn lại Ouros đang chờ đón."
        ],
        "actionbar": ""
    },
    "s1_ouros": {
        "title": "ĐỀN LƯỠNG CỰC TĨNH LẶNG",
        "titleColor": "aqua",
        "subtitle": "Boss Phụ Overworld • Dungeon Now Loading",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Khi Fairkeeper Ouros ngã xuống, cả Sức Mạnh lẫn Trí Tuệ của Đền Lưỡng Cực đều đã bị khuất phục."
        ],
        "actionbar": ""
    },
    "s1_paladin": {
        "title": "LỜI NGUYỀN HIỆP SĨ ĐỨT ĐOẠN",
        "titleColor": "aqua",
        "subtitle": "Boss Phụ Overworld • Legendary Monsters",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Lớp sương đen quanh bộ giáp Possessed Paladin rút sạch trong khoảnh khắc cuối cùng — vị hiệp sĩ cổ đại rốt cuộc đã được tự do."
        ],
        "actionbar": ""
    },
    "s1_cloud_golem": {
        "title": "CƠN BÃO TẦNG MÂY TAN RÃ",
        "titleColor": "gold",
        "subtitle": "Boss Phụ Overworld • Legendary Monsters",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Từng khối mây sấm sét của Cumulonimbus nổ tung thành màn sương trắng xóa giữa ngôi đền không trung."
        ],
        "actionbar": ""
    },
    "w2_concierge": {
        "title": "CÂY CẦU ĐEN THẤT THỦ",
        "titleColor": "dark_green",
        "subtitle": "Khu Vực II • Mine Cells (1/2)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Gã cai ngục khổng lồ The Concierge đổ gục xuống mặt cầu đá đen, mở đường dẫn xuống hầm tối Insufferable Crypt."
        ],
        "actionbar": "» Tiếp theo: Xuống Insufferable Crypt hạ Conjunctivius «"
    },
    "w2_conjunctivius": {
        "title": "PHONG ẤN ĐỊA NGỤC VỠ TAN",
        "titleColor": "dark_red",
        "subtitle": "Hoàn Tất Khu Vực II • Mine Cells (2/2)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.82,
        "lines": [
            "Con mắt khổng lồ Conjunctivius vỡ tan trong Insufferable Crypt, rơi lại viên Boss Stem Cell rực lửa.",
            "Cánh cổng xuống Khu Vực III: THE NETHER đã rộng mở — biển lửa Địa Ngục đang chờ đón!"
        ],
        "actionbar": "» Xong Mine Cells! Khu Vực III (The Nether): Triệu hồi The Wither «"
    },
    "novel_2": {
        "title": "CHƯƠNG II: NHÀ TÙ KHÔNG BẦU TRỜI",
        "titleColor": "gold",
        "subtitle": "Biên Niên Sử Mine Cells",
        "subtitleColor": "gray",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.9,
        "lines": [
            "Sau những hành lang ẩm mốc và cầu đá đen của Mine Cells, đôi mắt vực sâu Conjunctivius đã nhắm nghiền mãi mãi.",
            "Cầm chặt hơi nóng của Boss Stem Cell, nhóm chiến binh bước thẳng qua khung Hắc Diện Thạch xuống Địa Ngục."
        ],
        "actionbar": "» Bước xuống Khu Vực III: The Nether! «"
    },
    "w3_wither": {
        "title": "NGÔI SAO ĐỊA NGỤC BỪNG SÁNG",
        "titleColor": "red",
        "subtitle": "Khu Vực III • The Nether (1/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Khô Héo Địa Ngục The Wither nổ tung giữa bầu trời dung nham, để lại Ngôi Sao Nether rực sáng.",
            "Xa phía pháo đài Citadel, ngọn lửa cổ xưa của Echo of Tyros đang bốc cháy dữ dội."
        ],
        "actionbar": "» Tiếp theo: Chế Cinderous Soulcaller gọi Echo of Tyros tại Citadel Nether «"
    },
    "w3_fire_boss": {
        "title": "NGỌN LỬA ĐẦU TIÊN TẮT NGẤM",
        "titleColor": "red",
        "subtitle": "Khu Vực III • The Nether (2/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.8,
        "lines": [
            "Tàn ảnh Hỏa Thần Echo of Tyros tan thành mưa than hồng giữa đại điện thành cổ Citadel.",
            "Giữa vương quốc mục nát dưới biển dung nham, The Decaying King đang vươn thanh cự kiếm chờ nghênh chiến."
        ],
        "actionbar": "» Tiếp theo: Tìm soulsweapons:decaying_kingdom ở Nether hạ Decaying King «"
    },
    "w3_decaying_king": {
        "title": "VƯƠNG QUỐC MỤC NÁT SỤP ĐỔ",
        "titleColor": "red",
        "subtitle": "Khu Vực III • The Nether (3/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Vị vua mục nát của Địa Ngục khuỵu xuống giữa tro tàn, chấm dứt triều đại bóng tối của Decaying Kingdom.",
            "Phía trước là Thánh Đường Chthonic Cathedral ở Nether — nơi hai đại pháp sư Merlin và Circe đang canh giữ bí thuật hợp thể!"
        ],
        "actionbar": "» Tiếp theo: Tìm terramity:chthonic_cathedral ở Nether hạ Merlin & Circe «"
    },
    "w3_merlin": {
        "title": "PHÁP TRẬN MERLIN TAN VỠ",
        "titleColor": "light_purple",
        "subtitle": "Khu Vực III • The Nether (4/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Enchanter Merlin gục xuống giữa ánh sáng pháp trận trong Chthonic Cathedral."
        ],
        "actionbar": "» Hạ nốt Sorceress Circe để đánh thức Archmage Gundalf! «"
    },
    "w3_circe": {
        "title": "BÙA CHÚ CIRCE LỤI TÀN",
        "titleColor": "light_purple",
        "subtitle": "Khu Vực III • The Nether (5/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Sorceress Circe tan biến trong ngọn lửa tím — hai nguồn ma lực hợp nhất triệu hồi Archmage Gundalf!"
        ],
        "actionbar": "» Hợp thể đã xuất hiện: Tiêu diệt Archmage Gundalf! «"
    },
    "w3_gundalf": {
        "title": "ĐỊA NGỤC BỊ CHINH PHỤC",
        "titleColor": "gold",
        "subtitle": "Hoàn Tất Khu Vực III • The Nether (6/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.85,
        "lines": [
            "Archmage Gundalf gục ngã giữa biển lửa Chthonic Cathedral — toàn bộ Địa Ngục Nether đã nằm dưới chân đội quân Tro Tàn!",
            "Từ biển lửa sâu thẳm, hãy dựng khung Đá Phát Sáng đổ nước mở cánh cổng lên Khu Vực IV: THE AETHER — Thiên Giới Đám Mây!"
        ],
        "actionbar": "» Xong The Nether! Khu Vực IV (The Aether): Vào Đền Đồng hạ Slider «"
    },
    "novel_3": {
        "title": "CHƯƠNG III: BIỂN LỬA ĐỊA NGỤC",
        "titleColor": "gold",
        "subtitle": "Biên Niên Sử The Nether",
        "subtitleColor": "gray",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.9,
        "lines": [
            "Khô Héo, Hỏa Thần Tyros, Vua Mục Nát và Tam Đại Pháp Sư Chthonic đều đã bị đánh bại giữa biển dung nham.",
            "Giờ là lúc giũ bỏ tro lửa Địa Ngục để vươn cánh bay lên Thiên Giới The Aether."
        ],
        "actionbar": "» Bước lên Khu Vực IV: The Aether! «"
    },
    "s3_awful_ghast": {
        "title": "TIẾNG THÉT ĐỊA NGỤC IM BẶT",
        "titleColor": "red",
        "subtitle": "Boss Phụ Nether • Stalwart Dungeons",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Awful Ghast nổ tung giữa ngục tối địa ngục, giải tỏa bầu trời dung nham khỏi cơn mưa cầu lửa."
        ],
        "actionbar": ""
    },
    "s3_nether_keeper": {
        "title": "LÂU ĐÀI HỎA NGỤC SỤP ĐỔ",
        "titleColor": "red",
        "subtitle": "Boss Phụ Nether • Stalwart Dungeons",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Nether Keeper buông búa ngã xuống giữa lâu đài Keeping Castle trong The Nether."
        ],
        "actionbar": ""
    },
    "s3_azazel": {
        "title": "CHIẾN XA THẦN THÁNH VỠ NÁT",
        "titleColor": "dark_red",
        "subtitle": "Siêu Boss Phụ Nether • Cult of Azazel",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.72,
        "lines": [
            "Chiến Xa Thần Thánh và chân thân Azazel đều đã gục ngã giữa biển lửa — một trong những Siêu Boss khủng khiếp nhất Lục Giới đã bị khuất phục!"
        ],
        "actionbar": ""
    },
    "w4_slider": {
        "title": "CỔ MÁY ĐỀN ĐỒNG TAN VỠ",
        "titleColor": "aqua",
        "subtitle": "Khu Vực IV • The Aether (1/4)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Khối đá sống Slider vỡ vụn giữa Đền Đồng — cánh cửa đầu tiên của Thiên Giới The Aether đã rộng mở."
        ],
        "actionbar": "» Tiếp theo: Vào Đền Bạc Aether khiêu chiến Valkyrie Queen «"
    },
    "w4_valkyrie": {
        "title": "NỮ HOÀNG ĐỀN BẠC KHUẤT PHỤC",
        "titleColor": "aqua",
        "subtitle": "Khu Vực IV • The Aether (2/4)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Valkyrie Queen thu cánh cúi đầu công nhận sức mạnh của đội quân Tro Tàn giữa đại điện Đền Bạc."
        ],
        "actionbar": "» Tiếp theo: Vào Đền Vàng Aether khiêu chiến Sun Spirit «"
    },
    "w4_sun_spirit": {
        "title": "MẶT TRỜI THIÊN GIỚI DỊU LẠI",
        "titleColor": "yellow",
        "subtitle": "Khu Vực IV • The Aether (3/4)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Thần Mặt Trời Sun Spirit tắt lửa giữa Đền Vàng, trả lại chu kỳ ngày đêm yên bình cho các hòn đảo mây.",
            "Trên Thành Phố Vàng lơ lửng phía chân trời, Rồng Thiên Giới Aether Dragon vừa cất tiếng gầm thách thức!"
        ],
        "actionbar": "» Tiếp theo: Tìm aether_dragon:dragon_aether hạ Aether Dragon «"
    },
    "w4_aether_dragon": {
        "title": "THIÊN GIỚI QUY PHỤC",
        "titleColor": "aqua",
        "subtitle": "Hoàn Tất Khu Vực IV • The Aether (4/4)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.88,
        "lines": [
            "Rồng Thiên Giới Aether Dragon sải cánh lần cuối rồi tan biến thành mưa ánh sáng vàng rực giữa tầng mây.",
            "Cả Thiên Giới đã quy phục — giờ là lúc vượt qua bài Phán Xét ở Tháp Đại Dương để bước vào Khu Vực V: THE END!"
        ],
        "actionbar": "» Xong The Aether! Khu Vực V: Hạ Trial Guardian rồi tiến vào The End «"
    },
    "novel_4": {
        "title": "CHƯƠNG IV: BIÊN NIÊN THIÊN GIỚI",
        "titleColor": "gold",
        "subtitle": "Biên Niên Sử The Aether",
        "subtitleColor": "gray",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.9,
        "lines": [
            "Từ Đền Đồng, Đền Bạc, Đền Vàng cho tới Thành Phố Vàng của Aether Dragon, bầu trời Thiên Giới đã ghi tên sáu chiến binh.",
            "Đích đến tiếp theo là chiều không gian lơ lửng ngoài hư không: The End."
        ],
        "actionbar": "» Tiến tới Khu Vực V: The End! «"
    },
    "s4_aerwhale": {
        "title": "VUA CÁ VOI MÂY NGỦ YÊN",
        "titleColor": "aqua",
        "subtitle": "Boss Phụ Aether • Lost Aether Content",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Aerwhale King hạ cánh xuống biển mây sau trận không chiến dữ dội trên bầu trời Thiên Giới."
        ],
        "actionbar": ""
    },
    "s4_mutated_aechor": {
        "title": "ĐÓA HOA ĐỘC KHỔNG LỒ HÉO TÀN",
        "titleColor": "aqua",
        "subtitle": "Boss Phụ Aether • Ancient Aether",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Mutated Aechor Plant héo rũ giữa rừng cổ đại Aether, giải tán màn sương độc chết người."
        ],
        "actionbar": ""
    },
    "s4_eots": {
        "title": "CON MẮT BÃO TỐ TAN BIẾN",
        "titleColor": "aqua",
        "subtitle": "Boss Phụ Aether • Deep Aether",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Eye of the Storm vỡ tan giữa tầng mây giông của Deep Aether, trả lại bầu trời trong xanh."
        ],
        "actionbar": ""
    },
    "w5_trial_guardian": {
        "title": "BÀI PHÁN XÉT ĐÃ VƯỢT QUA",
        "titleColor": "gold",
        "subtitle": "Khu Vực V • Cửa Ngõ The End (1/2)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.85,
        "lines": [
            "Người Phán Xét Trial Guardian quỳ gối trước mũi kiếm giữa lòng Tháp Đại Dương — đội quân Tro Tàn đã đủ tư cách đối mặt Rồng Hư Không!",
            "Hãy tìm Stronghold, lắp 12 Eye of Ender và tiến vào THE END!"
        ],
        "actionbar": "» Tiếp theo: Vào The End hạ ★ Ender Dragon ★ «"
    },
    "w5_ender_dragon": {
        "title": "RỒNG HƯ KHÔNG GỤC NGÃ — TAM ĐẠI CHIẾN TUYẾN MỞ!",
        "titleColor": "light_purple",
        "subtitle": "Hoàn Tất Khu Vực V • The End (2/2)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.8,
        "lines": [
            "Tiếng gầm xé trời của Ender Dragon tan biến trong luồng ánh sáng tím chói lòa giữa trung tâm The End!",
            "Phong ấn tối thượng trên Đại Lục vừa vỡ toang: Tam Đại Chiến Tuyến Hậu Chiến (Dungeons & Combat, Marium's Soulslike, Ultra Sniffer) đồng loạt thức tỉnh!",
            "Phá đủ 3 Ổ Khóa tại Khu Vực VI để mở cánh cổng cuối cùng bước vào cõi Macabre!"
        ],
        "actionbar": "» ĐÃ MỞ KHU VỰC VI: Phá 3 Ổ Khóa (Kamath, Chaos Monarch, Ultra Sniffer)! «"
    },
    "novel_5": {
        "title": "CHƯƠNG V: SỤP ĐỔ VÙNG TẬN CÙNG",
        "titleColor": "gold",
        "subtitle": "Biên Niên Sử The End",
        "subtitleColor": "gray",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.9,
        "lines": [
            "Ender Dragon đã ngã xuống, nhưng đây chưa phải hồi kết — sự sụp đổ của The End đã đánh thức những Chiến Thần và Cô Vương cổ đại nhất.",
            "Ba ổ khóa khổng lồ đang chờ đội quân Tro Tàn bẻ gãy trước cánh cổng Macabre."
        ],
        "actionbar": "» Tiến tới Khu Vực VI: Đại Lục Thức Tỉnh! «"
    },
    "s5_brood_eetle": {
        "title": "TỔ ONG HƯ KHÔNG SỤP ĐỔ",
        "titleColor": "light_purple",
        "subtitle": "Boss Phụ The End • The Endergetic Expansion",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Nữ hoàng Brood Eetle đổ gục giữa tổ đá tím ngoài rìa The End, dập tắt bầy bọ hư không."
        ],
        "actionbar": ""
    },
    "s5_shelterer": {
        "title": "PHÁO ĐÀI SỐNG VỠ TAN",
        "titleColor": "light_purple",
        "subtitle": "Boss Phụ The End • Stalwart Dungeons",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Lớp vỏ giáp kiên cố của Shelterer vỡ nát giữa ngục tối End Dungeon."
        ],
        "actionbar": ""
    },
    "s5_obliterator": {
        "title": "CỖ MÁY HỦY DIỆT NGỪNG HOẠT ĐỘNG",
        "titleColor": "gold",
        "subtitle": "Siêu Boss Phụ The End • Legendary Monsters",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.78,
        "lines": [
            "The Obliterator nổ tung giữa Trạm Không Gian lơ lửng ngoài hư không The End — mối họa diệt chủng ngoài không gian đã bị xóa sổ!"
        ],
        "actionbar": ""
    },
    "w6_sunleia": {
        "title": "ÁNH DƯƠNG THÁNH NỮ DỊU XUỐNG",
        "titleColor": "gold",
        "subtitle": "Khu Vực VI-A • Dungeons & Combat (1/2)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Thánh Nữ Ánh Dương Sunleia hạ kiếm giữa Đền Sa Mạc — con đường tới Chiến Thần Kamath đã mở."
        ],
        "actionbar": "» 6A tiếp theo: Tìm dungeons_and_combat:the_ruins_of_kamath hạ Kamath «"
    },
    "w6_kamath": {
        "title": "Ổ KHÓA 6A ĐÃ BỊ PHÁ!",
        "titleColor": "gold",
        "subtitle": "Hoàn Tất Nhánh 6A • Dungeons & Combat (2/2)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.85,
        "lines": [
            "Chiến Thần Tàn Tích Kamath gục ngã giữa chiến trường cổ — Ổ Khóa Thứ Nhất dẫn vào cõi Macabre đã vỡ tan!"
        ],
        "actionbar": "» ✓ Đã phá Ổ Khóa 6A (Kamath)! Hoàn tất nốt 6B & 6C để mở Macabre «"
    },
    "w6_old_champ": {
        "title": "DI HÀI VÔ ĐỊCH YÊN NGHỈ",
        "titleColor": "gold",
        "subtitle": "Khu Vực VI-B • Soulslike (1/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Di Hài Nhà Vô Địch Cũ khuỵu gối trong Champion's Graves, để lại linh hồn chiến binh cho chặng đường kế tiếp."
        ],
        "actionbar": "» 6B tiếp theo: Dùng Lost Soul lên Old Moon Altar gọi Returning Knight «"
    },
    "w6_returning": {
        "title": "HIỆP SĨ TRỞ VỀ GỤC NGÃ",
        "titleColor": "gold",
        "subtitle": "Khu Vực VI-B • Soulslike (2/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Returning Knight tan biến trong ánh trăng bạc — bàn tế cổ đã sẵn sàng đón nhận Biểu Tượng Sa Ngã."
        ],
        "actionbar": "» 6B tiếp theo: Dùng Essence of Eventide lên Old Moon Altar gọi Fallen Icon «"
    },
    "w6_moonknight": {
        "title": "SỨ GIẢ ÁNH TRĂNG TAN VỠ",
        "titleColor": "gold",
        "subtitle": "Khu Vực VI-B • Soulslike (3/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Biểu Tượng Sa Ngã và Sứ Giả Ánh Trăng gục ngã sau hai pha rực sáng — giờ hãy ném Chaos Orb gọi Song Thần Ngày Đêm!"
        ],
        "actionbar": "» 6B tiếp theo: Ném Chaos Orb triệu hồi Day Stalker & Night Prowler «"
    },
    "w6_day_stalker": {
        "title": "KẺ SĂN NGÀY LỤI TÀN",
        "titleColor": "yellow",
        "subtitle": "Khu Vực VI-B • Soulslike (4/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Ánh sáng chói lòa của Day Stalker tắt ngấm — chỉ còn Night Prowler và Quân Vương Hỗn Mang."
        ],
        "actionbar": ""
    },
    "w6_night_prowler": {
        "title": "KẺ RÌNH ĐÊM GỤC NGÃ",
        "titleColor": "light_purple",
        "subtitle": "Khu Vực VI-B • Soulslike (5/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Bóng đêm của Night Prowler tan rã — con đường tới Quân Vương Hỗn Mang Chaos Monarch đã mở!"
        ],
        "actionbar": ""
    },
    "w6_chaos_monarch": {
        "title": "Ổ KHÓA 6B ĐÃ BỊ PHÁ!",
        "titleColor": "gold",
        "subtitle": "Hoàn Tất Nhánh 6B • Soulslike (6/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.82,
        "lines": [
            "Quân Vương Hỗn Mang Chaos Monarch đổ sụp giữa cơn bão năng lượng — Ổ Khóa Thứ Hai dẫn vào cõi Macabre đã tan vỡ!"
        ],
        "actionbar": "» ✓ Đã phá Ổ Khóa 6B (Chaos Monarch)! Hoàn tất nốt 6A & 6C để mở Macabre «"
    },
    "w6_ultra_sniffer": {
        "title": "Ổ KHÓA 6C ĐÃ BỊ PHÁ!",
        "titleColor": "gold",
        "subtitle": "Hoàn Tất Nhánh 6C • Terramity Đỉnh Cao",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.85,
        "lines": [
            "Siêu Cổ Thú Ultra Sniffer gục ngã giữa cơn bão sấm sét — Ổ Khóa Thứ Ba đã vỡ toang!",
            "Khi cả 3 Ổ Khóa (Kamath, Chaos Monarch, Ultra Sniffer) đều vỡ, cánh cổng máu dẫn vào Khu Vực VII: MACABRE đã mở!"
        ],
        "actionbar": "» ✓ Đã phá Ổ Khóa 6C (Ultra Sniffer)! Khi đủ 3 ổ khóa, tiến vào Macabre! «"
    },
    "novel_6": {
        "title": "CHƯƠNG VI: TAM ĐẠI CHIẾN TUYẾN",
        "titleColor": "gold",
        "subtitle": "Biên Niên Sử Đại Lục Thức Tỉnh",
        "subtitleColor": "gray",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.9,
        "lines": [
            "Chiến Thần Kamath, Quân Vương Hỗn Mang Chaos Monarch và Siêu Cổ Thú Ultra Sniffer — cả ba ổ khóa khổng lồ đã bị bẻ gãy.",
            "Chỉ còn một cánh cổng cuối cùng phía trước: Khu Vực VII — Cõi Thịt Ác Mộng Macabre."
        ],
        "actionbar": "» Bước vào Khu Vực VII: Macabre — Trận Chiến Cuối Cùng! «"
    },
    "s6_virtue": {
        "title": "HÀO QUANG THIÊN SỨ LỤI TÀN",
        "titleColor": "yellow",
        "subtitle": "Boss Phụ Hậu Chiến • Terramity",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Vầng hào quang chói lòa của Virtue rạn nứt thành từng mảnh ánh sáng rơi xuống mặt đất."
        ],
        "actionbar": ""
    },
    "s6_night_shade": {
        "title": "BÓNG MA CUỒNG LOẠN TAN BIẾN",
        "titleColor": "yellow",
        "subtitle": "Boss Phụ Hậu Chiến • Marium's Soulslike",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Làn sương đen bùng cháy điên cuồng quanh Frenzied Shade bị lưỡi thép chém tan thành tro lạnh."
        ],
        "actionbar": ""
    },
    "s6_dark_doppelganger": {
        "title": "PHẢN CHIẾU HẮC ÁM VỠ TAN",
        "titleColor": "red",
        "subtitle": "Siêu Boss Phụ Hậu Chiến • Dark Doppelganger",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.75,
        "lines": [
            "Qua ba giai đoạn sinh tử rực lửa phép thuật, bản thể hắc ám Dark Doppelganger cuối cùng cũng vỡ tan như tấm gương đen!",
            "Vượt qua chính bóng tối phản chiếu của bản thân — đội quân Tro Tàn đã thực sự chạm tới đỉnh cao sức mạnh!"
        ],
        "actionbar": ""
    },
    "w7_morphegor": {
        "title": "ẢO ẢNH PHÂN THÂN TAN VỠ",
        "titleColor": "dark_red",
        "subtitle": "Khu Vực VII • Macabre (1/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Morphegor vỡ tan giữa cánh đồng Crawling Field — Sứ Giả Đầu Tiên của Macabre đã gục ngã."
        ],
        "actionbar": "» Macabre (2/6): Tìm macabre:deathless_valley hạ Valamon «"
    },
    "w7_valamon": {
        "title": "ĐỒ TỂ XÁC THỊT NGÃ XUỐNG",
        "titleColor": "dark_red",
        "subtitle": "Khu Vực VII • Macabre (2/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Lưỡi dao khổng lồ của Valamon cắm phập xuống thung lũng Deathless Valley — Sứ Giả Thứ Hai đã bị hạ."
        ],
        "actionbar": "» Macabre (3/6): Tìm macabre:mortem_swamp hạ Gomoria «"
    },
    "w7_gomoria": {
        "title": "TU SĨ HUYẾT NHỤC SỤP ĐỔ",
        "titleColor": "dark_red",
        "subtitle": "Khu Vực VII • Macabre (3/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Gomoria gục xuống giữa đầm lầy Mortem Swamp — trái tim thứ ba đã nằm trong tay đội quân Tro Tàn."
        ],
        "actionbar": "» Macabre (4/6): Tìm macabre:teething_forest hạ Baal «"
    },
    "w7_baal": {
        "title": "TAI HỌA BẤT ĐỘNG TAN RÃ",
        "titleColor": "dark_red",
        "subtitle": "Khu Vực VII • Macabre (4/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:entity.wither.spawn",
        "pitch": 0.78,
        "lines": [
            "Baal nổ tung giữa rừng Teething Forest — Giai Đoạn Cuối của thế giới chính thức khai mở!",
            "Chỉ còn Gargamaw đứng trước cánh cửa Trùm Cuối Dead God!"
        ],
        "actionbar": "» Macabre (5/6): Tìm macabre:mountain_maw hạ Gargamaw «"
    },
    "w7_gargamaw": {
        "title": "CƠN ĐÓI VÔ TẬN ĐÃ DỪNG",
        "titleColor": "dark_red",
        "subtitle": "Khu Vực VII • Macabre (5/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.72,
        "lines": [
            "Gargamaw gục xuống trên đỉnh Mountain Maw — đủ 5 Trái Tim Sứ Giả để ghép Perturbation!",
            "Trận chiến định mệnh cuối cùng với DEAD GOD đã sẵn sàng!"
        ],
        "actionbar": "» TRẬN CHIẾN CUỐI: Ghép Perturbation triệu hồi ☠ DEAD GOD ☠ «"
    },
    "w7_dead_god": {
        "title": "BÌNH MINH LỤC GIỚI TRỞ LẠI!",
        "titleColor": "gold",
        "subtitle": "★ PHÁ ĐẢO BIÊN NIÊN SỬ TRO TÀN ★",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.85,
        "lines": [
            "DEAD GOD — nguồn cội của mọi ác mộng suốt bảy vùng đất — vỡ tan thành tro sáng giữa bầu trời Macabre!",
            "Bầu trời tro tàn dần hé mở sắc xanh sau đêm trường tận thế. Từ Overworld tới Macabre, cả Lục Giới đã ghi khắc tên những vị anh hùng không khuất phục.",
            "Hãy mở Chương VII — Lời Kết để khép lại Biên Niên Sử Lục Giới!"
        ],
        "actionbar": "★ CHÚC MỪNG PHÁ ĐẢO! Đọc Chương VII — Lời Kết! ★"
    },
    "novel_7": {
        "title": "CHƯƠNG VII: BÌNH MINH SAU ĐÊM TẬN THẾ",
        "titleColor": "gold",
        "subtitle": "Lời Kết Biên Niên Sử Lục Giới",
        "subtitleColor": "gray",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.9,
        "lines": [
            "Các vị thần đã bỏ mặc thế giới từ rất lâu rồi. Chẳng có phép màu nào rơi xuống từ bầu trời cả.",
            "Nhưng chúng ta có đồng đội, có ý chí, và đã tự tay viết lại bình minh cho cả Lục Giới."
        ],
        "actionbar": "★ HOÀN TẤT TOÀN BỘ BIÊN NIÊN SỬ LỤC GIỚI! ★"
    },
    "s7_kusozu": {
        "title": "MIẾU CỔ KUSOZU TĨNH LẶNG",
        "titleColor": "dark_red",
        "subtitle": "Boss Phụ Macabre • Miếu Kusozu",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Bàn tế Kusozu nứt toác khi dị thể bên trong tan rã thành làn tro sẫm màu."
        ],
        "actionbar": ""
    },
    "s7_hollow_man": {
        "title": "KẺ RỖNG HỒN SỤP ĐỔ",
        "titleColor": "dark_red",
        "subtitle": "Boss Phụ Macabre • Dị Thể Đêm Trường",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Thân hình cao gầy méo mó của The Hollow Man gãy gập rồi tan biến vào khoảng không."
        ],
        "actionbar": ""
    },
    "s7_tantrum": {
        "title": "CƠN THỊNH NỘ TẮT LỊM",
        "titleColor": "dark_red",
        "subtitle": "Boss Phụ Macabre • Dị Thể Cuồng Loạn",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Tiếng gào cuồng nộ của The Strangled Man im bặt sau cú kết liễu dứt khoát giữa đấu trường."
        ],
        "actionbar": ""
    },
    "s7_meshuggeneh": {
        "title": "KHÁI NIỆM HỦY DIỆT BỊ XÓA SỔ",
        "titleColor": "dark_red",
        "subtitle": "Siêu Boss Phụ Macabre • The Pit",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.72,
        "lines": [
            "Meshuggeneh — hóa thân của sự hủy diệt thuần túy — vỡ tung thành ánh sáng tím dưới đáy The Pit!"
        ],
        "actionbar": ""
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
        server.runCommandSilent(`immersivemessages sendcustom @a ${titleNbt} 4.2 ${scene.title}`);
        server.runCommandSilent(`immersivemessages sendcustom @a ${subNbt} 4.2 ${scene.subtitle}`);
        server.runCommandSilent(`playsound ${scene.sound} master @a ~ ~ ~ 0.85 ${scene.pitch}`);
    });

    // Chờ tiêu đề + phụ đề giữa màn hình (4.2s + hiệu ứng tắt) biến mất hẳn rồi mới hiện thoại bên trái
    let cursorTick = 155;

    scene.lines.forEach((line) => {
        const showTick = cursorTick;
        // Tự tính thời gian hiển thị theo độ dài câu (5.5s – 8.0s), gửi sang client vẽ bằng Painter lệch trái
        const lineSec = Math.max(5.5, Math.min(8.0, Math.round((3.6 + line.length * 0.042) * 10) / 10));
        const lineTicks = Math.round(lineSec * 20);
        server.scheduleInTicks(showTick, () => {
            server.players.forEach(p => {
                try {
                    p.sendData("doomsday_story_line", {
                        text: String(line),
                        ticks: lineTicks
                    });
                } catch (sendErr) {}
            });
            server.runCommandSilent("playsound minecraft:block.amethyst_block.chime master @a ~ ~ ~ 0.22 0.78");
        });
        cursorTick += lineTicks + 14;
    });

    // Sau khi hiển thị hết tất cả các dòng trên màn hình mới hiện gợi ý cuối
    const hintDelay = cursorTick + 16;
    if (scene.actionbar) {
        server.scheduleInTicks(hintDelay, () => {
            const barJson = JSON.stringify({ text: scene.actionbar, color: "gold", bold: true });
            server.runCommandSilent(`title @a actionbar ${barJson}`);
        });
    }

    // Chờ thêm ~2.5 giây sau khi dòng gợi ý cuối tắt hẳn mới in bản lưu cốt truyện vào khung chat
    const chatDelay = scene.actionbar ? (hintDelay + 120) : (cursorTick + 75);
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
