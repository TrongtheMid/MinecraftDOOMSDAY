// priority: 0
// Biên Niên Sử Lục Giới: Kẻ Lữ Hành Cuối Cùng — Biên Niên Sử Lục Giới (7 Khu Vực Thế Giới • 70 phân cảnh dẫn truyện)
// Hiển thị chữ lớn rõ nét không khung nền bằng ImmersiveMessages + in song song xuống thanh chat

const STORY_SCENES = {
    "w0_start": {
        "title": "BIÊN NIÊN SỬ LỤC GIỚI",
        "titleColor": "gold",
        "subtitle": "Ấn Tín Bình Minh Vỡ Tan • Hành Trình Đơn Độc",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.68,
        "lines": [
            "Ngày Ấn Tín Bình Minh nứt vỡ, mưa tro xám phủ kín bảy cõi — từ mặt đất đổ nát tới tận đáy vực Macabre.",
            "Các vị thần ngoảnh mặt bỏ đi. Những kẻ sống sót chỉ còn biết nép sau mái đá đổ ở sảnh cũ, truyền nhau vài mảnh tin đồn vụn vặt.",
            "Chỉ có một dấu chân đơn độc rời khỏi đống lửa tàn, mang theo chiếc La Bàn Cổ và trang giấy trắng đầu tiên."
        ],
        "actionbar": "» Khu Vực I (Overworld): Chế Haunted Bell triệu hồi Bellringer «"
    },
    "w1_bellringer": {
        "title": "HỒI CHUÔNG VỠ NÁT",
        "titleColor": "green",
        "subtitle": "Khu Vực I • Overworld (1/7)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Một nhát thép chém đôi màn sương trắng, khiến hồi chuông chiêu hồn của Bellringer tắt lịm giữa bãi tro lạnh lẽo.",
            "Chẳng có tiếng reo hò nào sau lưng. Chỉ còn mũi kim la bàn cổ run khẽ, chỉ về vùng đầm lầy đen của Swampjaw."
        ],
        "actionbar": "» Tiếp theo: Chế Fossil Bait triệu hồi Swampjaw «"
    },
    "w1_swampjaw": {
        "title": "QUÁI THÚ ĐẦM LẦY GỤC NGÃ",
        "titleColor": "green",
        "subtitle": "Khu Vực I • Overworld (2/7)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.86,
        "lines": [
            "Hàm răng sắt khổng lồ của Swampjaw chìm nghỉm xuống bùn sâu, trả lại vẻ im lìm vốn có cho mặt đầm đen ngòm.",
            "Một gã lái buôn đi lạc từng thì thầm về Mê Cung Hỗn Mang dưới lòng đất — nơi quái vật vẫn trào lên không dứt."
        ],
        "actionbar": "» Tiếp theo: Tìm dungeonnowloading:labyrinth hạ Chaos Spawner «"
    },
    "w1_chaos_spawner": {
        "title": "TRÁI TIM MÊ CUNG SỤP ĐỔ",
        "titleColor": "green",
        "subtitle": "Khu Vực I • Overworld (3/7)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.85,
        "lines": [
            "Lồng sắt đen của Chaos Spawner nổ tung giữa đại sảnh mê cung trống vắng, cắt đứt mạch máu quái dị dưới lòng đất.",
            "Từ đám tro bay lên một mảnh phù văn tử linh lạnh buốt, chỉ thẳng về hầm mộ Catacombs của vị Vua Xác Sống."
        ],
        "actionbar": "» Tiếp theo: Tìm irons_spellbooks:catacombs hạ Dead King «"
    },
    "w1_dead_king": {
        "title": "NGAI VÀNG XƯƠNG TẮT LỬA",
        "titleColor": "aqua",
        "subtitle": "Khu Vực I • Overworld (4/7)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.78,
        "lines": [
            "Ánh lửa tử linh trong hốc mắt Dead King tắt lịm trên ngai vàng xương; chiếc vương miện cổ rơi lăn xuống nền đá rêu phong.",
            "Ngoài rìa đại lục, một lão gác đèn qua đường chỉ tay về phía đảo nghĩa địa — nơi Corrupted Lich vẫn đang gọi oán hồn dưới trăng."
        ],
        "actionbar": "» Tiếp theo: Tìm graveyard:lich_prison hạ Corrupted Lich «"
    },
    "w1_lich": {
        "title": "NGHĨA ĐỊA RỬA SẠCH OÁN KHÍ",
        "titleColor": "green",
        "subtitle": "Khu Vực I • Overworld (5/7)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.85,
        "lines": [
            "Thân xác mục rữa của Corrupted Lich vỡ tan thành tro xanh ngay khoảnh khắc trăng máu rách làm đôi giữa biển đêm.",
            "Tưởng như con đường sắp yên ả, tiếng cười ngạo mạn của Vua Lùn Gob lại vọng ra từ khu đầm lầy tối đầy bí thuật."
        ],
        "actionbar": "» Tiếp theo: Tìm terramity:court_of_gnomes khiêu chiến Gob «"
    },
    "w1_gob": {
        "title": "VƯƠNG QUỐC LÙN TAN VỠ",
        "titleColor": "yellow",
        "subtitle": "Khu Vực I • Overworld (6/7)",
        "subtitleColor": "gray",
        "sound": "minecraft:entity.wither.spawn",
        "pitch": 0.88,
        "lines": [
            "Tượng vàng nứt toác, quyền trượng Gob rơi lăn lóc trên đá lạnh — hồi chuông đầu tiên của Terramity ngân vang khắp mặt đất.",
            "Từng luồng điện xé ngang mây xám: cổ thú lôi đình Super Sniffer đang thức giấc trước cánh cổng rời khỏi Overworld."
        ],
        "actionbar": "» Tiếp theo: Dùng sét lên Sniffer gọi Super Sniffer «"
    },
    "w1_super_sniffer": {
        "title": "MẶT ĐẤT ĐƯỢC KHAI THÔNG",
        "titleColor": "green",
        "subtitle": "Hoàn Tất Khu Vực I • Overworld (7/7)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.86,
        "lines": [
            "Giữa cơn mưa sét chói lòa, Super Sniffer gục xuống mặt đất cháy sém — bảy cơn ác mộng mặt đất đã lần lượt khuất phục.",
            "Không tiếng trống khải hoàn, chỉ có một cánh cổng đá cổ dẫn vào Ngục Tù Mine Cells bừng sáng giữa màn sương đặc.",
            "Trang đầu cuốn nhật ký khép lại. Hãy mở Chương I tiểu thuyết rồi bước tiếp một mình qua ranh giới dị giới!"
        ],
        "actionbar": "» Xong Overworld! Khu Vực II: Tìm minecells:overworld_portal hạ The Concierge «"
    },
    "novel_1": {
        "title": "CHƯƠNG I: ĐẠI LỤC ĐỔ NÁT",
        "titleColor": "gold",
        "subtitle": "Nhật Ký Khu Vực I • Overworld",
        "subtitleColor": "gray",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.88,
        "lines": [
            "Bảy đại trùm mặt đất đã tan thành tro lạnh, từ tiếng chuông Bellringer tới sấm sét cuối cùng của Super Sniffer.",
            "Những lữ khách qua đường đã quay về trú dưới mái sảnh cũ — chỉ còn một bóng lưng bước thẳng vào cánh cổng Mine Cells."
        ],
        "actionbar": "» Bước qua cánh cổng sang Khu Vực II: Mine Cells! «"
    },
    "s1_magispeller": {
        "title": "ẢO ẢNH TAN BIẾN GIỮA LỬA KHÓI",
        "titleColor": "green",
        "subtitle": "Boss Phụ Overworld • Illage & Spillage",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Bức màn ảo thuật của Magispeller rách nát — dân làng vội đóng cửa cảm tạ rồi lặng lẽ nhìn kẻ lữ hành lại biến vào màn sương."
        ],
        "actionbar": ""
    },
    "s1_spiritcaller": {
        "title": "OÁN LINH TRỞ VỀ CÁT BỤI",
        "titleColor": "green",
        "subtitle": "Boss Phụ Overworld • Illage & Spillage",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Tiếng niệm chú gọi hồn tắt lịm giữa quảng trường; Spiritcaller ngã xuống, trả lại sự tĩnh lặng cho những nấm mồ bên rìa làng."
        ],
        "actionbar": ""
    },
    "s1_freakager": {
        "title": "MÀN KỊCH ĐIÊN LOẠN HẠ MÀN",
        "titleColor": "green",
        "subtitle": "Boss Phụ Overworld • Illage & Spillage",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Những mảnh bí ngô cháy khét vương đầy mặt đất khi tiếng cười bệnh hoạn của Freakager vỡ vụn sau cú chém cuối."
        ],
        "actionbar": ""
    },
    "s1_ragno": {
        "title": "MÓNG VUỐT NHỆN ĐÊM GÃY GỤC",
        "titleColor": "green",
        "subtitle": "Boss Phụ Overworld • Illage & Spillage",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Tám chiếc chân thép sắc nhọn của Ragno khựng lại giữa không trung rồi sập xuống nền đất lạnh buốt."
        ],
        "actionbar": ""
    },
    "s1_fortuna": {
        "title": "VÁN CƯỢC ĐỊNH MỆNH ĐÃ NGÃ NGŨ",
        "titleColor": "light_purple",
        "subtitle": "Boss Phụ Overworld • Meet Your Fight",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Quân bài cuối cùng của Dame Fortuna xoay tròn trong gió rồi rơi úp xuống tro — vận mệnh không dành cho kẻ giễu cợt cái chết."
        ],
        "actionbar": ""
    },
    "s1_rosalyne": {
        "title": "VŨ ĐIỆU TRĂNG TÀN",
        "titleColor": "light_purple",
        "subtitle": "Boss Phụ Overworld • Meet Your Fight",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Rosalyne khép lại nhịp múa cuối dưới ánh trăng bạc, buông lưỡi kiếm xuống cánh đồng tro như một lời từ biệt lặng lẽ."
        ],
        "actionbar": ""
    },
    "s1_boros": {
        "title": "HỘ VỆ SỨC MẠNH KHUỴU GỐI",
        "titleColor": "aqua",
        "subtitle": "Boss Phụ Overworld • Dungeon Now Loading",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Mưa tên lặng hẳn giữa Đền Lưỡng Cực khi Fairkeeper Boros hạ cung — nửa trí tuệ còn lại, Ouros, vẫn đang dõi theo từ bóng tối."
        ],
        "actionbar": ""
    },
    "s1_ouros": {
        "title": "ĐỀN LƯỠNG CỰC NGỦ YÊN",
        "titleColor": "aqua",
        "subtitle": "Boss Phụ Overworld • Dungeon Now Loading",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Fairkeeper Ouros tan biến thành ánh sáng lạnh; cả Sức Mạnh lẫn Trí Tuệ của cổ điện nghìn năm đều đã cúi đầu."
        ],
        "actionbar": ""
    },
    "s1_paladin": {
        "title": "XIỀNG XÍCH HIỆP SĨ ĐỨT ĐOẠN",
        "titleColor": "aqua",
        "subtitle": "Boss Phụ Overworld • Legendary Monsters",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Khói đen rút sạch khỏi bộ giáp rỉ máu của Possessed Paladin — sau bao thế kỷ bị giam cầm, vị hiệp sĩ cổ cuối cùng cũng được yên nghỉ."
        ],
        "actionbar": ""
    },
    "s1_cloud_golem": {
        "title": "CƠN BÃO TRÊN TẦNG MÂY TAN RÃ",
        "titleColor": "gold",
        "subtitle": "Boss Phụ Overworld • Legendary Monsters",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.9,
        "lines": [
            "Lõi sét giữa ngực Cumulonimbus rạn vỡ, hóa cơn giông khổng lồ thành làn sương trắng trôi lững lờ qua điện thờ không trung."
        ],
        "actionbar": ""
    },
    "w2_concierge": {
        "title": "CÂY CẦU ĐEN THẤT THỦ",
        "titleColor": "dark_green",
        "subtitle": "Khu Vực II • Mine Cells (1/2)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.85,
        "lines": [
            "Gã cai ngục khổng lồ The Concierge đổ ầm trên cây cầu đá đen không bầu trời, để lại tiếng xích sắt ngân dài vào vực sâu.",
            "Cầu thang ẩm mốc dẫn xuống Insufferable Crypt vừa hé mở — phía dưới là ánh mắt lạnh ngắt đang chờ kẻ xâm nhập duy nhất."
        ],
        "actionbar": "» Tiếp theo: Xuống Insufferable Crypt hạ Conjunctivius «"
    },
    "w2_conjunctivius": {
        "title": "CON MẮT VỰC SÂU VỠ TAN",
        "titleColor": "dark_red",
        "subtitle": "Hoàn Tất Khu Vực II • Mine Cells (2/2)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.78,
        "lines": [
            "Conjunctivius rít lên tiếng gầm xé vách đá rồi nổ tung giữa hầm tối, rơi lại viên Boss Stem Cell còn ấm nóng nhịp đập.",
            "Hơi nóng đỏ thẫm tan chảy lớp sương lạnh trong lòng bàn tay — cánh cửa xuống biển lửa The Nether đã mở rộng."
        ],
        "actionbar": "» Xong Mine Cells! Khu Vực III (The Nether): Triệu hồi The Wither «"
    },
    "novel_2": {
        "title": "CHƯƠNG II: NHÀ TÙ KHÔNG BẦU TRỜI",
        "titleColor": "gold",
        "subtitle": "Nhật Ký Khu Vực II • Mine Cells",
        "subtitleColor": "gray",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.88,
        "lines": [
            "Chẳng có bóng người nào giữa những hành lang ẩm mốc của Mine Cells — chỉ có tiếng xích sắt và nhịp tim dội lại từ vách đá.",
            "Nắm chặt viên Boss Stem Cell nóng rực, kẻ lữ hành đơn độc bước thẳng qua khung Hắc Diện Thạch xuống biển lửa."
        ],
        "actionbar": "» Bước xuống Khu Vực III: The Nether! «"
    },
    "w3_wither": {
        "title": "NGÔI SAO GIỮA BIỂN LỬA",
        "titleColor": "red",
        "subtitle": "Khu Vực III • The Nether (1/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.85,
        "lines": [
            "Hắc tinh của sự khô héo tan xác giữa bầu trời dung nham đỏ rực, trao lại Ngôi Sao Nether lạnh lẽo như dấu tích đầu tiên dưới Địa Ngục.",
            "Xa phía pháo đài Citadel cháy sém, tiếng gầm của tàn ảnh Hỏa Thần Echo of Tyros đang vọng qua từng cơn gió tro."
        ],
        "actionbar": "» Tiếp theo: Chế Cinderous Soulcaller gọi Echo of Tyros tại Citadel Nether «"
    },
    "w3_fire_boss": {
        "title": "NGỌN LỬA ĐẦU TIÊN TẮT NGẤM",
        "titleColor": "red",
        "subtitle": "Khu Vực III • The Nether (2/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.78,
        "lines": [
            "Echo of Tyros tan thành cơn mưa than hồng giữa đại điện Citadel trống trải, để lại mùi lưu huỳnh khét lẹt.",
            "Dưới chân vách đá đen, vương quốc mục nát Decaying Kingdom đã mở cổng — vị vua xác khô vẫn lặng lẽ chờ một nhát kiếm danh dự."
        ],
        "actionbar": "» Tiếp theo: Tìm soulsweapons:decaying_kingdom ở Nether hạ Decaying King «"
    },
    "w3_decaying_king": {
        "title": "VƯƠNG QUỐC MỤC NÁT SỤP ĐỔ",
        "titleColor": "red",
        "subtitle": "Khu Vực III • The Nether (3/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.84,
        "lines": [
            "Thanh đại kiếm của The Decaying King cắm sâu xuống nền tro, khép lại triều đại mục ruỗng nghìn năm giữa Địa Ngục câm lặng.",
            "Nhưng sâu hơn trong Thánh Đường Chthonic Cathedral, hai đại pháp sư Merlin và Circe đang dệt sẵn pháp trận hợp thể tử thần."
        ],
        "actionbar": "» Tiếp theo: Tìm terramity:chthonic_cathedral ở Nether hạ Merlin & Circe «"
    },
    "w3_merlin": {
        "title": "PHÁP TRẬN MERLIN VỠ VỤN",
        "titleColor": "light_purple",
        "subtitle": "Khu Vực III • The Nether (4/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Vòng cổ ngữ quanh Enchanter Merlin nứt toác dưới thép lạnh — một nửa ma lực của Thánh Đường vừa sụp đổ."
        ],
        "actionbar": "» Hạ nốt Sorceress Circe để đánh thức Archmage Gundalf! «"
    },
    "w3_circe": {
        "title": "LỬA TÍM CIRCE TẮT LỊM",
        "titleColor": "light_purple",
        "subtitle": "Khu Vực III • The Nether (5/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Sorceress Circe ngã xuống trong tiếng thở dài rùng rợn — hai luồng cổ pháp lập tức xoắn lại, đánh thức Archmage Gundalf!"
        ],
        "actionbar": "» Hợp thể đã xuất hiện: Tiêu diệt Archmage Gundalf! «"
    },
    "w3_gundalf": {
        "title": "BIỂN LỬA ĐỊA NGỤC QUY PHỤC",
        "titleColor": "gold",
        "subtitle": "Hoàn Tất Khu Vực III • The Nether (6/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.82,
        "lines": [
            "Archmage Gundalf nổ tung giữa tâm bão cổ pháp Chthonic Cathedral — toàn bộ Địa Ngục đã lùi bước trước một bóng người bám đầy tro.",
            "Rời khỏi hơi nóng dung nham, lời kể xưa của một pháp sư qua đường lại hiện về: hãy dựng khung Đá Phát Sáng mở cánh cổng lên The Aether!"
        ],
        "actionbar": "» Xong The Nether! Khu Vực IV (The Aether): Vào Đền Đồng hạ Slider «"
    },
    "novel_3": {
        "title": "CHƯƠNG III: BIỂN LỬA ĐỊA NGỤC",
        "titleColor": "gold",
        "subtitle": "Nhật Ký Khu Vực III • The Nether",
        "subtitleColor": "gray",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.88,
        "lines": [
            "Tro lưu huỳnh ám đầy áo choàng sau những trận sinh tử đơn độc trước Wither, Tyros, Decaying King và Tam Đại Pháp Sư Chthonic.",
            "Đã đến lúc rời khỏi biển lửa ngột ngạt để hít lấy làn gió đầu tiên của Thiên Giới — The Aether."
        ],
        "actionbar": "» Bước lên Khu Vực IV: The Aether! «"
    },
    "s3_awful_ghast": {
        "title": "TIẾNG GÀO ĐỊA NGỤC IM BẶT",
        "titleColor": "red",
        "subtitle": "Boss Phụ Nether • Stalwart Dungeons",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Awful Ghast vỡ tan trên đỉnh tháp lửa, dập tắt cơn mưa cầu dung nham từng phủ kín khoảng trời đỏ rực."
        ],
        "actionbar": ""
    },
    "s3_nether_keeper": {
        "title": "THIẾT GIÁP LÂU ĐÀI SỤP ĐỔ",
        "titleColor": "red",
        "subtitle": "Boss Phụ Nether • Stalwart Dungeons",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Búa thép của Nether Keeper rơi nặng nề xuống sàn đá Keeping Castle — kẻ canh gác cuối cùng của ngục lửa đã ngã."
        ],
        "actionbar": ""
    },
    "s3_azazel": {
        "title": "CHIẾN XA THẦN THÁNH TAN XÁC",
        "titleColor": "dark_red",
        "subtitle": "Siêu Boss Phụ Nether • Cult of Azazel",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.68,
        "lines": [
            "Chiến xa rực lửa gãy vụn, chân thân Azazel đổ sụp giữa tàn tro — cơn ác mộng khiến cả Địa Ngục run sợ đã gục dưới một lưỡi thép!"
        ],
        "actionbar": ""
    },
    "w4_slider": {
        "title": "KHỐI ĐÁ ĐỀN ĐỒNG VỠ VỤN",
        "titleColor": "aqua",
        "subtitle": "Khu Vực IV • The Aether (1/4)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Cổ máy đá Slider nổ tung thành ngàn mảnh lam ngọc giữa Đền Đồng — lần đầu sau bao tháng trời, bầu trời xanh lại hé lộ qua kẽ mây.",
            "Càng lên cao gió càng buốt giá: Đền Bạc của Valkyrie Queen đang lơ lửng ngay phía trước."
        ],
        "actionbar": "» Tiếp theo: Vào Đền Bạc Aether khiêu chiến Valkyrie Queen «"
    },
    "w4_valkyrie": {
        "title": "NỮ HOÀNG ĐỀN BẠC CÚI ĐẦU",
        "titleColor": "aqua",
        "subtitle": "Khu Vực IV • The Aether (2/4)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Valkyrie Queen thu đôi cánh bạc lại sau màn giao kiếm rực lửa, cúi đầu trước bản lĩnh của kẻ lữ hành phàm trần.",
            "Đền Vàng đã hiện ra giữa chân trời chói lòa — Sun Spirit vẫn đang thiêu đốt bầu trời mây bằng cơn giận cổ xưa."
        ],
        "actionbar": "» Tiếp theo: Vào Đền Vàng Aether khiêu chiến Sun Spirit «"
    },
    "w4_sun_spirit": {
        "title": "MẶT TRỜI THIÊN GIỚI DỊU XUỐNG",
        "titleColor": "yellow",
        "subtitle": "Khu Vực IV • The Aether (3/4)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.86,
        "lines": [
            "Ngọn lửa điên cuồng của Sun Spirit dịu lại thành ánh hoàng hôn xanh bạc, trả lại đêm yên bình đầu tiên cho Aether.",
            "Trên Thành Phố Vàng cao tít, Aether Dragon vừa tung cánh gầm vang, thách thức kẻ đơn độc dám chạm vào vương miện bầu trời."
        ],
        "actionbar": "» Tiếp theo: Tìm aether_dragon:dragon_aether hạ Aether Dragon «"
    },
    "w4_aether_dragon": {
        "title": "THIÊN GIỚI QUY PHỤC",
        "titleColor": "aqua",
        "subtitle": "Hoàn Tất Khu Vực IV • The Aether (4/4)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.86,
        "lines": [
            "Aether Dragon lượn vòng cuối rồi tan biến thành cơn mưa ánh vàng phủ kín biển mây trắng xóa.",
            "Bàn tay đầy sẹo nhặt một cánh hoa xanh bạc mọc sát mép vực, kẹp nhẹ vào cuốn nhật ký làm kỷ niệm hiếm hoi không mùi máu.",
            "Phía trước là bài Phán Xét tại Tháp Đại Dương để mở cánh cửa dẫn tới Khu Vực V: The End!"
        ],
        "actionbar": "» Xong The Aether! Khu Vực V: Hạ Trial Guardian rồi tiến vào The End «"
    },
    "novel_4": {
        "title": "CHƯƠNG IV: BIÊN NIÊN THIÊN GIỚI",
        "titleColor": "gold",
        "subtitle": "Nhật Ký Khu Vực IV • The Aether",
        "subtitleColor": "gray",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.88,
        "lines": [
            "Trên những hòn đảo lơ lửng không tro tàn, gió trời thổi mát cả vết sẹo cũ — dù chỉ là một buổi chiều ngắn ngủi giữa biển mây.",
            "Cất cánh hoa xanh bạc vào trang sách cũ, kẻ lữ hành lại quay mũi kiếm hướng về vực thẳm không sao: The End."
        ],
        "actionbar": "» Tiến tới Khu Vực V: The End! «"
    },
    "s4_aerwhale": {
        "title": "VUA CÁ VOI MÂY NGỦ YÊN",
        "titleColor": "aqua",
        "subtitle": "Boss Phụ Aether • Lost Aether Content",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Bóng dáng khổng lồ của Aerwhale King chìm xuống lớp mây trắng sau trận không chiến nghẹt thở giữa trời cao."
        ],
        "actionbar": ""
    },
    "s4_mutated_aechor": {
        "title": "ĐÓA HOA ĐỘC HÉO TÀN",
        "titleColor": "aqua",
        "subtitle": "Boss Phụ Aether • Ancient Aether",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Mutated Aechor Plant rũ cánh giữa rừng cổ thụ, để màn sương độc dần tan biến dưới gió trời Thiên Giới."
        ],
        "actionbar": ""
    },
    "s4_eots": {
        "title": "CON MẮT BÃO TỐ TAN BIẾN",
        "titleColor": "aqua",
        "subtitle": "Boss Phụ Aether • Deep Aether",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Eye of the Storm vỡ tung giữa tầng giông Deep Aether, trả lại khoảng không trong trẻo cho những hòn đảo mây."
        ],
        "actionbar": ""
    },
    "w5_trial_guardian": {
        "title": "BÀI PHÁN XÉT ĐÃ VƯỢT QUA",
        "titleColor": "gold",
        "subtitle": "Khu Vực V • Cửa Ngõ The End (1/2)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.82,
        "lines": [
            "Trial Guardian hạ khiên quỳ xuống giữa lòng Tháp Đại Dương, thừa nhận kẻ lữ hành đã vượt qua mọi phép thử phàm nhân.",
            "Mười hai Eye of Ender đang rung lên trong túi hành trang — cánh cổng bước vào khoảng không không sao đã sẵn sàng!"
        ],
        "actionbar": "» Tiếp theo: Vào The End hạ ★ Ender Dragon ★ «"
    },
    "w5_ender_dragon": {
        "title": "RỒNG HƯ KHÔNG GỤC NGÃ — HỒI KẾT GIẢ DỐI!",
        "titleColor": "light_purple",
        "subtitle": "Hoàn Tất Khu Vực V • The End (2/2)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.78,
        "lines": [
            "Ender Dragon nổ tan thành ánh sáng tím giữa khoảng trời trống rỗng — nhưng chẳng có bình minh nào hé ra sau chiến thắng ấy.",
            "Những trang giấy trắng cuối cuốn nhật ký bỗng tự rực chữ đỏ thẫm: sự sụp đổ của The End vừa đánh thức ba Cổ Thần bị phong ấn.",
            "Ba Ổ Khóa tại Khu Vực VI đã mở ra — chỉ khi phá vỡ cả ba, cánh cổng máu vào Macabre mới hiện hình!"
        ],
        "actionbar": "» ĐÃ MỞ KHU VỰC VI: Phá 3 Ổ Khóa (Kamath, Chaos Monarch, Ultra Sniffer)! «"
    },
    "novel_5": {
        "title": "CHƯƠNG V: SỤP ĐỔ VÙNG TẬN CÙNG",
        "titleColor": "gold",
        "subtitle": "Nhật Ký Khu Vực V • The End",
        "subtitleColor": "gray",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.88,
        "lines": [
            "Kẻ thống trị hư không Ender Dragon đã gục ngã, nhưng phía sau nó chỉ là một hồi kết giả dối lạnh lẽo.",
            "Cả đại lục đang rung chuyển khi Tam Đại Chiến Tuyến thức giấc — chặng đường khó khăn nhất vẫn còn ở phía trước."
        ],
        "actionbar": "» Tiến tới Khu Vực VI: Đại Lục Thức Tỉnh! «"
    },
    "s5_brood_eetle": {
        "title": "TỔ BỌ HƯ KHÔNG SỤP ĐỔ",
        "titleColor": "light_purple",
        "subtitle": "Boss Phụ The End • The Endergetic Expansion",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Nữ hoàng Brood Eetle ngã gục giữa tổ đá tím rìa hư không, chặn đứng làn sóng bọ ăn mòn vùng tận cùng."
        ],
        "actionbar": ""
    },
    "s5_shelterer": {
        "title": "PHÁO ĐÀI SỐNG VỠ TAN",
        "titleColor": "light_purple",
        "subtitle": "Boss Phụ The End • Stalwart Dungeons",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Lớp giáp Shulker dày cộp của Shelterer nứt vỡ hoàn toàn dưới liên kích thép lạnh trong ngục End Dungeon."
        ],
        "actionbar": ""
    },
    "s5_obliterator": {
        "title": "CỖ MÁY HỦY DIỆT TẮT NGUỒN",
        "titleColor": "gold",
        "subtitle": "Siêu Boss Phụ The End • Legendary Monsters",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.75,
        "lines": [
            "Lõi năng lượng của The Obliterator nổ sáng giữa trạm không gian lơ lửng — vũ khí diệt thế ngoài hư không đã hóa thành mảnh vụn!"
        ],
        "actionbar": ""
    },
    "w6_sunleia": {
        "title": "THÁNH NỮ ÁNH DƯƠNG HẠ KIẾM",
        "titleColor": "gold",
        "subtitle": "Khu Vực VI-A • Dungeons & Combat (1/2)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.86,
        "lines": [
            "Ánh nắng rực lửa quanh Sunleia dịu xuống trên cát trắng sa mạc, nhường lại con đường dẫn vào Tàn Tích Kamath."
        ],
        "actionbar": "» 6A tiếp theo: Tìm dungeons_and_combat:the_ruins_of_kamath hạ Kamath «"
    },
    "w6_kamath": {
        "title": "Ổ KHÓA 6A ĐÃ TAN VỠ!",
        "titleColor": "gold",
        "subtitle": "Hoàn Tất Nhánh 6A • Dungeons & Combat (2/2)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.82,
        "lines": [
            "Chiến Thần Kamath gục xuống giữa đống tàn tích cháy rụi — tiếng xích phong ấn Thứ Nhất dẫn tới Macabre vừa đứt tung!",
            "Máu thấm dọc chuôi kiếm sứt mẻ, nhưng đôi chân vẫn tiếp tục bước qua gió cát."
        ],
        "actionbar": "» ✓ Đã phá Ổ Khóa 6A (Kamath)! Hoàn tất nốt 6B & 6C để mở Macabre «"
    },
    "w6_old_champ": {
        "title": "DI HÀI VÔ ĐỊCH YÊN NGHỈ",
        "titleColor": "gold",
        "subtitle": "Khu Vực VI-B • Soulslike (1/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Old Champion hạ kiếm giữa Champion's Graves, lặng lẽ trao lại mảnh linh hồn cổ cho kẻ kế tục đơn độc."
        ],
        "actionbar": "» 6B tiếp theo: Dùng Lost Soul lên Old Moon Altar gọi Returning Knight «"
    },
    "w6_returning": {
        "title": "LỜI THỀ HIỆP SĨ KHÉP LẠI",
        "titleColor": "gold",
        "subtitle": "Khu Vực VI-B • Soulslike (2/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.86,
        "lines": [
            "Returning Knight tan biến dưới ánh trăng bạc — bàn tế Old Moon Altar lại rỏ máu, sẵn sàng đón Biểu Tượng Sa Ngã."
        ],
        "actionbar": "» 6B tiếp theo: Dùng Essence of Eventide lên Old Moon Altar gọi Fallen Icon «"
    },
    "w6_moonknight": {
        "title": "BIỂU TƯỢNG SA NGÃ VỠ TAN",
        "titleColor": "gold",
        "subtitle": "Khu Vực VI-B • Soulslike (3/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.84,
        "lines": [
            "Hai pha cuồng nộ của Fallen Icon tắt lịm dưới mưa kiếm — vầng trăng nứt vỡ, mở lối triệu hồi Song Thần Ngày Đêm!"
        ],
        "actionbar": "» 6B tiếp theo: Ném Chaos Orb triệu hồi Day Stalker & Night Prowler «"
    },
    "w6_day_stalker": {
        "title": "KẺ SĂN NGÀY LỤI TÀN",
        "titleColor": "yellow",
        "subtitle": "Khu Vực VI-B • Soulslike (4/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.86,
        "lines": [
            "Tia nắng thiêu đốt của Day Stalker vụt tắt giữa trời — nửa bóng tối, Night Prowler, đang rít lên điên cuồng."
        ],
        "actionbar": ""
    },
    "w6_night_prowler": {
        "title": "KẺ RÌNH ĐÊM ĐỨT HƠI",
        "titleColor": "light_purple",
        "subtitle": "Khu Vực VI-B • Soulslike (5/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.86,
        "lines": [
            "Màn đêm quanh Night Prowler rách toạc, để lộ ngai vàng đen đang khát máu của Chaos Monarch!"
        ],
        "actionbar": ""
    },
    "w6_chaos_monarch": {
        "title": "Ổ KHÓA 6B ĐÃ TAN VỠ!",
        "titleColor": "gold",
        "subtitle": "Hoàn Tất Nhánh 6B • Soulslike (6/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.8,
        "lines": [
            "Quân Vương Hỗn Mang Chaos Monarch đổ gục giữa tâm bão bóng tối — Ổ Khóa Thứ Hai dẫn vào Macabre đã vỡ nát!",
            "Giữa khoảng sân hoang vắng, chỉ còn tiếng gió rít qua những vết sứt trên thanh thép lạnh."
        ],
        "actionbar": "» ✓ Đã phá Ổ Khóa 6B (Chaos Monarch)! Hoàn tất nốt 6A & 6C để mở Macabre «"
    },
    "w6_ultra_sniffer": {
        "title": "Ổ KHÓA 6C ĐÃ TAN VỠ!",
        "titleColor": "gold",
        "subtitle": "Hoàn Tất Nhánh 6C • Terramity Đỉnh Cao",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.82,
        "lines": [
            "Cơn cuồng lôi của Ultra Sniffer tắt hẳn trên mặt đất cháy sém — Ổ Khóa Thứ Ba cuối cùng đã nổ tung!",
            "Khi cả ba ổ khóa đều tan vỡ, vết nứt máu dẫn thẳng vào Cõi Thịt Ác Mộng Macabre sẽ mở ra đêm nay."
        ],
        "actionbar": "» ✓ Đã phá Ổ Khóa 6C (Ultra Sniffer)! Khi đủ 3 ổ khóa, tiến vào Macabre! «"
    },
    "novel_6": {
        "title": "CHƯƠNG VI: TAM ĐẠI CHIẾN TUYẾN",
        "titleColor": "gold",
        "subtitle": "Nhật Ký Khu Vực VI • Đại Lục Thức Tỉnh",
        "subtitleColor": "gray",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.88,
        "lines": [
            "Kamath, Chaos Monarch và Ultra Sniffer — ba cơn ác mộng từng chia cắt đại lục đã gục dưới một dấu chân không chịu dừng lại.",
            "Bên lò rèn nhỏ của sảnh cũ, những người qua đường im lặng nhìn cánh cổng máu bật mở. Đêm nay, chỉ một người bước qua."
        ],
        "actionbar": "» Bước vào Khu Vực VII: Macabre — Trận Chiến Cuối Cùng! «"
    },
    "s6_virtue": {
        "title": "HÀO QUANG THIÊN SỨ RẠN VỠ",
        "titleColor": "yellow",
        "subtitle": "Boss Phụ Hậu Chiến • Terramity",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Đôi cánh ánh sáng của Virtue tan thành mưa tàn lấp lánh — ngay cả phán xét thiên sứ cũng không khuất phục được ý chí con người."
        ],
        "actionbar": ""
    },
    "s6_night_shade": {
        "title": "BÓNG MA CUỒNG LOẠN TAN RÃ",
        "titleColor": "yellow",
        "subtitle": "Boss Phụ Hậu Chiến • Marium's Soulslike",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Frenzied Shade rít lên lần cuối rồi hóa thành làn khói xám bị gió cuốn đi không dấu vết."
        ],
        "actionbar": ""
    },
    "s6_dark_doppelganger": {
        "title": "GƯƠNG ĐEN VỠ TAN",
        "titleColor": "red",
        "subtitle": "Siêu Boss Phụ Hậu Chiến • Dark Doppelganger",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.72,
        "lines": [
            "Qua ba pha phép thuật nghẹt thở, bản sao hắc ám Dark Doppelganger vỡ vụn như mặt gương đen phản chiếu nỗi sợ sâu nhất.",
            "Kẻ đã vượt qua được chính bóng tối của lòng mình sẽ không còn gục ngã trước bất cứ vị thần nào nữa!"
        ],
        "actionbar": ""
    },
    "w7_morphegor": {
        "title": "ẢO ẢNH ĐẦU TIÊN TAN VỠ",
        "titleColor": "dark_red",
        "subtitle": "Khu Vực VII • Macabre (1/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.84,
        "lines": [
            "Một nhát chém đâm xuyên thân xác thật giữa hàng chục phân thân Morphegor trên cánh đồng thịt Crawling Field.",
            "Trái Tim Sứ Giả thứ nhất rơi xuống mặt đất đang co giật. Đệ Thất Vực đã bắt đầu rỉ máu."
        ],
        "actionbar": "» Macabre (2/6): Tìm macabre:deathless_valley hạ Valamon «"
    },
    "w7_valamon": {
        "title": "ĐỒ TỂ XÁC THỊT NGÃ XUỐNG",
        "titleColor": "dark_red",
        "subtitle": "Khu Vực VII • Macabre (2/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.82,
        "lines": [
            "Lưỡi rìu khổng lồ của Valamon cắm phập xuống thung lũng Deathless Valley sau đòn phản kích sinh tử.",
            "Trái Tim Sứ Giả thứ hai đã nguội dần trong tay — sâu hơn trong đầm lầy, tiếng kinh máu của Gomoria đang vọng lại."
        ],
        "actionbar": "» Macabre (3/6): Tìm macabre:mortem_swamp hạ Gomoria «"
    },
    "w7_gomoria": {
        "title": "KINH TỤNG HUYẾT NHỤC ĐỨT ĐOẠN",
        "titleColor": "dark_red",
        "subtitle": "Khu Vực VII • Macabre (3/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.82,
        "lines": [
            "Bản kinh đỏ sẫm cháy rụi giữa màn sương đặc quánh của Mortem Swamp ngay khoảnh khắc Gomoria ngã gục.",
            "Ba trái tim đã hội tụ. Trước mặt giờ là cánh rừng răng nanh Teething Forest — nơi Baal đang chờ sẵn."
        ],
        "actionbar": "» Macabre (4/6): Tìm macabre:teething_forest hạ Baal «"
    },
    "w7_baal": {
        "title": "TAI HỌA BẤT ĐỘNG TAN RÃ",
        "titleColor": "dark_red",
        "subtitle": "Khu Vực VII • Macabre (4/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:entity.wither.spawn",
        "pitch": 0.74,
        "lines": [
            "Trái tim mục rữa của Baal nổ tung giữa rừng Teething Forest sau trận đánh kéo cạn cả hơi thở.",
            "Cả bầu trời Macabre rung chuyển dữ dội — chỉ còn Gargamaw đứng chắn trước ngai vàng của DEAD GOD!"
        ],
        "actionbar": "» Macabre (5/6): Tìm macabre:mountain_maw hạ Gargamaw «"
    },
    "w7_gargamaw": {
        "title": "CƠN ĐÓI VÔ TẬN KHÉP LẠI",
        "titleColor": "dark_red",
        "subtitle": "Khu Vực VII • Macabre (5/6)",
        "subtitleColor": "gray",
        "sound": "minecraft:block.bell.resonate",
        "pitch": 0.7,
        "lines": [
            "Gargamaw gục xuống trên đỉnh Mountain Maw — cơn đói nghìn năm cuối cùng cũng dừng lại trước thép lạnh và ý chí con người.",
            "Năm Trái Tim Sứ Giả đã hợp thành Perturbation. Đêm dài nhất sắp kết thúc: trận chiến với DEAD GOD đã điểm!"
        ],
        "actionbar": "» TRẬN CHIẾN CUỐI: Ghép Perturbation triệu hồi ☠ DEAD GOD ☠ «"
    },
    "w7_dead_god": {
        "title": "BÌNH MINH LỤC GIỚI TRỞ LẠI",
        "titleColor": "gold",
        "subtitle": "Hoàn Tất Khu Vực VII • Đệ Thất Vực Thanh Tẩy",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.84,
        "lines": [
            "Giữa khoảnh khắc kiệt sức nhất, nhát chém cuối cùng xé nát linh hồn DEAD GOD — khép lại ác mộng suốt bảy vùng đất!",
            "Màn trời đỏ máu rách toạc, để lọt tia nắng xanh dịu đầu tiên chiếu rọi xuống kẻ lữ hành đơn độc đứng giữa đống tro tàn.",
            "Cuộc hành trình kết thúc. Hãy mở Chương VII — Lời Kết để khép lại trang cuối cuốn Biên Niên Sử!"
        ],
        "actionbar": "★ DEAD GOD ĐÃ NGÃ XUỐNG! Đọc Chương VII — Lời Kết! ★"
    },
    "novel_7": {
        "title": "CHƯƠNG VII: BÌNH MINH SAU ĐÊM TẬN THẾ",
        "titleColor": "gold",
        "subtitle": "Lời Kết • Biên Niên Sử Lục Giới",
        "subtitleColor": "gray",
        "sound": "minecraft:item.book.page_turn",
        "pitch": 0.88,
        "lines": [
            "Các vị thần đã rời bỏ thế giới từ rất lâu rồi. Chẳng có phép màu nào rơi xuống, cũng chẳng có đạo quân nào theo sau.",
            "Chỉ một kẻ lữ hành lặng lẽ bước hết bảy vùng đất — để tự tay trả lại bình minh cho những người còn sống."
        ],
        "actionbar": "★ KHÉP LẠI BIÊN NIÊN SỬ LỤC GIỚI — BÌNH MINH ĐÃ TRỞ LẠI! ★"
    },
    "s7_kusozu": {
        "title": "MIẾU CỔ KUSOZU TĨNH LẶNG",
        "titleColor": "dark_red",
        "subtitle": "Boss Phụ Macabre • Miếu Kusozu",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Bàn tế Kusozu nứt toác khi dị thể bên trong rã thành làn tro sẫm màu trôi về hư vô."
        ],
        "actionbar": ""
    },
    "s7_hollow_man": {
        "title": "KẺ RỖNG HỒN TAN BIẾN",
        "titleColor": "dark_red",
        "subtitle": "Boss Phụ Macabre • Dị Thể Đêm Trường",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Bóng người cao gầy méo mó The Hollow Man gãy gập rồi tan vào khoảng không câm lặng của Macabre."
        ],
        "actionbar": ""
    },
    "s7_tantrum": {
        "title": "CƠN THỊNH NỘ TẮT LỊM",
        "titleColor": "dark_red",
        "subtitle": "Boss Phụ Macabre • Dị Thể Cuồng Loạn",
        "subtitleColor": "gray",
        "sound": "minecraft:ui.toast.challenge_complete",
        "pitch": 0.88,
        "lines": [
            "Tiếng gào điên dại của The Strangled Man im bặt ngay khi lưỡi thép kết liễu xé ngang đấu trường máu."
        ],
        "actionbar": ""
    },
    "s7_meshuggeneh": {
        "title": "KHÁI NIỆM HỦY DIỆT BỊ XÓA SỔ",
        "titleColor": "dark_red",
        "subtitle": "Siêu Boss Phụ Macabre • The Pit",
        "subtitleColor": "gray",
        "sound": "minecraft:block.end_portal.spawn",
        "pitch": 0.68,
        "lines": [
            "Dưới đáy The Pit, hóa thân hủy diệt thuần túy Meshuggeneh vỡ tung thành ánh sáng tím — minh chứng cho ý chí không thể khuất phục!"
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
