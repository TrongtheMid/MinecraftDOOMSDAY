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
            "Khi Ấn Tín Bình Minh rạn vỡ, tro bụi phủ xuống nhân gian, còn các vị thần thì quay lưng.",
            "Sáu người chúng tôi tỉnh dậy bên đống lửa sắp tàn — không vương miện, không phép màu ban sẵn.",
            "Chỉ còn thanh thép trong tay, chiếc la bàn cổ, và những người đồng đội đứng ngay sau lưng mình."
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
            "Nhát chém cuối cùng cắt ngang màn sương trắng, làm tiếng chuông ma quái của Bellringer vỡ thành từng mảnh âm thanh khô khốc rồi tắt lịm.",
            "Linh hồn bị nguyền rủa tan vào làn gió lạnh, trả lại sự tĩnh lặng mong manh cho cánh đồng cỏ ẩm ướt dưới bầu trời tro tàn.",
            "Đó là chiến thắng thực sự đầu tiên của chúng tôi kể từ ngày Ấn Tín Bình Minh vỡ nát — dấu hiệu cho thấy những thực thể ngoài kia không phải bất khả chiến bại.",
            "Thế nhưng ở phía đầm lầy đen đặc tận chân trời, mặt bùn vừa bắt đầu sôi lên từng đợt bọt khí, báo hiệu một con quái thú cổ đại hơn nhiều đã tỉnh giấc."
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
            "Thân hình khổng lồ của Swampjaw trượt dài rồi chìm nghỉm xuống lớp bùn sâu, để lại những vòng sóng đục ngầu tan dần vào bóng tối.",
            "Con quái thú ngủ quên suốt nhiều thế kỷ dưới đáy đầm lầy cuối cùng đã ngừng săn mồi, giải thoát cả vùng đất ngập nước khỏi nỗi kinh hoàng âm ỉ.",
            "Từ những vết thương và trận đánh liên tiếp, chúng tôi dần nhận ra sự hỗn loạn trên mặt đất không phải ngẫu nhiên — mọi thứ đều có nguồn gốc.",
            "Chiếc la bàn cổ chợt quay mạnh về phía cánh rừng già, nơi một mê cung dưới lòng đất vẫn đang không ngừng bơm quái vật tràn ra khắp đại lục."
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
            "Chiếc lồng sắt đen kịt ở căn phòng sâu nhất nứt toác rồi đổ sụp xuống nền đá, dập tắt hoàn toàn cỗ máy cổ đại đang sản sinh quái vật.",
            "Những hành lang lạnh lẽo của Mê Cung Hỗn Mang ngừng rung chuyển; làn sương tím bốc lên từ các khe đá cũng dần loãng đi trong bóng tối.",
            "Giữa đống sắt nguội lạnh chỉ còn lại dấu tích của một dòng ma pháp tử linh cổ xưa — thứ sức mạnh từng bị cấm tuyệt trước ngày thế giới sụp đổ.",
            "Lần theo những mảnh phù văn vỡ vụn ấy, con đường phía trước dẫn thẳng xuống khu hầm mộ Catacombs, nơi một vị vua pháp sư vẫn đang ngồi trên ngai vàng xương."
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
            "Ánh lửa tử linh trong hốc mắt Dead King tắt ngấm, chiếc vương miện cũ kỹ lăn dài trên nền đá lạnh lẽo giữa căn phòng ngai vàng.",
            "Kẻ từng đánh đổi cả vương quốc để tìm kiếm sự bất tử cuối cùng đã rời khỏi giấc mơ điên loạn kéo dài hàng trăm năm dưới lòng đất.",
            "Khi dòng ma lực hắc ám trong Catacombs tan rã, bầu không khí ngột ngạt đè nặng lên các vùng đất xung quanh cũng nhẹ đi trông thấy.",
            "Giờ đây, trên toàn bộ mặt đất chỉ còn lại một điểm tụ oán khí nặng nề nhất: hòn đảo nghĩa địa bị nguyền rủa của Corrupted Lich."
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
            "Dưới vầng trăng đỏ gỉ sắt trên đảo Lich Prison, thân xác Corrupted Lich tan thành những dải tro xanh bay ngược lên nền trời đêm.",
            "Hàng trăm linh hồn bị giam cầm quanh hòn đảo nghĩa địa cuối cùng được siêu thoát; lần đầu tiên cơn gió biển thổi qua không còn mang theo mùi tử khí.",
            "Mặt đất đã tạm thời được thanh tẩy khỏi những thế lực hắc ám đầu tiên — khép lại chặng đường sinh tồn gian nan nhất của chúng tôi.",
            "Nhưng ngay giây tiếp theo, chiếc la bàn đồng nóng rực và chỉ thẳng về một cánh cổng đá phát ánh sáng xanh lục sâu giữa rừng già: nhà tù dị giới Minecells.",
            "Chương I Tiểu Thuyết đã hoàn tất trọn vẹn. Cánh cửa bước ra khỏi thế giới mặt đất chính thức mở ra."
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
            "Những tảng đá cổ phủ đầy rêu xanh rời ra rồi đổ rạp, khiến cả ngôi đền rừng già rung chuyển một nhịp cuối cùng trước khi chìm vào yên ắng.",
            "Từ kẽ đá vỡ bắt đầu ánh lên sắc xanh dịu nhẹ của nhựa cây, như thể khu rừng cổ đã trút bỏ được cơn cuồng nộ kéo dài hàng thế kỷ.",
            "Overgrown Colossus từng là người bảo vệ ngôi đền trước khi Ấn Tín Bình Minh vỡ tan — nhưng tro tàn đã biến lòng trung thành của nó thành bản năng hủy diệt.",
            "Những ký hiệu mờ nhạt khắc trên bệ đá cho thấy ngoài kia vẫn còn nhiều cổ thú khác bị đánh thức khỏi giấc ngủ ngàn năm khắp mặt đất."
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
            "Lớp giáp băng vĩnh cửu vỡ vụn thành cơn mưa tinh thể, chấm dứt chuỗi ngày canh giữ cô độc của Frostbitten Golem giữa ngôi đền tuyết hoang.",
            "Hơi lạnh thấu xương từng đóng băng cả không khí trong hành lang dần dịu lại, để lộ những bức phù điêu cổ bị tuyết chôn vùi suốt nhiều thế hệ.",
            "Cũng như những người gác đền thời tiền sử khác, nó chưa từng rời vị trí — ngay cả khi nền văn minh mà nó bảo vệ đã biến mất từ rất lâu.",
            "Khi bão tuyết bên ngoài lắng xuống, chúng tôi rời khỏi ngôi đền băng, tiếp tục lần theo dấu vết của những sinh vật huyền thoại còn sót lại."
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
            "Bộ khung xương khổng lồ kêu răng rắc rồi sụp xuống như một ngọn đồi đá vỡ vụn giữa tổ cổ thú hoang vu.",
            "Thứ oán khí đen kịt từng gắn kết những mảnh xương tiền sử ấy bay lên không trung rồi tan biến hoàn toàn theo cơn gió tro.",
            "Ngay cả những sinh vật đã tuyệt chủng từ hàng vạn năm trước cũng bị sức mạnh méo mó của tro tàn lôi dậy khỏi lòng đất.",
            "Khi mảnh xương cuối cùng hóa bụi, khu vực tổ đá cổ rốt cuộc cũng trở về với giấc ngủ vĩnh viễn vốn thuộc về nó."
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
            "Ngọn giáo vàng của Dune Sentinel cắm phập xuống nền cát rồi nghiêng đổ, khép lại cơn bão cát cuồng nộ bên trong kim tự tháp đổ nát.",
            "Những hạt bụi vàng chậm rãi lắng xuống dưới tia sáng yếu ớt lọt qua khe đá nứt trên mái vòm hàng ngàn năm tuổi.",
            "Tên của vị pharaoh năm xưa đã bị sa mạc xóa sạch, chỉ còn người hộ vệ trung thành cuối cùng vừa được giải thoát khỏi ca gác vĩnh cửu.",
            "Bí mật của lăng mộ sa mạc đã khép lại, nhưng tàn tích của một vương quốc sụp đổ khác ngoài kia vẫn đang bị bóng tối chiếm giữ."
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
            "Vị hiệp sĩ trong bộ giáp ám bóng tối khuỵu một gối xuống nền đá, buông lỏng thanh trường kiếm từng vung lên trong cơn điên loạn bất tận.",
            "Trong khoảnh khắc cuối cùng trước khi tan biến, lớp sương đen quanh thân giáp rút sạch, để lộ chút ánh bạc thanh tỉnh của một chiến binh năm xưa.",
            "Lời nguyền trói buộc linh hồn Possessed Paladin giữa vương quốc đổ nát cuối cùng đã đứt đoạn hoàn toàn.",
            "Cả năm cổ thú lớn trên mặt đất đều đã yên nghỉ — nhưng bóng tối ăn sâu vào thế giới này vẫn còn rộng lớn hơn nhiều."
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
            "Mũi tên cuối cùng của Fairkeeper Boros cắm vào cột đá vỡ rồi tan biến, ngay khi vị hộ vệ của Sức Mạnh hạ cung khuỵu gối.",
            "Cả đại điện phía Tây của Đền Lưỡng Cực chìm vào tĩnh lặng, chỉ còn dư âm dây cung rung nhẹ giữa khoảng không cổ kính.",
            "Cổ điện này được dựng nên từ kỷ nguyên cũ để sàng lọc những kẻ đủ ý chí bước ra ngoài ranh giới của thế giới phàm trần.",
            "Cánh cửa đá đối diện chậm rãi mở ra — nửa còn lại của bài thử thách, Fairkeeper Ouros, đã thức tỉnh chờ đón."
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
            "Khi Fairkeeper Ouros ngã xuống, ánh sáng đỏ rực dọc theo các cột đá cổ trong Đền Lưỡng Cực đồng loạt tắt dịu.",
            "Cả Sức Mạnh lẫn Trí Tuệ của song thần canh giữ cổ điện đều đã bị khuất phục, hoàn tất bài khảo nghiệm bị bỏ quên suốt hàng trăm năm.",
            "Những bức tượng đá im lìm như lặng lẽ chứng nhận rằng nhóm chiến binh đứng giữa đại điện đã vượt qua ngưỡng phàm tục ban đầu.",
            "Rời khỏi Đền Lưỡng Cực, con đường tiến sâu vào các chiều không gian dị giới phía trước trở nên rõ ràng hơn bao giờ hết."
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
            "Tôi không còn nhớ bầu trời thực sự có màu gì nữa — chỉ nhớ ánh lửa trại đêm đầu tiên và sự bình tĩnh của Lyra giữa cơn mưa tro.",
            "Chúa Tể Nghĩa Địa đã tan vào sương sớm. Từ hôm nay, sáu kẻ xa lạ cuối cùng cũng trở thành một đội."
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
            "Gã khổng lồ gác ngục đổ gục xuống mặt cầu đá đen, tiếng xích sắt lê dài vang vọng rồi tắt hẳn giữa nhà tù không một bóng mặt trời.",
            "Từng là người cai ngục trung thành nhất của Minecells, nhưng năm tháng cô độc vô tận đã bào mòn hết lý trí của The Concierge, chỉ còn lại bản năng bảo vệ cây cầu.",
            "Khi vòng hào quang đỏ rực quanh thân hắn lụi tàn, cánh cửa sắt ở cuối Black Bridge mở ra, để lộ luồng khí ẩm mốc từ tầng hầm sâu hơn.",
            "Dưới đáy Insufferable Crypt tối tăm kia, một thực thể bị xiềng xích đang giữ trong mình chìa khóa mở xuống Địa Ngục."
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
            "Tiếng rít chói tai trong Insufferable Crypt đột ngột tắt ngấm; con mắt khổng lồ bị xiềng xích vỡ tan, kéo theo toàn bộ xúc tu đen đặc hóa thành khói bụi.",
            "Giữa đống tro lạnh rơi ra viên Boss Stem Cell vẫn khẽ đập nhịp như một trái tim sống còn vương hơi ấm dị giới.",
            "Ở một nơi rất xa, tiếng ổ khóa cổ đại vỡ bung vọng qua không gian — phong ấn ngăn chặn cánh cổng Địa Ngục Nether cuối cùng đã bị gỡ bỏ!",
            "Nhưng trước khi dựng khung Hắc Diện Thạch bước xuống biển lửa, lời đồn về thánh địa Court of Gnomes và vị vua nổi loạn Gob buộc chúng tôi phải quay lại mặt đất một lần nữa."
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
            "Vua của loài Gnome đổ sập xuống sảnh đá vàng giữa những tàn lửa cuối cùng, kết thúc cơn thịnh nộ bùng lên từ bức tượng cổ.",
            "Thế nhưng bầu trời bên ngoài không hề sáng lên — trái lại, một hồi chuông vô hình trầm đục bất ngờ vang dội khắp đại lục.",
            "Gió bỗng đổi chiều lạnh buốt, những đám mây tro kéo về dày đặc hơn như thể cả thế giới vừa thực sự nhận ra sự tồn tại của chúng tôi.",
            "Giai Đoạn 1 chính thức thức tỉnh. Kể từ đêm nay, toàn bộ lũ quái vật trên thế giới sẽ khoác giáp trụ và vũ khí mạnh hơn trước rất nhiều."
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
            "Tia sét cuối cùng tan biến trên mặt đất cháy xém; dòng điện cổ đại rút khỏi thân thể khổng lồ của Super Sniffer trước khi nó khuỵu xuống yên lặng.",
            "Sức mạnh tiền sử ngủ yên trong dòng máu của sinh vật cổ đại ấy là bài thử thách cuối cùng của mặt đất trước khi bước sang tầng thế giới khắc nghiệt hơn.",
            "Chương II Tiểu Thuyết đã mở khóa, ghi lại trọn vẹn hành trình từ nhà tù Minecells đến hồi chuông thức tỉnh đầu tiên.",
            "Khung cổng Hắc Diện Thạch bập bùng ánh tím đã sẵn sàng — biển lửa Nether đang chờ ở phía bên kia."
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
            "Hồi chuông của Giai Đoạn 1 đã vang khắp chân trời. Thế giới ngoài kia bắt đầu trở nên hung tàn hơn bao giờ hết.",
            "Bên ánh lửa đêm mưa tro, sáu con người lặng lẽ tựa lưng vào nhau để đi tiếp xuống cánh cổng Địa Ngục."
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
            "Tiếng nổ cuối cùng rung chuyển căn hầm đá dưới lòng Nether, đánh tan thực thể ba đầu mang hơi thở khô héo rút cạn mọi sự sống.",
            "Giữa làn khói đen đặc chỉ còn lại viên Nether Star trắng muốt lơ lửng, tỏa ra thứ ánh sáng lạnh lẽo đủ sức phá vỡ phong ấn cánh cổng The End.",
            "Thế nhưng cái giá phải trả lập tức giáng xuống: một làn sóng áp lực nặng nề quét qua toàn bộ thế giới, kích hoạt Giai Đoạn 2.",
            "Trước khi liều lĩnh đối mặt Con Rồng Hư Không, chúng tôi cần vượt qua khung cổng ánh sáng bước lên Thiên Giới The Aether để rèn luyện sức mạnh mới."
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
            "Dưới tầng hầm tĩnh lặng của Trial Spire, Trial Guardian không gầm thét mà lặng lẽ thu vũ khí, khuỵu một gối rồi cúi đầu công nhận những kẻ vượt qua khảo nghiệm.",
            "Hắn không phải quái vật sinh ra từ lời nguyền — mà là người phán xét cuối cùng được đặt lại để ngăn những kẻ yếu đuối bước vào Hư Không.",
            "Khi bóng giáp sắt tan thành luồng sáng vàng, hồi chuông Giai Đoạn 3 vang lên, mở khóa những nguồn quặng và sức mạnh tầng cuối cùng.",
            "Chương III Tiểu Thuyết đã mở khóa. Đã đến lúc mang theo mười hai con mắt Ender tìm tới Stronghold và tiến vào The End."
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
            "Tiếng khóc ai oán từng xé toạc bầu trời đỏ đặc quánh trên đỉnh tháp dung nham cuối cùng đã tắt hẳn.",
            "Những quả cầu lửa từng thiêu rụi vô số kẻ thám hiểm tan biến thành làn tro nóng bay lững lờ trên biển dung nham sâu hun hút.",
            "Ác linh cai quản Awful Dungeon chỉ còn lại vài giọt lệ trắng nằm lặng lẽ trên bàn thờ cháy sém tầng đỉnh.",
            "Nhìn từ trên cao xuyên qua màn khói lưu huỳnh, tường thành đen ngòm của pháo đài Keeping Castle vẫn đang rực cháy phía xa."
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
            "Chúa tể thiết giáp của Keeping Castle đổ ầm xuống đại sảnh, làm nứt vỡ cả hàng gạch địa ngục đen kịt bên dưới.",
            "Kẻ cai ngục từng bảo vệ những bản rèn cổ xưa bằng sức mạnh tàn bạo cuối cùng đã gục ngã giữa chính pháo đài của mình.",
            "Khi ngọn lửa trên bàn thờ sảnh chính lụi tàn, một thành trì kiên cố nữa dưới lòng Địa Ngục chính thức rơi vào tĩnh lặng.",
            "Nhưng sức nóng bất thường dội lên từ tầng dung nham sâu hơn báo hiệu vẫn còn những cự thú đói khát hơn đang ẩn mình phía trước."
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
            "Cự thú khổng lồ sinh ra từ chính lõi nóng chảy của Địa Ngục rên lên một tiếng trầm đục rồi đông cứng thành lớp đá đen nguội lạnh.",
            "Mặt hồ dung nham từng cuộn sóng điên cuồng theo từng bước chân của nó dần lắng xuống, trả lại sự yên ắng hiếm hoi cho hang động lửa.",
            "Một tồn tại xem biển dung nham là nguồn sống bất tận nay đã trở về làm tro đá dưới đáy Nether.",
            "Con đường thám hiểm Địa Ngục tiếp tục dẫn sang thung lũng cát linh hồn, nơi tàn tích một pháo đài bị nguyền đang phủ kín sương xám."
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
            "Khối oán niệm kết tinh từ hàng nghìn linh hồn cháy rụi dưới thung lũng cát linh hồn cuối cùng cũng tan vỡ thành từng làn khói trắng.",
            "Cơn phẫn nộ không bao giờ nguôi từng giam giữ toàn bộ tàn tích pháo đài nay tan biến vào không khí lạnh lẽo của thung lũng.",
            "Những khuôn mặt mờ ảo ẩn hiện trong lớp cát dưới chân dường như lắng dịu hơn khi bóng đen khổng lồ biến mất.",
            "Phía bên kia thung lũng, cánh rừng nấm xanh Warped Forest vẫn tỏa ra thứ ánh sáng bào tử dị thường đầy cảnh báo."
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
            "Tổ nấm khổng lồ tự sinh ra ý thức giữa rừng Warped Forest đổ sập xuống, từng đám bào tử độc xanh lam bay tán loạn rồi tiêu tan.",
            "Không còn thứ thực thể dị biến nào rình rập nuốt chửng những kẻ lạc bước dưới tán rừng nấm u tịch nữa.",
            "Toàn bộ các nhánh cự thú hung bạo nhất ẩn nấp dưới lòng Địa Ngục đến đây đã hoàn toàn bị bình định.",
            "Biển lửa phía dưới đã lặng — đã đến lúc hướng tầm nhìn lên chín tầng mây trắng của Thiên Giới."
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
            "Lớp vỏ đá ngàn năm của Slider nứt toác dưới những nhát cúp cuối cùng rồi vỡ vụn khắp hành lang Bronze Dungeon.",
            "Cánh cửa đầu tiên của thiên đường bỏ hoang The Aether mở ra, để lộ những hòn đảo xanh mướt trôi lơ lửng giữa biển mây vô tận.",
            "Không gian thanh bình đến mức như một giấc mơ, nhưng sự vắng bóng con người lại mang theo nỗi buồn của một kỷ nguyên đã lụi tàn.",
            "Trên tầng mây cao hơn, ngôi Đền Bạc trắng muốt của Nữ Hoàng Chiến Thần đang tỏa sáng lạnh lẽo trong nắng sớm."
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
            "Giữa đại điện ngập nắng của Silver Dungeon, Valkyrie Queen gác thương xuống rồi khẽ nghiêng đầu thừa nhận kết quả cuộc tỷ thí danh dự.",
            "Mười tấm huy chương chiến thắng đã đổi lấy một trận chiến công bằng đúng nghĩa — không oán hận, không thủ đoạn, chỉ có kỹ nghệ và niềm kiêu hãnh.",
            "Khi bóng dáng Nữ Hoàng Chiến Thần tan vào ánh sáng trắng, tầng mây quanh Đền Bạc trở nên trong trẻo hơn bao giờ hết.",
            "Phía xa chân trời, vầng hào quang nóng rực bao quanh Đền Vàng báo hiệu thử thách khắc nghiệt tiếp theo: Thần Mặt Trời Sun Spirit."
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
            "Quả cầu băng cuối cùng bị đánh bật xuyên thẳng qua lớp khiên lửa, khiến ngọn lửa vĩnh cửu trong hang đá Đền Vàng đột ngột lụi tàn.",
            "Sức nóng từng làm méo mó cả không khí dịu xuống thành sắc nắng chiều êm ả, chấm dứt cơn thịnh nộ kéo dài suốt nhiều thế kỷ của Sun Spirit.",
            "Bầu trời The Aether trở nên trong vắt lạ thường khi ba ngôi đền cổ xưa nhất của Thiên Giới đều đã khuất phục.",
            "Thế nhưng từ đỉnh Đền Bạch Kim xa xa, một tiếng ngân trầm sâu vẫn đang vọng qua biển mây trắng."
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
            "Vị vua cá voi mây khổng lồ khép đôi mắt mệt mỏi trên đỉnh Đền Bạch Kim, thân thể chậm rãi hóa thành làn sương trắng hòa vào biển mây.",
            "Tiếng ngân từng ru ngủ cả Thiên Giới thời hoàng kim nay chỉ còn là dư âm man mác tan dần theo làn gió cao.",
            "Ngay cả những sinh vật hiền hòa nhất từng thống trị bầu trời cũng không thoát khỏi sự méo mó kể từ ngày Ấn Tín vỡ tan.",
            "Chiếc la bàn cổ lại rung lên nhẹ nhàng, dẫn đường về phía một phòng thí nghiệm bỏ hoang bị phong kín suốt hàng trăm năm."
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
            "Cánh hoa đột biến khổng lồ héo rũ rồi gục xuống nền đá, chấm dứt luồng độc tố chết người lan tràn suốt hàng thế kỷ trong Sentry Laboratory.",
            "Những lọ dung dịch vỡ nát quanh căn phòng là bằng chứng cho thấy các cư dân Thiên Giới năm xưa từng tuyệt vọng tìm cách đảo ngược ngày tận thế.",
            "Thí nghiệm ấy đã thất bại, bị khóa kín trong bóng tối và để lại hậu quả cho những kẻ đến sau dọn dẹp.",
            "Ngoài cửa phòng thí nghiệm, những xoáy mây đen kịt tụ lại quanh Đền Đồng Thau — cơn cuồng phong bất tận đang chờ bị dập tắt."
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
            "Cơn cuồng phong từng hất tung mọi kẻ xâm nhập xuống vực mây sâu hun hút ngừng gào thét ngay khi con mắt cổ đại trên Đền Đồng Thau vỡ tan.",
            "Những cột gió xoáy xung quanh ngôi đền sụp đổ, trả lại bầu không khí tĩnh lặng cho tầng mây phía dưới.",
            "Hầu hết các đền đài cổ kính của The Aether nay đã hoàn toàn yên giấc, chỉ còn một thực thể tối thượng ngủ say trên tầng mây cao nhất.",
            "Giữa ánh cực quang lấp lánh phía chân trời, đôi cánh pha lê khổng lồ của Aether Dragon vừa chậm rãi chuyển mình."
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
            "Đôi cánh pha lê rực sáng ánh cực quang của Aether Dragon vỡ thành hàng vạn mảnh ánh sáng, chậm rãi trôi dạt khắp biển mây trắng xóa.",
            "Không còn tiếng gầm vang trời, không còn cơn bão cuồng nộ — khúc bi ca dài đằng đẵng của Thiên Giới The Aether cuối cùng đã khép lại trọn vẹn.",
            "Đứng trên hòn đảo cao nhất giữa bầu trời xanh trong vắt, tôi hiểu rõ vì sao thế giới bên dưới từng được truyền tụng đẹp đến nhường nào.",
            "Và chính hình ảnh ấy càng củng cố quyết tâm giành lại bầu trời xanh cho mặt đất đang chìm trong tro bụi phía dưới."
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
            "Từ biển lửa Nether đến chín tầng mây trắng The Aether, chúng tôi đã đi qua ranh giới giữa sự sống và cái chết.",
            "Cánh hoa Aether Lyra ép vào trang sổ của tôi vẫn còn tỏa sáng — như một lời hẹn cho ngày bình yên."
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
            "Giữa bầu trời không một ánh sao, cơ thể Ender Dragon — kẻ bị ba tầng bóng tối cường hóa đến mức kinh hoàng — vỡ tung thành muôn vàn tia sáng tím.",
            "Cả hòn đảo đá vàng bừng sáng trong vài giây rồi rơi vào sự tĩnh lặng rợn người, như thể hành trình sinh tử cuối cùng đã đi đến hồi kết.",
            "Thế nhưng ngay sau lưng ánh sáng ấy, ba vết nứt đỏ thẫm bất ngờ xé toạc nền trời đen của Hư Không.",
            "Ender Dragon chưa bao giờ là trùm cuối: nó chỉ là ổ khóa cuối cùng giữ Tam Đại Chiến Dịch không tràn ra ngoài — và chúng tôi vừa tự tay mở khóa nó.",
            "Chương IV Tiểu Thuyết đã mở khóa. Ba thế lực cổ xưa nhất đang đồng loạt thức tỉnh."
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
            "Lớp giáp tưởng chừng bất khả xâm phạm của Shelterer cuối cùng cũng nứt vỡ ngoài rìa những hòn đảo trơ trọi tận cùng Hư Không.",
            "Những viên đạn lơ lửng từng đẩy biết bao kẻ đi trước vào vực thẳm không đáy đồng loạt tắt lịm trên nền đá lạnh.",
            "Pháo đài sống canh giữ kho báu của The End đã ngã xuống, để lại căn hầm đá trôi nổi im lìm giữa khoảng không vô định.",
            "Từ xa ngoài đảo ngoài, bóng dáng cao lêu nghêu của một tòa tháp đổ nát dần hiện rõ trong màn ánh sáng tím mờ ảo."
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
            "Thực thể dị biến cao lêu nghêu đổ gục giữa đống đá End nứt toác, chấm dứt chuỗi chấn động khủng khiếp quanh tòa tháp cổ.",
            "Ánh sáng tím lạnh lẽo từng bao phủ lấy Chorusent dần tản ra rồi hòa vào nền trời không sao ngoài rìa thực tại.",
            "Tòa tháp đổ nát ngoài đảo xa trở lại vẻ hoang tàn im lìm vốn có sau hàng thế kỷ bị kẻ gác bóng tối chiếm giữ.",
            "Không xa phía trước, trên đỉnh tháp Shulker cao vút vẫn còn một chiếc rương nằm lặng lẽ đến mức bất thường."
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
            "Chiếc rương giả gầm lên một tiếng nghẹn ngào rồi vỡ tan tành, rải khắp đỉnh tháp vô số mảnh vỏ Shulker tím sẫm.",
            "Cái bẫy tử thần từng chờ nuốt chửng những kẻ thám hiểm tham lam ngoài đảo xa The End cuối cùng đã bị phá hủy hoàn toàn.",
            "Toàn bộ bí mật ẩn giấu ngoài rìa Hư Không đã được phơi bày, không còn mối đe dọa nào ẩn nấp sau lưng nữa.",
            "Đã đến lúc quay lại cánh cổng trở về thực tại và chính thức bước vào cuộc chiến đẫm máu nhất: Tam Đại Chiến Dịch."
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
            "Con rồng của Hư Không đã ngã xuống, nhưng bầu trời lại nứt toác những vết đỏ thẫm đáng sợ.",
            "Hồi kết giả dối vỡ tan — nhưng sáu người chúng tôi vẫn không ai chịu buông kiếm."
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
            "Thanh kiếm bốc lửa của Pyro Knight rơi xuống nền đá đen, ngọn lửa chưa từng tắt trong Blazing Fortress cuối cùng cũng lụi dần.",
            "Sức mạnh áp đảo của vị chiến thần đầu tiên cho thấy Tam Đại Chiến Dịch ở một đẳng cấp hoàn toàn khác so với mọi kẻ địch trước đây.",
            "Tàn lửa bay lên rồi tắt ngấm giữa đại sảnh hoang tàn, mở ra con đường tiếp theo trong chuỗi Tứ Đại Chiến Thần.",
            "Phía bên kia màn sương dày, một ngôi giáo đường đổ nát đang vang lên thứ thánh ca méo mó của High Priest."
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
            "Vị Đại Tư Tế sa ngã khuỵu xuống trước bệ thờ vỡ nát, dứt hẳn bài thánh ca điên loạn vang vọng suốt ngôi giáo đường hoang phế.",
            "Khi các vị thần rời bỏ thế giới, chính những kẻ sùng đạo nhất lại đánh mất lý trí và biến đức tin thành thứ bóng tối đáng sợ nhất.",
            "Ánh sáng mờ nhạt xuyên qua những ô cửa kính vỡ chiếu xuống căn phòng nay đã thực sự yên tĩnh.",
            "Phía trước chỉ còn hai chiến thần nữa: Thần Điện phủ đầy tro vàng của Sunleia đang chói lòa nơi chân trời."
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
            "Vầng hào quang gay gắt đến chói mắt trong Thần Điện Sunleia vỡ thành những dải bụi vàng nhẹ nhàng rơi xuống nền đá lạnh.",
            "Thánh Nữ Ánh Dương cuối cùng cũng buông bỏ chấp niệm muốn thiêu rụi mọi tội lỗi trên mặt đất bằng ngọn lửa phán xét tàn nhẫn.",
            "Ba trong bốn chiến thần cổ đại đã gục ngã, chỉ còn lại kẻ mạnh nhất đang đứng chờ giữa đống đổ nát của riêng mình.",
            "Kamath — Chiến Thần Tàn Tích, người nắm giữ ổ khóa đầu tiên dẫn tới cõi Ác Mộng Macabre."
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
            "Thanh kiếm nặng trịch của Kamath gãy làm đôi, vang lên một tiếng nổ trầm đục xuyên qua cả đống tàn tích cổ đại.",
            "Chiến thần mạnh nhất trong Tứ Đại Chiến Thần cuối cùng đã ngã xuống sau chuỗi trận chiến dài bào mòn tới tận giới hạn.",
            "Từ tầng mây xa xăm, một chuỗi xiềng xích vô hình vỡ tan thành bụi đỏ — ổ khóa thứ nhất ngăn cách cõi Ác Mộng Macabre đã mở!",
            "Chiến dịch thứ nhất khép lại trọn vẹn, rút ngắn thêm một bước trên con đường tiến tới cội nguồn của ngày tận thế."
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
            "Những lá bài ma thuật cuối cùng của Dame Fortuna bốc cháy thành tro tím rồi bay tán loạn theo cơn gió đêm.",
            "Nụ cười giễu cợt sau chiếc mặt nạ quý tộc tan biến — trên bàn cược đổi bằng chính mạng sống này, vận may cuối cùng đã nghiêng về phía chúng tôi.",
            "Hàng loạt cái bẫy và phép đổi vận của nữ thần cờ bạc chấm dứt hoàn toàn giữa khoảng đất trống tan hoang.",
            "Và khi chiếc Dusk Key lạnh buốt khẽ rung lên, một giai điệu u buồn khác lại báo hiệu cuộc chạm trán cuối cùng giữa đêm khuya."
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
            "Vũ điệu kiếm sắc lạnh của Rosalyne dừng hẳn dưới ánh trăng mờ, nhát chém cuối cùng tan thành làn sương bạc lặng lẽ rơi xuống cỏ.",
            "Khúc bi ca vang vọng suốt đêm sâu khép lại, để lại cảm giác lắng đọng nhiều hơn là niềm hân hoan chiến thắng.",
            "Không còn những lời mời gọi kỳ bí từ bóng tối nữa — toàn bộ các thực thể dị thường của Meet Your Fight đã yên giấc.",
            "Đêm trở lại vẻ tĩnh mịch vốn có trước khi chúng tôi quay về với chiến trường khốc liệt của Tam Đại Chiến Dịch."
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
            "Đôi tay xương trắng từng nắm chặt chuôi kiếm suốt hàng trăm năm rốt cuộc cũng buông lỏng trên nền phần mộ cổ.",
            "Từng là chiến binh bất bại của một kỷ nguyên đã mất, ông ta không mang dã tâm hủy diệt — chỉ bị lời nguyền ép cầm kiếm mãi không dừng.",
            "Chiến thắng trước Old Champion không mang lại sự nhẹ nhõm, mà chỉ khiến chúng tôi thấm thía nỗi cô độc của những anh hùng bị thời gian bỏ quên.",
            "Con đường của Bát Đại Cô Vương mới chỉ bắt đầu; phía trước là Thánh Đường Phục Sinh của vị hiệp sĩ không thể chết."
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
            "Returning Knight gục xuống giữa luồng sáng mờ nhạt lọt qua mái vòm đổ nát của Thánh Đường Phục Sinh.",
            "Lời thề bảo vệ nơi này mạnh đến mức ngay cả cái chết cũng không thể ngăn anh ta đứng dậy hết lần này đến lần khác.",
            "Nhát kiếm cuối cùng đã trao cho người gác đền trung thành ấy giấc ngủ yên bình mà anh ta đáng được hưởng từ hàng thế kỷ trước.",
            "Rời khỏi thánh đường hoang phế, dấu tích vị cô vương tiếp theo dẫn ngược xuống vương quốc tro lửa dưới lòng Địa Ngục."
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
            "Ngọn lửa cháy âm ỉ trên chiếc vương miện gãy của Decaying King tắt lịm, trả lại cho ngai vàng đổ nát dưới Nether sự yên tĩnh tuyệt đối.",
            "Mỗi nhát vung đại kiếm của vị vua bị nguyền đều mang sức nặng bi thương của cả một vương quốc đã lụi tàn trong biển lửa.",
            "Tên của ông được ghi lại vào cuốn Biên Niên Sử, để nơi tận cùng địa ngục này không hoàn toàn rơi vào quên lãng.",
            "Hành trình tiễn đưa Bát Đại Cô Vương tiếp tục hướng về tế đàn trăng cổ Old Moon Altar."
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
            "Fallen Icon vỡ thành hàng ngàn đốm sáng bạc trôi lững lờ quanh Old Moon Altar rồi tan biến vào bầu trời đêm.",
            "Từng là biểu tượng ánh trăng được muôn người tôn kính, nay lớp vỏ trống rỗng đầy đau đớn ấy cuối cùng đã được giải thoát.",
            "Tế đàn cổ trở nên yên ắng lạ thường, ánh bạc nhạt dần cho tới khi chỉ còn lại màu tro quen thuộc của thế giới.",
            "Từ nơi đây, dấu vết kỳ dị của huyền thoại thứ năm lại dẫn chúng tôi hướng về tán rừng sồi tối."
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
            "Giữa khu rừng sồi tối u tịch, sinh vật kỳ bí bậc nhất từng lưu truyền trong lời đồn cuối cùng cũng khuất phục sau màn giao tranh hỗn loạn.",
            "Giữa chuỗi ngày u ám nặng nề của hành trình tận thế, cuộc chạm trán kỳ quặc ấy giống như một khoảng lặng hiếm hoi khó tin.",
            "Khi tán rừng Dark Oak trở lại yên bình, năm trên tám cái tên trong danh sách Bát Đại Cô Vương đã khép lại.",
            "Nhưng khoảnh khắc viên Chaos Orb lạnh buốt được rút ra, bầu không khí lập tức trở nên nặng nề trước sự xuất hiện của Song Thần Nhật Nguyệt."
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
            "Luồng ánh sáng rực rỡ đến chói lòa của Day Stalker dịu dần rồi tan biến giữa nền trời hoàng hôn nhợt nhạt.",
            "Nửa ánh sáng của Song Thần Nhật Nguyệt không còn mang lại hơi ấm — chỉ còn sự phán xét lạnh lùng giáng xuống mọi sinh linh.",
            "Khi một nửa của cặp song thần ngã xuống, nguồn sức mạnh cộng hưởng chết chóc giữa hai thực thể cuối cùng đã bị phá vỡ.",
            "Giờ đây toàn bộ sự tập trung đổ dồn vào cái bóng song sinh còn lại đang rình rập giữa màn đêm đặc quánh."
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
            "Night Prowler tan vào bóng tối ngay sau người anh em song sinh của mình, trả lại sự yên ắng kỳ lạ cho cả đấu trường cháy xém.",
            "Ánh sáng và bóng đêm từng giằng xé nhau suốt nhiều thế kỷ cuối cùng cũng cùng nhau khép mắt dưới ánh chiều tà.",
            "Bảy vị cô vương đã được giải thoát — trước mắt chỉ còn duy nhất bệ đá đen Blackstone Pedestal và vị quân vương cuối cùng.",
            "Mảnh Shard of Uncertainty đã sẵn sàng đánh thức Chaos Monarch, kẻ nắm giữ ổ khóa thứ hai của cõi Ác Mộng."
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
            "Quân Vương Hỗn Mang cúi đầu đón nhận nhát kiếm cuối cùng rồi tan thành làn gió đen lướt qua nền đá lạnh.",
            "Cả tám vị vua cô độc của kỷ nguyên cũ rốt cuộc đều đã tìm thấy giấc ngủ yên bình không còn gươm giáo hay lời nguyền.",
            "Một tiếng vang trầm đục dội xuống từ tầng mây — ổ khóa thứ hai ngăn cách cõi Ác Mộng Macabre vừa vỡ tan thành từng mảnh!",
            "Chiến dịch thứ hai đã hoàn tất; giờ đây cánh cửa dẫn tới thế giới cuối cùng chỉ còn cách một bước chân nữa."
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
            "Tấm áo choàng hắc ám của Enchanter Merlin rách toạc, những vòng ma trận cổ pháp dưới sàn Thánh Đường Chthonic chao đảo dữ dội.",
            "Thế nhưng luồng ma lực tím sẫm thoát ra từ cơ thể bậc thầy cổ pháp không hề tan biến mà bắt đầu cuộn xoáy khắp mái vòm!",
            "Mối liên kết linh hồn giữa hai vị pháp sư bóng tối khiến cái chết của một người chỉ là bước khởi đầu cho một nghi thức nguy hiểm hơn.",
            "Toàn bộ đại điện rực sáng tia sét ma pháp khi Sorceress Circe vẫn đang đứng vững ở phía đối diện."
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
            "Sorceress Circe khuỵu xuống ngay gần nơi Merlin vừa ngã, và hai luồng ma lực cổ xưa lập tức bị hút chặt vào nhau!",
            "Cả mái vòm Thánh Đường Chthonic rung chuyển dữ dội khi những tảng đá nứt bị nhấc bổng lên giữa cơn lốc năng lượng tím rực.",
            "Sức mạnh của cả hai bậc thầy hắc ám không biến mất — chúng hòa làm một, tái sinh thành một tồn tại vượt xa giới hạn phép thuật thông thường.",
            "Giữa ánh chớp rực cháy phía trên biển dung nham, Đại Pháp Sư hợp thể Archmage Gundalf chính thức giáng lâm!"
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
            "Cây trượng cổ của Archmage Gundalf vỡ thành bụi sao sau cuộc đấu phép tưởng chừng đánh sập cả mái vòm Thánh Đường Chthonic.",
            "Đỉnh cao ma pháp kết tinh từ hai vị đại pháp sư cổ đại cuối cùng đã bị khuất phục trước ý chí kiên cường của sáu kẻ phàm trần.",
            "Ánh sáng ma trận tắt dần, trả lại cho thánh đường trên mây dung nham sự yên lặng nặng nề vốn có.",
            "Nhánh Terramity giờ chỉ còn một thử thách điên rồ cuối cùng trên mặt đất: giáng tia sét thứ hai xuống Super Sniffer để đánh thức Ultra Sniffer."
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
            "Cơn bão sét điên cuồng cuối cùng cũng tan rã khi siêu cổ thú Ultra Sniffer gục xuống nền đất cháy đen khét lẹt.",
            "Gần như ngay lập tức, Giai Đoạn 4 ập xuống — nhuộm cả bầu trời thành một lớp sương đỏ mỏng lạnh lẽo bao trùm đại lục.",
            "Và rồi ổ khóa thứ ba vỡ tan! Từ khoảng không phía trước, luồng ánh sáng đen thẫm tụ lại thành hình con dao tế lễ Sacrificial Dirk sắc lạnh.",
            "Chương V Tiểu Thuyết đã sẵn sàng. Chỉ một nhát rạch nhẹ vào không khí, cánh cửa dẫn tới cõi Ác Mộng Macabre sẽ mở ra."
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
            "Ba chiến dịch đẫm máu đã khép lại, và con dao tế lễ Sacrificial Dirk đã thành hình trong tay chúng tôi.",
            "Đêm cuối cùng bên ánh than hồng, tôi và Lyra đã đặt ra một lời hẹn giản dị cho ngày sau trận chiến cuối."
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
            "Thân thể thật của Morphegor bị xuyên thủng giữa tầng tầng lớp lớp phân thân giả tạo, khiến toàn bộ ảo ảnh vỡ vụn trong chớp mắt.",
            "Mặt đất mềm lạnh như thịt hóa đá của chiều không gian Macabre rung lên một hồi rồi trở lại vẻ im lìm ghê rợn vốn có.",
            "Chúa tể đầu tiên của cõi Ác Mộng đã ngã xuống, chứng minh rằng ngay cả tại vùng đất mục ruỗng này, lưỡi thép phàm trần vẫn có thể cắt đứt bóng tối.",
            "Nhưng sâu trong màn sương đỏ phía trước, bốn thực thể kinh hoàng hơn nữa vẫn đang chờ được đánh thức — khởi đầu bằng lãnh địa đẫm máu của Valamon."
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
            "Chiếc rìu đẫm máu của Valamon gãy làm đôi, kéo theo thân xác đồ sộ của gã đồ tể ác mộng đổ sập xuống vùng đất mục ruỗng.",
            "Mùi sắt gỉ đặc quánh từng bao trùm lấy khu vực dần tản đi theo những cơn gió lạnh rợn người của Macabre.",
            "Hai trong năm chúa tể cai quản cơn ác mộng đã bị tiêu diệt, nhưng mỗi trận chiến đều để lại những vết nứt sâu hơn trên giáp trụ và thể lực.",
            "Từ phía xa trong lớp sương dày, những lời kinh tụng rợn người của tu sĩ huyết nhục Gomoria bắt đầu vọng lại."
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
            "Gomoria tan biến giữa làn tro đỏ, chấm dứt chuỗi kinh tụng điên cuồng từng khiến không gian xung quanh đặc quánh nghẹt thở.",
            "Bức tường thứ ba của cõi Ác Mộng đã sụp đổ, nhưng bầu không khí của Macabre không hề nhẹ đi mà ngày càng đè nặng hơn.",
            "Chỉ còn lại hai thực thể hung bạo nhất, nắm giữ quyền năng trực tiếp chi phối bóng tối tràn ra thế giới bên ngoài.",
            "Phía trước là hai nỗi kinh hoàng thật sự của Macabre: Baal và Gargamaw."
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
            "Trái tim đen kịt của Baal ngừng đập sau một trận chiến dài như vô tận, đẩy cả sức chịu đựng lẫn ý chí chạm tới ranh giới cuối cùng.",
            "Vừa dứt hơi thở của tai họa bất động ấy, cả thế giới bên ngoài lập tức chìm vào bóng tối sâu nhất — Giai Đoạn Cuối chính thức giáng lâm!",
            "Mọi thế lực tà ác còn sót lại trên khắp các chiều không gian đều điên cuồng trỗi dậy như cảm nhận được ngày tàn đang đến gần.",
            "Giờ đây chỉ còn duy nhất Gargamaw — chúa tể hung bạo nhất Macabre — đứng chắn trước cánh cửa dẫn tới trận chiến cuối cùng."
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
            "Tiếng gào rung chuyển cả chiều không gian của Gargamaw tắt ngấm, khép lại triều đại của toàn bộ năm chúa tể cai quản cõi Ác Mộng.",
            "Sức ép của Giai Đoạn 5 tràn qua khiến bầu không khí lạnh ngắt, báo hiệu mọi chướng ngại ngăn đường đều đã bị quét sạch.",
            "Thế nhưng từ tro tàn của cả năm kẻ vừa ngã xuống, nỗi thống khổ và quyền năng của họ đang hòa quyện thành một thực thể tối thượng duy nhất: Dead Soul.",
            "Mọi con đường đều đã dẫn về khoảnh khắc này — hãy chế tạo Perturbation và chuẩn bị cho trận chiến sinh tử cuối cùng."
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
            "Quả chuông đồng đen khổng lồ của Bellemoth nứt vỡ rồi rơi ầm xuống hành lang đá đen dưới lòng Địa Ngục.",
            "Tiếng chuông từng triệu tập hàng loạt tín đồ cuồng tín của Giáo Phái Azazel cuối cùng đã im bặt mãi mãi.",
            "Những bóng áo choàng cuồng loạn tan rã giữa màn khói nhang và tro nóng, bỏ lại mê cung trống rỗng.",
            "Con đường tiến thẳng tới đài tưởng niệm của thủ lĩnh tối cao Azazel nay đã hoàn toàn rộng mở."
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
            "Cỗ chiến xa từng tự xưng mang ánh sáng tới Địa Ngục vỡ tung thành từng mảnh đá cháy đen giữa đài tưởng niệm đổ nát.",
            "Sức chống chịu kinh khủng của Azazel buộc cuộc chiến kéo dài đến mức cạn kiệt, trước khi ánh sáng giả tạo của hắn hoàn toàn vụt tắt.",
            "Giáo Phái Azazel chấm dứt từ đây — không còn kẻ cuồng tín nào có thể khuấy động thêm hỗn loạn từ phía sau lưng nữa.",
            "Ngoài kia chỉ còn duy nhất một thế lực ẩn giấu cuối cùng: cỗ máy chiến tranh cổ đại đang ngủ quên ngoài trạm không gian."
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
            "Lõi năng lượng chói lòa của The Obliterator phụt tắt giữa trạm không gian lạnh lẽo, dập tắt hoàn toàn hỏa lực từng đủ san phẳng cả một vùng đất.",
            "Di sản chiến tranh cuối cùng còn sót lại từ nền văn minh cổ xưa nay chỉ còn là khối thép nguội lạnh trôi lặng lẽ trên cao.",
            "Mọi thế lực ngầm và cạm bẫy cổ đại rải rác khắp các thế giới đều đã bị thanh trừ triệt để.",
            "Con đường tiến tới hồi kết của Biên Niên Sử Tro Tàn không còn bất kỳ trở ngại nào nữa."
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
            "Đòn đánh cuối cùng xuyên thủng trái tim đen tối của Dead Soul — một ánh chớp trắng xóa không tiếng động quét qua toàn bộ đấu trường.",
            "Thực thể tổng hợp sức mạnh và nỗi thống khổ của cả năm chúa tể ác mộng vỡ vụn thành hàng triệu hạt tro sáng, bay ngược lên bầu trời rồi tan biến hoàn toàn.",
            "Một sự im lặng sâu thẳm bao trùm lấy thế giới. Lần đầu tiên kể từ ngày Ấn Tín Bình Minh rạn vỡ, tuyết tro đã ngừng rơi.",
            "Phía chân trời đằng đông, tia nắng bình minh đầu tiên xuyên qua tầng mây xám dày đặc, chiếu xuống vùng đất cuối cùng đã giành lại được ngày mai.",
            "Hãy mở Chương VI Tiểu Thuyết ở cột Thư Viện để đọc trọn vẹn Lời Kết và nhận kỷ vật phá đảo!"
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
            "Các vị thần đã rời bỏ thế giới này từ rất lâu rồi. Chẳng có phép màu nào rơi xuống từ bầu trời cả.",
            "Nhưng không sao — vì chúng ta có nhau, và bình minh cuối cùng cũng đã trở lại."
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
        // Tự tính thời gian hiển thị theo độ dài câu (7.5s – 11.5s) để luôn đọc kịp thoải mái
        const lineSec = Math.max(7.5, Math.min(11.5, Math.round((4.5 + line.length * 0.048) * 10) / 10));
        server.scheduleInTicks(showTick, () => {
            const boxNbt = `{italic:1, size:1.45f, wrap:1, typewriter:1, slideup:1, slideoutdown:1, y:24.0f, color:"white"}`;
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
