# Spec: Quản lý thư viện sách câu lạc bộ

Người duyệt: Nguyễn Tiến Lộc · Trạng thái: đã duyệt

## User story

Là chị Ngọc (người phụ trách thư viện câu lạc bộ Đọc sách), mình muốn có một chương trình dòng lệnh để xem danh sách sách, ghi nhận mượn trả theo quy định câu lạc bộ, kiểm tra phiếu quá hạn và tìm nhanh sách theo tên hoặc tác giả không dấu, để quản lý sổ sách chính xác và trả lời ngay cho các bạn đọc còn hay hết sách.

## Các cách đã cân nhắc

- Lệnh tìm kiếm phần mở: gộp tìm theo cả tên sách và tên tác giả trong một lệnh duy nhất `search <từ khóa>`, chuẩn hóa bỏ dấu tiếng Việt (kể cả đ thành d) và không phân biệt hoa thường, giữ nguyên thứ tự sách trong dữ liệu và ghi rõ còn hay hết bản.
- Đã bỏ phương án tách hai lệnh riêng theo tên và theo tác giả hoặc thêm phân trang/sắp xếp vì thư viện chỉ có ít đầu sách và chị Ngọc cần gõ một từ khóa là ra ngay.

## Tiêu chí chấp nhận

1. Lệnh xem danh sách sách `node scripts/try.js books` → in đủ 8 dòng theo thứ tự dữ liệu từ `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` tới `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Lệnh mượn sách hợp lệ `node scripts/try.js borrow S03 BD05` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Lệnh mượn nhận mã viết thường và cập nhật số bản còn `node scripts/try.js borrow s03 bd05 + books` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. Lệnh mượn thiếu tham số `node scripts/try.js borrow S01` → in `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
5. Lệnh mượn với mã sách không tồn tại (giữ nguyên chữ gõ đã bỏ khoảng trắng hai đầu) `node scripts/try.js borrow s99 BD01` → in `Không có sách s99` → mã thoát 1.
6. Lệnh mượn với mã bạn đọc không tồn tại `node scripts/try.js borrow S01 bd09` → in `Không có bạn đọc bd09` → mã thoát 1.
7. Lệnh mượn khi bạn đọc đang có phiếu quá hạn (ưu tiên kiểm tra trước khi kiểm tra sách hết bản) `node scripts/try.js borrow S02 BD04` → in `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
8. Lệnh mượn khi bạn đọc đã giữ đủ 3 cuốn chưa trả (ưu tiên kiểm tra trước khi kiểm tra sách hết bản) `node scripts/try.js borrow S02 BD03` → in `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
9. Lệnh mượn khi sách đã hết bản `node scripts/try.js borrow S02 BD05` → in `Sách S02 đã hết bản` → mã thoát 1.
10. Khi lệnh mượn báo lỗi thì dữ liệu không thay đổi `node scripts/try.js borrow S02 BD05 + books` → in `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` → mã thoát 0.
11. Lệnh trả sách đúng hạn nhận mã viết thường `node scripts/try.js return pm004` → in `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
12. Lệnh trả phiếu có hạn trả đúng ngày hôm nay chưa bị tính trễ `node scripts/try.js return PM008` → in `Đã trả phiếu PM008: S01 của BD05` → mã thoát 0.
13. Lệnh trả sách trễ hạn `node scripts/try.js return PM003` → in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
14. Lệnh trả thiếu mã phiếu `node scripts/try.js return` → in `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
15. Lệnh trả với mã phiếu không tồn tại `node scripts/try.js return PM999` → in `Không có phiếu PM999` → mã thoát 1.
16. Lệnh trả với phiếu đã trả trước đó `node scripts/try.js return PM001` → in `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
17. Lệnh xem phiếu quá hạn sắp xếp hạn sớm trước `node scripts/try.js overdue` → in `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
18. Lệnh xem phiếu quá hạn khi đã trả hết phiếu trễ `node scripts/try.js return PM003 + return PM009 + overdue` → in `Không có phiếu quá hạn` → mã thoát 0.
19. Lệnh tìm sách theo chủ đề trong tên sách không dấu và chữ thường `node scripts/try.js search mang` → in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
20. Lệnh tìm sách theo tên tác giả không dấu và báo rõ hết bản khi số bản còn bằng 0 `node scripts/try.js search phuong` → in `S07 | Thiết kế giao diện web | Hoàng Mai Phương | hết (0/1)` → mã thoát 0.
21. Lệnh tìm sách theo tên tác giả có chữ đ không dấu `node scripts/try.js search do` → in `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` → mã thoát 0.
22. Lệnh tìm sách khi không có đầu sách nào khớp từ khóa `node scripts/try.js search python` → in `Không tìm thấy sách phù hợp với "python"` → mã thoát 0.
23. Lệnh tìm sách thiếu từ khóa `node scripts/try.js search` → in `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.
24. Lệnh không tồn tại in khối cách dùng có cả lệnh tìm kiếm mới `node scripts/try.js delete-all` → in `Cách dùng:` và `search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Thêm sách mới, sửa thông tin sách, thêm bạn đọc mới hoặc xóa bản ghi (chị Ngọc tự sửa tệp JSON khi cần).
- Phân trang kết quả, sắp xếp theo nhiều tiêu chí, hoặc tìm kiếm bằng biểu thức chính quy.
- Gia hạn hạn trả phiếu mượn, đặt giữ trước sách, hoặc gửi thông báo tự động qua email/tin nhắn.
- Giao diện web hoặc chuyển sang cơ sở dữ liệu ngoài các tệp JSON hiện có.
