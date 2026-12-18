// Các hàm tiện ích chuẩn hóa mã, bỏ dấu tiếng Việt và tính toán trạng thái mượn/trả sách.

/**
 * Chuẩn hóa mã định danh: bỏ khoảng trắng hai đầu và viết hoa.
 * @param {string} text
 * @returns {string}
 */
function normalizeCode(text) {
  return String(text || '').trim().toUpperCase();
}

/**
 * Bỏ dấu tiếng Việt (kể cả đ/Đ), bỏ khoảng trắng hai đầu và viết thường để tìm kiếm.
 * @param {string} text
 * @returns {string}
 */
function stripAccents(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

/**
 * Tính số bản còn lại của một đầu sách dựa trên các phiếu chưa trả.
 * @param {{ code: string, copies: number }} book
 * @param {Array<{ book: string, return_date: string | null }>} loans
 * @returns {number}
 */
function availableCopies(book, loans) {
  const borrowed = loans.filter(l => l.book === book.code && l.return_date === null).length;
  return book.copies - borrowed;
}

/**
 * Lấy danh sách phiếu chưa trả của một bạn đọc.
 * @param {string} readerCode
 * @param {Array<{ reader: string, return_date: string | null }>} loans
 * @returns {Array}
 */
function activeLoansOfReader(readerCode, loans) {
  return loans.filter(l => l.reader === readerCode && l.return_date === null);
}

/**
 * Kiểm tra bạn đọc có phiếu chưa trả đã quá hạn trước refDate hay không.
 * @param {string} readerCode
 * @param {Array<{ reader: string, due_date: string, return_date: string | null }>} loans
 * @param {string} refDate
 * @returns {boolean}
 */
function hasOverdueLoan(readerCode, loans, refDate) {
  return activeLoansOfReader(readerCode, loans).some(l => l.due_date < refDate);
}

/**
 * Sinh mã phiếu mới dạng PMxxx bằng số lớn nhất hiện có cộng 1.
 * @param {Array<{ code: string }>} loans
 * @returns {string}
 */
function nextLoanCode(loans) {
  const maxNum = loans.reduce((max, l) => {
    const num = Number(String(l.code).replace(/\D+/g, '')) || 0;
    return Math.max(max, num);
  }, 0);
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

module.exports = {
  normalizeCode,
  stripAccents,
  availableCopies,
  activeLoansOfReader,
  hasOverdueLoan,
  nextLoanCode,
};
