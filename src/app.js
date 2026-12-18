// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData } = require('./store');
const { availableCopies } = require('./helpers');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả',
];

/**
 * Liệt kê toàn bộ sách theo thứ tự dữ liệu kèm số bản còn lại.
 * @returns {{ code: number, lines: string[] }}
 */
function handleBooks() {
  const books = readData('books');
  const loans = readData('loans');
  const lines = books.map(book => {
    const avail = availableCopies(book, loans);
    return `${book.code} | ${book.name} | ${book.author} | còn ${avail}/${book.copies}`;
  });
  return { code: 0, lines };
}

const COMMANDS = {
  books: handleBooks,
};

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  const args = Array.isArray(params) ? params : [];
  const cmd = args[0];
  if (!cmd || !Object.prototype.hasOwnProperty.call(COMMANDS, cmd)) {
    return { code: 1, errors: USAGE };
  }
  return COMMANDS[cmd](args.slice(1));
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
