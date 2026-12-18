# Quy ước dự án Thư viện sách (`library`)

## Lệnh

- `npm test`: chạy bộ test hợp đồng (`test/contract.test.js`, 18 ca).
- `node scripts/try.js books`: chạy thử lệnh trên bản sao dữ liệu (`TODAY=2026-12-18`, không đổi `data/`).
- `node scripts/try.js overdue`: kiểm tra các phiếu quá hạn trên bản sao dữ liệu.
- `node scripts/try.js search mang`: tìm sách không dấu theo tên hoặc tác giả.
- `node scripts/try.js borrow <mã sách> <mã bạn đọc>` | `return <mã phiếu>`: thử mượn hoặc trả sách trên bản sao.
- `node src/app.js <lệnh> [tham số]`: điểm vào chính của chương trình CLI.

## Cấu trúc thư mục

- `src/app.js`: bộ điều phối lệnh và xuất `{ run, USAGE }`.
- `src/store.js`: cung cấp `readData` và `writeData` đọc/ghi JSON qua `APP_DATA` hoặc `data/`.
- `src/dates.js`: cung cấp `today()`, `isDate`, `addDays`, `daysBetween`, `formatDate`, `weekday`.
- `data/`: chứa `books.json`, `readers.json`, `loans.json` (dữ liệu mẫu gốc).
- `docs/contract.md`: hợp đồng cố định 4 lệnh (`books`, `borrow`, `return`, `overdue`).
- `scripts/try.js`: chạy thử lệnh đơn hoặc chuỗi lệnh nối bằng `+` trên bản sao tạm.
- `test/contract.test.js`: bộ test hợp đồng tự động.

## Quy ước code

- Node.js thuần, dùng CommonJS (`require` / `module.exports`), không phụ thuộc ngoài.
- Mọi thao tác đọc/ghi dữ liệu chỉ dùng `readData` và `writeData` từ `src/store.js`.
- Ngày hiện tại chỉ lấy qua `today()` của `src/dates.js`; ngày lưu `YYYY-MM-DD`, hiển thị `dd/mm/yyyy` bằng `formatDate`.
- Thành công in qua `console.log` và trả mã thoát `0`; lỗi người dùng in đúng 1 câu qua `console.error`, không in `console.log`, trả mã thoát `1` và giữ nguyên dữ liệu.
- Mã sách, mã bạn đọc, mã phiếu chuẩn hóa bỏ khoảng trắng 2 đầu và không phân biệt hoa thường; câu lỗi `Không có ...` giữ nguyên chữ người dùng nhập đã trim.
- Thêm lệnh mới phải bổ sung 1 dòng tương ứng vào `USAGE`.

## Không được làm

- Không sửa trực tiếp các tệp trong `data/` (mọi thử nghiệm ghi dữ liệu chạy qua `node scripts/try.js`).
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, `package.json`.
- Không cài thêm gói npm (`npm install`).
- Không tự chạy `git add` hoặc `git commit`.
