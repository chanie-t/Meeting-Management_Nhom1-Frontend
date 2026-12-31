/**
 * dateTime.js
 * Quy uoc (Danh_sach_API.md - Muc 1):
 *   Gio Viet Nam, dang "YYYY-MM-DDTHH:mm:ss", KHONG co chu Z.
 *   React KHONG dung Date.toISOString() vi se lech 7 tieng.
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
 * Chuyen Date local -> chuoi ngay "YYYY-MM-DD" (dung cho <input type="date"> va query tuNgay/denNgay)
 */
export function formatDateOnlyForApi(date) {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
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
 * Parse chuoi gio VN "YYYY-MM-DDTHH:mm:ss" (hoac "YYYY-MM-DD") thanh Date local an toan.
 */
export function parseApiDateTime(apiStr) {
  if (!apiStr) return null;
  const match = String(apiStr).match(
    /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?/
  );
  if (!match) return null;
  const [, yyyy, mm, dd, hh = '00', min = '00', ss = '00'] = match;
  return new Date(
    Number(yyyy),
    Number(mm) - 1,
    Number(dd),
    Number(hh),
    Number(min),
    Number(ss),
    0
  );
}

/**
 * Kiem tra thoi diem API co o qua khu hay khong (Ban 2 - CH08).
 */
export function isPastDateTime(apiStr) {
  const target = parseApiDateTime(apiStr);
  if (!target) return false;
  return target.getTime() < Date.now();
}

/**
 * Hien thi chuoi API ("2027-01-05T09:00:00") dang than thien: "05/01/2027 09:00"
 */
export function formatDisplayDateTimeVN(apiStr) {
  if (!apiStr) return '—';
  const match = String(apiStr).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return apiStr;
  const [, yyyy, mm, dd, hh, min] = match;
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

/**
 * Giu tuong thich voi HomePage cua TV4 ("09:00 - 05/01/2027")
 */
export function formatDisplayDateTime(apiStr) {
  if (!apiStr) return '—';
  const match = String(apiStr).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return apiStr;
  const [, yyyy, mm, dd, hh, min] = match;
  return `${hh}:${min} - ${dd}/${mm}/${yyyy}`;
}

export function formatTimeOnly(apiStr) {
  if (!apiStr) return '—';
  const match = String(apiStr).match(/T(\d{2}):(\d{2})/);
  return match ? `${match[1]}:${match[2]}` : apiStr;
}

export function formatDateOnlyVN(apiStr) {
  if (!apiStr) return '—';
  const match = String(apiStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return apiStr;
  const [, yyyy, mm, dd] = match;
  return `${dd}/${mm}/${yyyy}`;
}

/**
 * Hien thi khoang thoi gian hop gon dep:
 *   Cung ngay -> "05/01/2027 • 09:00 – 10:30"
 *   Khac ngay -> "05/01/2027 09:00 – 06/01/2027 10:30"
 */
export function formatMeetingRange(startStr, endStr) {
  if (!startStr || !endStr) return '—';
  const startDate = String(startStr).slice(0, 10);
  const endDate = String(endStr).slice(0, 10);
  if (startDate === endDate) {
    return `${formatDateOnlyVN(startStr)} • ${formatTimeOnly(startStr)} – ${formatTimeOnly(endStr)}`;
  }
  return `${formatDisplayDateTimeVN(startStr)} – ${formatDisplayDateTimeVN(endStr)}`;
}

/**
 * Lay nhanh khoang ngay (YYYY-MM-DD) cho bo loc: ALL | TODAY | THIS_WEEK | THIS_MONTH
 */
export function getDateRangePreset(preset) {
  const now = new Date();
  if (preset === 'TODAY') {
    const today = formatDateOnlyForApi(now);
    return { tuNgay: today, denNgay: today };
  }
  if (preset === 'THIS_WEEK') {
    const dayOfWeek = now.getDay(); // 0 = CN, 1 = T2 ...
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    return {
      tuNgay: formatDateOnlyForApi(monday),
      denNgay: formatDateOnlyForApi(sunday),
    };
  }
  if (preset === 'THIS_MONTH') {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return {
      tuNgay: formatDateOnlyForApi(firstDay),
      denNgay: formatDateOnlyForApi(lastDay),
    };
  }
  return { tuNgay: '', denNgay: '' };
}

/**
 * Tao chuoi API tuong doi so voi hom nay (dung cho du lieu mau Mock Mode)
 */
export function buildRelativeApiDateTime(dayOffset, hour, minute = 0) {
  const now = new Date();
  const target = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + dayOffset,
    hour,
    minute,
    0,
    0
  );
  return formatDateTimeForApi(target);
}

/**
 * Goi y gio bat dau & ket thuc mac dinh (tuong lai gan nhat) cho form Tao lich hop
 */
export function getDefaultMeetingInputs() {
  const now = new Date();
  const start = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    now.getHours() + 1,
    0,
    0,
    0
  );
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  return {
    thoiGianBatDau: apiToInputLocal(formatDateTimeForApi(start)),
    thoiGianKetThuc: apiToInputLocal(formatDateTimeForApi(end)),
  };
}
