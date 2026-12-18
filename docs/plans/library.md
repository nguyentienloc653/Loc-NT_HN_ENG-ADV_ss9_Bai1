# Plan: Triển khai ứng dụng quản lý thư viện sách

**Spec:** `docs/specs/library.md`

### Task 1: Tạo module tiện ích chuẩn hóa và cập nhật khung điều phối
**Files:**
- Create: `src/helpers.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `src/app.js` (`USAGE`)
- Produces: `src/helpers.js` (`normalizeCode`, `stripAccents`, `availableCopies`, `activeLoansOfReader`, `hasOverdueLoan`, `nextLoanCode`), `src/app.js` (`USAGE`, `run`)

**Các bước:**
1. Tạo `src/helpers.js` chứa các hàm thuần: `normalizeCode(text)` cắt khoảng trắng 2 đầu và viết hoa; `stripAccents(text)` chuẩn hóa NFD bỏ dấu tiếng Việt, đổi `đ`/`Đ` thành `d` và viết thường; `availableCopies(book, loans)`, `activeLoansOfReader(readerCode, loans)`, `hasOverdueLoan(readerCode, loans, todayDate)`, `nextLoanCode(loans)`.
2. Cập nhật `USAGE` trong `src/app.js` bổ sung dòng `  node src/app.js search <từ khóa>                  tìm sách theo tên hoặc tác giả`.
3. Cập nhật hàm `run(params)` trong `src/app.js` tách lệnh và tham số, trả về `{ code: 1, errors: USAGE }` khi thiếu hoặc sai tên lệnh.
4. Dừng để kiểm tra diff.

Run: `node scripts/try.js delete-all`
Expected: `Cách dùng:` và `search <từ khóa>`, `mã thoát 1`
Run: `node src/app.js`
Expected: `Cách dùng:` và `search <từ khóa>`, `mã thoát 1`

### Task 2: Cài đặt lệnh `books` liệt kê sách và số bản còn
**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`src/helpers.js`: `availableCopies`), `src/store.js` (`readData`)
- Produces: `src/app.js` (`handleBooks`)

**Các bước:**
1. Trong `src/app.js`, viết `handleBooks()` đọc `books` và `loans` qua `readData`, tính số bản còn bằng `availableCopies` và định dạng từng dòng `<mã> | <tên> | <tác giả> | còn <còn>/<tổng>`.
2. Đăng ký nhánh lệnh `books` trong `run(params)` trả mã thoát `0`.
3. Dừng để kiểm tra diff.

Run: `node scripts/try.js books`
Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, `mã thoát 0`

### Task 3: Cài đặt kiểm tra tham số và 6 trường hợp lỗi của lệnh `borrow`
**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`, `availableCopies`, `activeLoansOfReader`, `hasOverdueLoan`), `src/store.js` (`readData`), `src/dates.js` (`today`)
- Produces: `src/app.js` (`validateBorrow`)

**Các bước:**
1. Viết `validateBorrow(args, books, readers, loans, refDate)` kiểm tra đúng 6 mức ưu tiên trong hợp đồng: (1) thiếu tham số, (2) không có sách, (3) không có bạn đọc, (4) bạn đọc có phiếu quá hạn, (5) bạn đọc giữ đủ 3 cuốn, (6) sách hết bản.
2. Giữ nguyên chuỗi người dùng nhập đã bỏ khoảng trắng hai đầu trong thông báo `Không có sách ...` và `Không có bạn đọc ...`; dùng mã chuẩn hóa trong dữ liệu cho các thông báo khác.
3. Gắn nhánh `borrow` trong `run(params)` gọi `validateBorrow` và trả ngay lỗi nếu có.
4. Dừng để kiểm tra diff.

Run: `node scripts/try.js borrow S01`
Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, `mã thoát 1`
Run: `node scripts/try.js borrow s99 BD01`
Expected: `Không có sách s99`, `mã thoát 1`
Run: `node scripts/try.js borrow S01 bd09`
Expected: `Không có bạn đọc bd09`, `mã thoát 1`
Run: `node scripts/try.js borrow S02 BD04`
Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, `mã thoát 1`
Run: `node scripts/try.js borrow S02 BD03`
Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`, `mã thoát 1`
Run: `node scripts/try.js borrow S02 BD05`
Expected: `Sách S02 đã hết bản`, `mã thoát 1`

### Task 4: Tạo và lưu phiếu mượn mới cho lệnh `borrow`
**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`nextLoanCode`), Task 3 (`validateBorrow`), `src/store.js` (`writeData`), `src/dates.js` (`today`, `addDays`, `formatDate`)
- Produces: `src/app.js` (`handleBorrow`)

**Các bước:**
1. Hoàn thiện `handleBorrow(args)`: khi `validateBorrow` không có lỗi, sinh mã mới bằng `nextLoanCode(loans)`, tính `borrowDate = today()` và `dueDate = addDays(borrowDate, 14)`.
2. Thêm bản ghi mới với `return_date: null` vào `loans`, ghi bằng `writeData('loans', loans)` và trả dòng `Đã tạo phiếu <mã>: <mã sách> cho <mã bạn đọc>, hạn trả <dd/mm/yyyy>`, mã thoát `0`.
3. Dừng để kiểm tra diff.

Run: `node scripts/try.js borrow S03 BD05`
Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, `mã thoát 0`
Run: `node scripts/try.js borrow s03 bd05 + books`
Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, `mã thoát 0`
Run: `node scripts/try.js borrow S02 BD05 + books`
Expected: `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `mã thoát 0`

### Task 5: Cài đặt lệnh `return` trả sách đúng hạn và trễ hạn
**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`), `src/store.js` (`readData`, `writeData`), `src/dates.js` (`today`, `daysBetween`, `formatDate`)
- Produces: `src/app.js` (`handleReturn`)

**Các bước:**
1. Viết `handleReturn(args)` kiểm tra thứ tự lỗi: thiếu mã phiếu, không có phiếu (giữ nguyên chữ gõ đã trim), phiếu đã trả (`Phiếu <mã> đã trả ngày <dd/mm/yyyy>`).
2. Khi hợp lệ, gán `return_date = today()`, lưu bằng `writeData('loans', loans)`, tính số ngày trễ `daysBetween(loan.due_date, todayDate)`; nếu `> 0` nối thêm ` (trễ <n> ngày)`.
3. Đăng ký lệnh `return` trong `run(params)`.
4. Dừng để kiểm tra diff.

Run: `node scripts/try.js return pm004`
Expected: `Đã trả phiếu PM004: S03 của BD03`, `mã thoát 0`
Run: `node scripts/try.js return PM008`
Expected: `Đã trả phiếu PM008: S01 của BD05`, `mã thoát 0`
Run: `node scripts/try.js return PM003`
Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, `mã thoát 0`
Run: `node scripts/try.js return`
Expected: `Cách dùng: node src/app.js return <mã phiếu>`, `mã thoát 1`
Run: `node scripts/try.js return PM999`
Expected: `Không có phiếu PM999`, `mã thoát 1`
Run: `node scripts/try.js return PM001`
Expected: `Phiếu PM001 đã trả ngày 02/12/2026`, `mã thoát 1`

### Task 6: Cài đặt lệnh `overdue` liệt kê phiếu quá hạn
**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 5 (`handleReturn` để kiểm chuỗi trả hết phiếu trễ), `src/store.js` (`readData`), `src/dates.js` (`today`, `daysBetween`, `formatDate`)
- Produces: `src/app.js` (`handleOverdue`)

**Các bước:**
1. Viết `handleOverdue()` lọc các phiếu chưa trả có `due_date < today()`, sắp xếp tăng dần theo `due_date` (trùng hạn thì theo `code`).
2. Định dạng từng dòng `<mã phiếu> | <mã sách> | <mã bạn đọc> | hạn <dd/mm/yyyy> | trễ <n> ngày`, hoặc trả `Không có phiếu quá hạn` nếu rỗng.
3. Đăng ký lệnh `overdue` trong `run(params)` và chạy `npm test` kiểm tra toàn bộ 18 ca hợp đồng.
4. Dừng để kiểm tra diff.

Run: `node scripts/try.js overdue`
Expected: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, `mã thoát 0`
Run: `node scripts/try.js return PM003 + return PM009 + overdue`
Expected: `Không có phiếu quá hạn`, `mã thoát 0`
Run: `npm test`
Expected: `pass 18`, `fail 0`

### Task 7: Cài đặt lệnh `search` tìm sách không dấu và cập nhật `AGENTS.md`
**Files:**
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: Task 1 (`stripAccents`, `availableCopies`), `src/store.js` (`readData`)
- Produces: `src/app.js` (`handleSearch`)

**Các bước:**
1. Viết `handleSearch(args)`: gộp `args` và bỏ khoảng trắng hai đầu; nếu rỗng trả lỗi `Cách dùng: node src/app.js search <từ khóa>`, mã thoát `1`.
2. Chuẩn hóa từ khóa bằng `stripAccents`, lọc các sách trong `books` có tên hoặc tác giả khớp (giữ nguyên thứ tự trong `books.json`), hiển thị `còn <còn>/<tổng>` nếu còn bản hoặc `hết (0/<tổng>)` nếu hết bản; nếu không có sách nào khớp trả `Không tìm thấy sách phù hợp với "<từ khóa>"`.
3. Đăng ký lệnh `search` trong `run(params)`.
4. Cập nhật mục `## Lệnh` trong `AGENTS.md` thêm `- \`node scripts/try.js search mang\`: tìm sách không dấu theo tên hoặc tác giả.`.
5. Dừng để kiểm tra diff.

Run: `node scripts/try.js search mang`
Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `mã thoát 0`
Run: `node scripts/try.js search phuong`
Expected: `S07 | Thiết kế giao diện web | Hoàng Mai Phương | hết (0/1)`, `mã thoát 0`
Run: `node scripts/try.js search do`
Expected: `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, `mã thoát 0`
Run: `node scripts/try.js search python`
Expected: `Không tìm thấy sách phù hợp với "python"`, `mã thoát 0`
Run: `node scripts/try.js search`
Expected: `Cách dùng: node src/app.js search <từ khóa>`, `mã thoát 1`
Run: `npm test`
Expected: `pass 18`, `fail 0`
