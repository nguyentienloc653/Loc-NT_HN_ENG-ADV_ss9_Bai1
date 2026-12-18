// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');
const {
  normalizeCode,
  stripAccents,
  availableCopies,
  activeLoansOfReader,
  hasOverdueLoan,
  nextLoanCode,
} = require('./helpers');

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

/**
 * Kiểm tra tham số và 6 điều kiện hợp lệ theo đúng thứ tự ưu tiên của lệnh borrow.
 * @param {string[]} args
 * @param {Array} books
 * @param {Array} readers
 * @param {Array} loans
 * @param {string} refDate
 * @returns {{ error: string } | { book: object, reader: object }}
 */
function validateBorrow(args, books, readers, loans, refDate) {
  const rawBook = String(args[0] || '').trim();
  const rawReader = String(args[1] || '').trim();
  if (!rawBook || !rawReader) {
    return { error: 'Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>' };
  }
  const book = books.find(b => b.code === normalizeCode(rawBook));
  if (!book) {
    return { error: `Không có sách ${rawBook}` };
  }
  const reader = readers.find(r => r.code === normalizeCode(rawReader));
  if (!reader) {
    return { error: `Không có bạn đọc ${rawReader}` };
  }
  if (hasOverdueLoan(reader.code, loans, refDate)) {
    return { error: `${reader.code} có sách quá hạn, cần trả trước khi mượn` };
  }
  if (activeLoansOfReader(reader.code, loans).length >= 3) {
    return { error: `${reader.code} đang mượn 3 cuốn, không mượn thêm được` };
  }
  if (availableCopies(book, loans) <= 0) {
    return { error: `Sách ${book.code} đã hết bản` };
  }
  return { book, reader };
}

/**
 * Xử lý lệnh borrow: kiểm tra hợp lệ, tạo phiếu mới và ghi dữ liệu.
 * @param {string[]} args
 * @returns {{ code: number, lines?: string[], errors?: string[] }}
 */
function handleBorrow(args) {
  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');
  const borrowDate = today();
  const checked = validateBorrow(args, books, readers, loans, borrowDate);
  if (checked.error) {
    return { code: 1, errors: [checked.error] };
  }
  const code = nextLoanCode(loans);
  const dueDate = addDays(borrowDate, 14);
  loans.push({
    code,
    book: checked.book.code,
    reader: checked.reader.code,
    borrow_date: borrowDate,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);
  return {
    code: 0,
    lines: [`Đã tạo phiếu ${code}: ${checked.book.code} cho ${checked.reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

/**
 * Xử lý lệnh return: kiểm tra phiếu hợp lệ, ghi ngày trả và báo số ngày trễ nếu có.
 * @param {string[]} args
 * @returns {{ code: number, lines?: string[], errors?: string[] }}
 */
function handleReturn(args) {
  const rawCode = String(args[0] || '').trim();
  if (!rawCode) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }
  const loans = readData('loans');
  const loan = loans.find(l => l.code === normalizeCode(rawCode));
  if (!loan) {
    return { code: 1, errors: [`Không có phiếu ${rawCode}`] };
  }
  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }
  const returnDate = today();
  loan.return_date = returnDate;
  writeData('loans', loans);
  const lateDays = daysBetween(loan.due_date, returnDate);
  const lateSuffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return {
    code: 0,
    lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${lateSuffix}`],
  };
}

/**
 * Liệt kê các phiếu chưa trả đã quá hạn, sắp xếp hạn sớm trước rồi theo mã phiếu.
 * @returns {{ code: number, lines: string[] }}
 */
function handleOverdue() {
  const refDate = today();
  const overdueLoans = readData('loans')
    .filter(l => l.return_date === null && l.due_date < refDate)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));
  if (!overdueLoans.length) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }
  const lines = overdueLoans.map(l => {
    const lateDays = daysBetween(l.due_date, refDate);
    return `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${lateDays} ngày`;
  });
  return { code: 0, lines };
}

/**
 * Tìm sách theo tên hoặc tác giả không dấu, không phân biệt hoa thường.
 * @param {string[]} args
 * @returns {{ code: number, lines?: string[], errors?: string[] }}
 */
function handleSearch(args) {
  const rawQuery = args.join(' ').trim();
  const query = stripAccents(rawQuery);
  if (!query) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }
  const books = readData('books');
  const loans = readData('loans');
  const matched = books.filter(book =>
    stripAccents(book.name).includes(query) || stripAccents(book.author).includes(query)
  );
  if (!matched.length) {
    return { code: 0, lines: [`Không tìm thấy sách phù hợp với "${rawQuery}"`] };
  }
  const lines = matched.map(book => {
    const avail = availableCopies(book, loans);
    const status = avail > 0 ? `còn ${avail}/${book.copies}` : `hết (0/${book.copies})`;
    return `${book.code} | ${book.name} | ${book.author} | ${status}`;
  });
  return { code: 0, lines };
}

const COMMANDS = {
  books: handleBooks,
  borrow: handleBorrow,
  return: handleReturn,
  overdue: handleOverdue,
  search: handleSearch,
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
