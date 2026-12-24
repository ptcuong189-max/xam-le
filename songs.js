// Kho bài hát Karaoke tuyển chọn (Nhạc Việt & Quốc tế dễ hát, cháy phòng)
// tone: 'nam' | 'nu' | 'all'

export const GENRES = [
  { id: 'all', label: 'Tất cả', emoji: '🎵' },
  { id: 'quay', label: 'Nhạc Quẩy', emoji: '🔥' },
  { id: 'ballad', label: 'Ballad / Trẻ', emoji: '💔' },
  { id: 'huyenthoai', label: '8x-9x Huyền Thoại', emoji: '👑' },
  { id: 'bolero', label: 'Bolero / Trữ Tình', emoji: '🎙️' },
  { id: 'songca', label: 'Song Ca / Cả Bàn', emoji: '👫' },
  { id: 'rap', label: 'Rap / Gen Z', emoji: '⚡' },
  { id: 'usuk', label: 'US-UK / Quốc Tế', emoji: '🌍' },
  { id: 'custom', label: 'Tự thêm', emoji: '⭐' },
];

export const TONES = [
  { id: 'all', label: 'Mọi giọng' },
  { id: 'nam', label: 'Giọng Nam' },
  { id: 'nu', label: 'Giọng Nữ' },
  { id: 'both', label: 'Nam/Nữ đều hợp' },
];

export const FUN_CHALLENGES = [
  'Đứng lên cầm mic biểu diễn như liveshow 🎤',
  'Cụng ly với người bên cạnh trước khi vào điệp khúc 🍻',
  'Hát đúng tone gốc, cấm hạ tone! 🔥',
  'Kéo thêm 1 người bất kỳ hát bè đoạn điệp khúc 👯',
  'Thả tim vào camera của hội bạn trong 5 giây ❤️',
  'Hát đoạn điệp khúc bằng giọng siêu tình cảm 🥺',
  'Vỗ tay bắt nhịp cho cả bàn hát cùng 👏',
  'Nhắm mắt hát 2 câu đầu tiên (nhưng đừng quên lời!) 😎',
  'Vừa hát vừa nhún nhảy theo beat suốt bài 🕺',
  'Tặng bài hát này kèm 1 câu chúc cho 1 người trong phòng 🥂',
  'Cả bàn bật đèn flash điện thoại cổ vũ cho ca sĩ ✨',
  'Đổi phong cách: hát thật sung dù là bài buồn 😂',
];

export const DEFAULT_SONGS = [
  // 🔥 NHẠC QUẨY / REMIX / SÔI ĐỘNG
  { id: 'q01', title: 'Em Của Ngày Hôm Qua', artist: 'Sơn Tùng M-TP', genre: 'quay', tone: 'nam', duet: false, hot: true },
  { id: 'q02', title: 'Cơn Mưa Ngang Qua', artist: 'Sơn Tùng M-TP', genre: 'quay', tone: 'nam', duet: false, hot: true },
  { id: 'q03', title: 'Nơi Này Có Anh', artist: 'Sơn Tùng M-TP', genre: 'quay', tone: 'nam', duet: false, hot: true },
  { id: 'q04', title: 'Hãy Trao Cho Anh', artist: 'Sơn Tùng M-TP', genre: 'quay', tone: 'nam', duet: false, hot: true },
  { id: 'q05', title: 'Lạc Trôi', artist: 'Sơn Tùng M-TP', genre: 'quay', tone: 'nam', duet: false, hot: false },
  { id: 'q06', title: 'See Tình', artist: 'Hoàng Thùy Linh', genre: 'quay', tone: 'nu', duet: false, hot: true },
  { id: 'q07', title: 'Để Mị Nói Cho Mà Nghe', artist: 'Hoàng Thùy Linh', genre: 'quay', tone: 'nu', duet: false, hot: true },
  { id: 'q08', title: 'Bo Xì Bo', artist: 'Hoàng Thùy Linh', genre: 'quay', tone: 'nu', duet: false, hot: false },
  { id: 'q09', title: 'Bùa Yêu', artist: 'Bích Phương', genre: 'quay', tone: 'nu', duet: false, hot: true },
  { id: 'q10', title: 'Đi Đu Đưa Đi', artist: 'Bích Phương', genre: 'quay', tone: 'nu', duet: false, hot: true },
  { id: 'q11', title: 'Bên Trên Tầng Lầu', artist: 'Tăng Duy Tân', genre: 'quay', tone: 'both', duet: false, hot: true },
  { id: 'q12', title: 'Cắt Đôi Nỗi Sầu', artist: 'Tăng Duy Tân', genre: 'quay', tone: 'both', duet: false, hot: true },
  { id: 'q13', title: 'Tái Sinh', artist: 'Tùng Dương', genre: 'quay', tone: 'nam', duet: false, hot: true },
  { id: 'q14', title: 'Mất Kết Nối', artist: 'Dương Domic', genre: 'quay', tone: 'nam', duet: false, hot: true },
  { id: 'q15', title: 'Waiting For You', artist: 'MONO', genre: 'quay', tone: 'nam', duet: false, hot: true },
  { id: 'q16', title: 'Anh Thanh Niên', artist: 'HuyR', genre: 'quay', tone: 'nam', duet: false, hot: false },
  { id: 'q17', title: 'Cô Thắm Không Về', artist: 'Phát Hồ', genre: 'quay', tone: 'nam', duet: false, hot: false },
  { id: 'q18', title: 'Yêu Là Cưới', artist: 'Phát Hồ', genre: 'quay', tone: 'both', duet: true, hot: true },
  { id: 'q19', title: 'Hai Phút Hơn', artist: 'Pháo', genre: 'quay', tone: 'nu', duet: false, hot: true },
  { id: 'q20', title: 'Bay', artist: 'Thu Minh', genre: 'quay', tone: 'nu', duet: false, hot: true },
  { id: 'q21', title: 'Đường Cong', artist: 'Thu Minh', genre: 'quay', tone: 'nu', duet: false, hot: false },
  { id: 'q22', title: 'Ngày Mai (Vũ Điệu Cồng Chiêng)', artist: 'Tóc Tiên', genre: 'quay', tone: 'nu', duet: false, hot: true },
  { id: 'q23', title: 'Trống Cơm', artist: 'Nhà Sao Sáng (ATVNCG)', genre: 'quay', tone: 'both', duet: true, hot: true },
  { id: 'q24', title: 'Người Âm Phủ', artist: 'OSAD', genre: 'quay', tone: 'nam', duet: false, hot: false },
  { id: 'q25', title: 'Bắc Bling', artist: 'Hòa Minzy', genre: 'quay', tone: 'nu', duet: false, hot: true },

  // 💔 BALLAD / NHẠC TRẺ QUỐC DÂN
  { id: 'b01', title: 'Nàng Thơ', artist: 'Hoàng Dũng', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b02', title: 'Tháng Tư Là Lời Nói Dối Của Em', artist: 'Hà Anh Tuấn', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b03', title: 'Xuân Thì', artist: 'Hà Anh Tuấn', genre: 'ballad', tone: 'nam', duet: false, hot: false },
  { id: 'b04', title: 'Ai Chung Tình Được Mãi', artist: 'Đinh Tùng Huy', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b05', title: 'Rời Bỏ', artist: 'Hòa Minzy', genre: 'ballad', tone: 'nu', duet: false, hot: true },
  { id: 'b06', title: 'Không Thể Cùng Nhau Suốt Kiếp', artist: 'Hòa Minzy', genre: 'ballad', tone: 'nu', duet: false, hot: false },
  { id: 'b07', title: 'Một Bước Yêu Vạn Dặm Đau', artist: 'Mr. Siro', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b08', title: 'Lắng Nghe Nước Mắt', artist: 'Mr. Siro', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b09', title: 'Dưới Những Cơn Mưa', artist: 'Mr. Siro', genre: 'ballad', tone: 'nam', duet: false, hot: false },
  { id: 'b10', title: 'Em Gái Mưa', artist: 'Hương Tràm', genre: 'ballad', tone: 'nu', duet: false, hot: true },
  { id: 'b11', title: 'Duyên Mình Lỡ', artist: 'Hương Tràm', genre: 'ballad', tone: 'nu', duet: false, hot: false },
  { id: 'b12', title: 'Sau Tất Cả', artist: 'Erik', genre: 'ballad', tone: 'both', duet: false, hot: true },
  { id: 'b13', title: 'Chạm Đáy Nỗi Đau', artist: 'Erik', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b14', title: 'Hơn Cả Yêu', artist: 'Đức Phúc', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b15', title: 'Ánh Nắng Của Anh', artist: 'Đức Phúc', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b16', title: 'Hết Thương Cạn Nhớ', artist: 'Đức Phúc', genre: 'ballad', tone: 'nam', duet: false, hot: false },
  { id: 'b17', title: 'Ngày Đầu Tiên', artist: 'Đức Phúc', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b18', title: 'Phía Sau Một Cô Gái', artist: 'Soobin Hoàng Sơn', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b19', title: 'Xin Đừng Lặng Im', artist: 'Soobin Hoàng Sơn', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b20', title: 'Tháng Năm', artist: 'Soobin', genre: 'ballad', tone: 'nam', duet: false, hot: false },
  { id: 'b21', title: 'Có Chàng Trai Viết Lên Cây', artist: 'Phan Mạnh Quỳnh', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b22', title: 'Vợ Người Ta', artist: 'Phan Mạnh Quỳnh', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b23', title: 'Sau Lời Từ Khước', artist: 'Phan Mạnh Quỳnh', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b24', title: 'Hoa Nở Không Màu', artist: 'Hoài Lâm', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b25', title: 'Buồn Làm Chi Em Ơi', artist: 'Hoài Lâm', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b26', title: 'Như Những Phút Ban Đầu', artist: 'Hoài Lâm', genre: 'ballad', tone: 'nam', duet: false, hot: false },
  { id: 'b27', title: '1 Phút', artist: 'Andiez', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b28', title: 'Suýt Nữa Thì', artist: 'Andiez', genre: 'ballad', tone: 'nam', duet: false, hot: false },
  { id: 'b29', title: 'Bông Hoa Đẹp Nhất', artist: 'Quân A.P', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b30', title: 'Ai Là Người Thương Em', artist: 'Quân A.P', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b31', title: 'Lạ Lùng', artist: 'Vũ.', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b32', title: 'Bước Qua Nhau', artist: 'Vũ.', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b33', title: 'Bước Qua Mùa Cô Đơn', artist: 'Vũ.', genre: 'ballad', tone: 'nam', duet: false, hot: false },
  { id: 'b34', title: 'Những Lời Hứa Bỏ Quên', artist: 'Vũ.', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b35', title: 'Trên Tình Bạn Dưới Tình Yêu', artist: 'Min', genre: 'ballad', tone: 'nu', duet: false, hot: true },
  { id: 'b36', title: 'Có Em Chờ', artist: 'Min', genre: 'ballad', tone: 'nu', duet: false, hot: true },
  { id: 'b37', title: 'Đừng Làm Trái Tim Anh Đau', artist: 'Sơn Tùng M-TP', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b38', title: 'Chúng Ta Của Hiện Tại', artist: 'Sơn Tùng M-TP', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b39', title: 'Chạm Khẽ Tim Anh Một Chút Thôi', artist: 'Noo Phước Thịnh', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b40', title: 'Ngày Chưa Giông Bão', artist: 'Bùi Lan Hương', genre: 'ballad', tone: 'nu', duet: false, hot: true },
  { id: 'b41', title: 'Rồi Ta Sẽ Ngắm Pháo Hoa Cùng Nhau', artist: 'O.lew', genre: 'ballad', tone: 'nu', duet: false, hot: true },
  { id: 'b42', title: 'Gửi Anh Xa Nhớ', artist: 'Bích Phương', genre: 'ballad', tone: 'nu', duet: false, hot: false },
  { id: 'b43', title: 'Lệ Lưu Ly', artist: 'Vũ Phụng Tiên', genre: 'ballad', tone: 'nu', duet: false, hot: true },
  { id: 'b44', title: 'Nơi Tình Yêu Bắt Đầu', artist: 'Bùi Anh Tuấn', genre: 'ballad', tone: 'nam', duet: false, hot: true },
  { id: 'b45', title: 'Yêu Lại Từ Đầu', artist: 'Khắc Việt', genre: 'ballad', tone: 'nam', duet: false, hot: true },

  // 👑 8X - 9X HUYỀN THOẠI
  { id: 'h01', title: 'Kiếp Đỏ Đen', artist: 'Duy Mạnh', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h02', title: 'Hãy Về Đây Bên Anh', artist: 'Duy Mạnh', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h03', title: 'Tình Em Là Đại Dương', artist: 'Duy Mạnh', genre: 'huyenthoai', tone: 'nam', duet: false, hot: false },
  { id: 'h04', title: 'Chiếc Khăn Gió Ấm', artist: 'Khánh Phương', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h05', title: 'Công Chúa Bong Bóng', artist: 'Bảo Thy', genre: 'huyenthoai', tone: 'nu', duet: false, hot: true },
  { id: 'h06', title: 'Khóc', artist: 'Đông Nhi', genre: 'huyenthoai', tone: 'nu', duet: false, hot: true },
  { id: 'h07', title: 'Bối Rối', artist: 'Đông Nhi', genre: 'huyenthoai', tone: 'nu', duet: false, hot: false },
  { id: 'h08', title: 'Con Đường Mưa', artist: 'Cao Thái Sơn', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h09', title: 'Tình Đơn Phương', artist: 'Lam Trường', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h10', title: 'Tình Thôi Xót Xa', artist: 'Lam Trường', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h11', title: 'Ước Gì', artist: 'Mỹ Tâm', genre: 'huyenthoai', tone: 'nu', duet: false, hot: true },
  { id: 'h12', title: 'Họa Mi Tóc Nâu', artist: 'Mỹ Tâm', genre: 'huyenthoai', tone: 'nu', duet: false, hot: true },
  { id: 'h13', title: 'Người Hãy Quên Em Đi', artist: 'Mỹ Tâm', genre: 'huyenthoai', tone: 'nu', duet: false, hot: true },
  { id: 'h14', title: 'Tìm Lại Bầu Trời', artist: 'Tuấn Hưng', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h15', title: 'Nắm Lấy Tay Anh', artist: 'Tuấn Hưng', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h16', title: 'Cầu Vồng Khuyết', artist: 'Tuấn Hưng', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h17', title: 'Dĩ Vãng Cuộc Tình', artist: 'Tuấn Hưng', genre: 'huyenthoai', tone: 'nam', duet: false, hot: false },
  { id: 'h18', title: 'Chân Tình', artist: 'Vân Trường', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h19', title: 'Mắt Nai Cha Cha Cha', artist: 'Hồng Ngọc', genre: 'huyenthoai', tone: 'nu', duet: false, hot: true },
  { id: 'h20', title: 'Thà Rằng Như Thế', artist: 'Ưng Hoàng Phúc', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h21', title: 'Người Ta Nói', artist: 'Ưng Hoàng Phúc', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h22', title: 'Bức Thư Tình Đầu Tiên', artist: 'Tấn Minh', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h23', title: 'Đôi Mắt', artist: 'Wanbi Tuấn Anh', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h24', title: 'Xe Đạp', artist: 'Thùy Chi & M4U', genre: 'huyenthoai', tone: 'both', duet: true, hot: true },
  { id: 'h25', title: 'Giấc Mơ Trưa', artist: 'Thùy Chi', genre: 'huyenthoai', tone: 'nu', duet: false, hot: false },
  { id: 'h26', title: 'Trái Tim Bên Lề', artist: 'Bằng Kiều', genre: 'huyenthoai', tone: 'nam', duet: false, hot: true },
  { id: 'h27', title: 'Đêm Trăng Tình Yêu', artist: 'GMC', genre: 'huyenthoai', tone: 'both', duet: true, hot: false },

  // 🎙️ BOLERO / TRỮ TÌNH
  { id: 'l01', title: 'Duyên Phận', artist: 'Như Quỳnh', genre: 'bolero', tone: 'nu', duet: false, hot: true },
  { id: 'l02', title: 'Vùng Lá Me Bay', artist: 'Như Quỳnh', genre: 'bolero', tone: 'nu', duet: false, hot: true },
  { id: 'l03', title: 'Người Tình Mùa Đông', artist: 'Như Quỳnh', genre: 'bolero', tone: 'nu', duet: false, hot: true },
  { id: 'l04', title: 'Về Đâu Mái Tóc Người Thương', artist: 'Quang Lê', genre: 'bolero', tone: 'nam', duet: false, hot: true },
  { id: 'l05', title: 'Đập Vỡ Cây Đàn', artist: 'Quang Lê', genre: 'bolero', tone: 'nam', duet: false, hot: true },
  { id: 'l06', title: 'Đắp Mộ Cuộc Tình', artist: 'Đan Nguyên', genre: 'bolero', tone: 'nam', duet: false, hot: true },
  { id: 'l07', title: 'Thành Phố Buồn', artist: 'Chế Linh', genre: 'bolero', tone: 'nam', duet: false, hot: true },
  { id: 'l08', title: 'Đêm Buồn Tỉnh Lẻ', artist: 'Đan Nguyên', genre: 'bolero', tone: 'nam', duet: false, hot: false },
  { id: 'l09', title: 'Giã Từ', artist: 'Đàm Vĩnh Hưng', genre: 'bolero', tone: 'nam', duet: false, hot: true },
  { id: 'l10', title: 'Say Tình', artist: 'Đàm Vĩnh Hưng', genre: 'bolero', tone: 'nam', duet: false, hot: true },
  { id: 'l11', title: 'Biển Tình', artist: 'Đàm Vĩnh Hưng', genre: 'bolero', tone: 'both', duet: false, hot: true },
  { id: 'l12', title: 'Nỗi Buồn Hoa Phượng', artist: 'Phi Nhung', genre: 'bolero', tone: 'nu', duet: false, hot: true },
  { id: 'l13', title: 'Bông Điên Điển', artist: 'Phi Nhung', genre: 'bolero', tone: 'nu', duet: false, hot: false },
  { id: 'l14', title: 'Đêm Tâm Sự', artist: 'Lệ Quyên', genre: 'bolero', tone: 'nu', duet: false, hot: true },
  { id: 'l15', title: 'Giấc Mơ Có Thật', artist: 'Lệ Quyên', genre: 'bolero', tone: 'nu', duet: false, hot: true },
  { id: 'l16', title: 'Đoạn Tuyệt', artist: 'Lệ Quyên', genre: 'bolero', tone: 'nu', duet: false, hot: false },
  { id: 'l17', title: 'Xin Gọi Nhau Là Cố Nhân', artist: 'Quang Lê', genre: 'bolero', tone: 'nam', duet: false, hot: true },
  { id: 'l18', title: 'Áo Mới Cà Mau', artist: 'Phi Nhung', genre: 'bolero', tone: 'nu', duet: false, hot: false },
  { id: 'l19', title: 'Cỏ Úa', artist: 'Đan Nguyên', genre: 'bolero', tone: 'nam', duet: false, hot: false },
  { id: 'l20', title: 'Trả Lại Thời Gian', artist: 'Lệ Quyên', genre: 'bolero', tone: 'nu', duet: false, hot: false },

  // 👫 SONG CA / TỐP CA / CẢ BÀN
  { id: 's01', title: 'Cơn Mưa Tình Yêu', artist: 'Hà Anh Tuấn & Phương Linh', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's02', title: 'Vầng Trăng Khóc', artist: 'Nhật Tinh Anh & Khánh Ngọc', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's03', title: 'Sầu Tím Thiệp Hồng', artist: 'Quang Lê & Lệ Quyên', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's04', title: 'Ngôi Nhà Hoa Hồng', artist: 'Quang Vinh & Bảo Thy', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's05', title: 'Bật Tình Yêu Lên', artist: 'Tăng Duy Tân & Hòa Minzy', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's06', title: 'Ghen', artist: 'Erik & Min', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's07', title: 'Mượn Rượu Tỏ Tình', artist: 'BigDaddy & Emily', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's08', title: 'Đi Về Nhà', artist: 'Đen Vâu & JustaTee', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's09', title: 'Bài Này Chill Phết', artist: 'Đen Vâu & Min', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's10', title: 'Đưa Nhau Đi Trốn', artist: 'Đen Vâu & Linh Cáo', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's11', title: 'Lối Nhỏ', artist: 'Đen Vâu & Phương Anh Đào', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's12', title: 'Vùng Trời Bình Yên', artist: 'Hồng Ngọc & Đàm Vĩnh Hưng', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's13', title: 'Gác Lại Âu Lo', artist: 'Da LAB & Miu Lê', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's14', title: 'Một Nhà', artist: 'Da LAB', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's15', title: 'Thanh Xuân', artist: 'Da LAB', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's16', title: 'Thức Giấc', artist: 'Da LAB', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's17', title: 'Nối Vòng Tay Lớn', artist: 'Trịnh Công Sơn (Cả bàn)', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's18', title: '60 Năm Cuộc Đời', artist: 'Y Vân (Cả bàn)', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's19', title: 'Đường Đến Ngày Vinh Quang', artist: 'Bức Tường (Cả bàn)', genre: 'songca', tone: 'both', duet: true, hot: true },
  { id: 's20', title: 'Tâm Hồn Của Đá', artist: 'Bức Tường', genre: 'songca', tone: 'nam', duet: true, hot: false },
  { id: 's21', title: 'Em Về Tinh Khôi', artist: 'Trần Thu Hà & Bằng Kiều', genre: 'songca', tone: 'both', duet: true, hot: false },
  { id: 's22', title: 'Phép Màu', artist: 'MAYDAYs', genre: 'songca', tone: 'both', duet: true, hot: true },

  // ⚡ RAP / INDIE / GEN Z
  { id: 'r01', title: 'Mang Tiền Về Cho Mẹ', artist: 'Đen Vâu', genre: 'rap', tone: 'both', duet: true, hot: true },
  { id: 'r02', title: 'Trốn Tìm', artist: 'Đen Vâu', genre: 'rap', tone: 'both', duet: true, hot: true },
  { id: 'r03', title: 'Nấu Ăn Cho Em', artist: 'Đen Vâu', genre: 'rap', tone: 'both', duet: true, hot: true },
  { id: 'r04', title: 'Ngủ Một Mình', artist: 'HIEUTHUHAI', genre: 'rap', tone: 'nam', duet: false, hot: true },
  { id: 'r05', title: 'Không Thể Say', artist: 'HIEUTHUHAI', genre: 'rap', tone: 'nam', duet: false, hot: true },
  { id: 'r06', title: 'Exit Sign', artist: 'HIEUTHUHAI', genre: 'rap', tone: 'nam', duet: false, hot: true },
  { id: 'r07', title: 'Chìm Sâu', artist: 'MCK', genre: 'rap', tone: 'nam', duet: false, hot: true },
  { id: 'r08', title: 'Tại Vì Sao', artist: 'MCK', genre: 'rap', tone: 'nam', duet: false, hot: true },
  { id: 'r09', title: 'Có Chắc Yêu Là Đây', artist: 'Sơn Tùng M-TP', genre: 'rap', tone: 'nam', duet: false, hot: true },
  { id: 'r10', title: 'Muộn Rồi Mà Sao Còn', artist: 'Sơn Tùng M-TP', genre: 'rap', tone: 'nam', duet: false, hot: true },
  { id: 'r11', title: 'Simple Love', artist: 'Obito & Seachains', genre: 'rap', tone: 'nam', duet: true, hot: true },
  { id: 'r12', title: 'Em Dạo Này', artist: 'Ngọt', genre: 'rap', tone: 'both', duet: false, hot: true },
  { id: 'r13', title: 'Lần Cuối', artist: 'Ngọt', genre: 'rap', tone: 'nam', duet: false, hot: true },
  { id: 'r14', title: 'Từng Quen', artist: 'Wren Evans', genre: 'rap', tone: 'nam', duet: false, hot: true },
  { id: 'r15', title: 'Già Cùng Nhau Là Được', artist: 'Tùng TeA', genre: 'rap', tone: 'both', duet: true, hot: false },

  // 🌍 US-UK / QUỐC TẾ
  { id: 'u01', title: 'My Love', artist: 'Westlife', genre: 'usuk', tone: 'nam', duet: false, hot: true },
  { id: 'u02', title: 'Until You', artist: 'Shayne Ward', genre: 'usuk', tone: 'nam', duet: false, hot: true },
  { id: 'u03', title: 'Take Me To Your Heart', artist: 'Michael Learns To Rock', genre: 'usuk', tone: 'both', duet: false, hot: true },
  { id: 'u04', title: "Nothing's Gonna Change My Love For You", artist: 'Westlife', genre: 'usuk', tone: 'both', duet: false, hot: true },
  { id: 'u05', title: 'Perfect', artist: 'Ed Sheeran', genre: 'usuk', tone: 'both', duet: false, hot: true },
  { id: 'u06', title: 'See You Again', artist: 'Wiz Khalifa & Charlie Puth', genre: 'usuk', tone: 'both', duet: true, hot: true },
  { id: 'u07', title: "We Don't Talk Anymore", artist: 'Charlie Puth & Selena Gomez', genre: 'usuk', tone: 'both', duet: true, hot: true },
  { id: 'u08', title: 'Someone Like You', artist: 'Adele', genre: 'usuk', tone: 'nu', duet: false, hot: true },
  { id: 'u09', title: 'Shallow', artist: 'Lady Gaga & Bradley Cooper', genre: 'usuk', tone: 'both', duet: true, hot: true },
  { id: 'u10', title: 'Die With A Smile', artist: 'Lady Gaga & Bruno Mars', genre: 'usuk', tone: 'both', duet: true, hot: true },
  { id: 'u11', title: 'APT.', artist: 'ROSÉ & Bruno Mars', genre: 'usuk', tone: 'both', duet: true, hot: true },
  { id: 'u12', title: 'Lemon Tree', artist: 'Fools Garden', genre: 'usuk', tone: 'both', duet: false, hot: true },
  { id: 'u13', title: 'Proud Of You', artist: 'Fiona Fung', genre: 'usuk', tone: 'nu', duet: false, hot: true },
  { id: 'u14', title: 'Hotel California', artist: 'Eagles', genre: 'usuk', tone: 'nam', duet: false, hot: false },
];

export function normalizeVietnamese(str) {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .trim();
}

export function getGenreInfo(genreId) {
  return GENRES.find((g) => g.id === genreId) || { id: genreId, label: genreId, emoji: '🎵' };
}

export function getToneLabel(tone) {
  if (tone === 'nam') return 'Nam';
  if (tone === 'nu') return 'Nữ';
  return 'Mọi giọng';
}

export function getYouTubeKaraokeUrl(song) {
  const q = `${song.title} ${song.artist || ''} karaoke`.trim();
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
}
