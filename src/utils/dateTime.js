/**
 * dateTime.js
 * Quy uoc (Danh_sach_API.md - Muc 1):
 *   Gio Viet Nam, dang "YYYY-MM-DDTHH:mm:ss", KHONG co chu Z.
 *   React KHONG dung toISOString() vi se lech 7 tieng.
 */

function pad2(num) {
  return String(num).padStart(2, '0');
}

/**
 * Chuyen Date local -> chuoi gio VN gui API: "2027-01-05T09:00:00"
 */
export function formatDateTimeForApi(date) {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return (
    `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}` +
    `T${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
  );
}

/**
 * Chuyen gia tri tu <input type="datetime-local"> ("2027-01-05T09:00")
 * thanh chuoi du giay gui API ("2027-01-05T09:00:00").
 */
export function inputLocalToApi(value) {
  if (!value) return '';
  return value.length === 16 ? `${value}:00` : value;
}

/**
 * Chuyen chuoi tu API ("2027-01-05T09:00:00")
 * thanh gia tri cho <input type="datetime-local"> ("2027-01-05T09:00").
 */
export function apiToInputLocal(apiStr) {
  if (!apiStr) return '';
  return String(apiStr).slice(0, 16);
}

/**
 * Hien thi chuoi API ("2027-01-05T09:00:00") than thien: "09:00 - 05/01/2027"
 */
export function formatDisplayDateTime(apiStr) {
  if (!apiStr) return '—';
  const match = String(apiStr).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return apiStr;
  const [, yyyy, mm, dd, hh, min] = match;
  return `${hh}:${min} - ${dd}/${mm}/${yyyy}`;
}
