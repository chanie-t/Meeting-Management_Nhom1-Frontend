/**
 * attendanceService.js
 * 3 API cua STT 14 - Check-in, Check-out, Xem diem danh (US27 / UC10, UC11, UC12)
 * khop 100% Danh_sach_API.md (Ban 2):
 *   1. POST /api/diem-danh/check-in        ({ maQrCheckin })
 *   2. POST /api/diem-danh/check-out       ({ maQrCheckin })
 *   3. GET  /api/cuoc-hop/{ma}/diem-danh   -> [{ maNguoiDung, hoTen, vaiTroHop, thoiGianCheckin, thoiGianCheckout, trangThaiDiemDanh }]
 *
 * Quy tac bat buoc (RB36, RB37, RB38):
 *   - 403 DD01: Khong co trong danh sach tham du
 *   - 403 DD02: Da TU_CHOI loi moi (khong duoc check-in)
 *   - 409 DD03: Ngoai khung 15 phut (check-in trong 15p tu gio bat dau; check-out trong 15p sau gio ket thuc)
 *   - 409 DD04: Da check-in / da check-out truoc do
 *   - 409 DD05: Chua check-in nen khong the check-out
 */

import { api, ApiError, USE_MOCK } from './apiClient';
import { formatDateTimeForApi, parseApiDateTime } from '../utils/dateTime';
import { getMockSessionUser } from './mockUserStore';
import {
  findMockMeetingById,
  findMockMeetingByQrCode,
  getMockAttendanceList,
  getMockQuickQrList,
} from './mockMeetingStore';

const WINDOW_MINUTES_MS = 15 * 60 * 1000;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function assertMockAuthenticated() {
  const user = getMockSessionUser();
  if (!user) {
    throw new ApiError({
      status: 401,
      ma: 'Q01',
      thongBao: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    });
  }
  return user;
}

export function getMockQuickQrCodes() {
  if (!USE_MOCK) return [];
  return getMockQuickQrList();
}

/**
 * 1. POST /api/diem-danh/check-in
 */
export async function checkInByQr(maQrCheckin) {
  const trimmedCode = String(maQrCheckin || '').trim();
  const body = { maQrCheckin: trimmedCode };

  if (!USE_MOCK) {
    return api.post('/api/diem-danh/check-in', body);
  }

  await delay(220);
  const user = assertMockAuthenticated();

  if (!trimmedCode) {
    throw new ApiError({
      status: 400,
      ma: 'DL01',
      thongBao: 'Vui lòng nhập mã QR điểm danh.',
    });
  }

  const meeting = findMockMeetingByQrCode(trimmedCode);
  if (!meeting) {
    throw new ApiError({
      status: 404,
      ma: 'DL02',
      thongBao: 'Không tìm thấy cuộc họp với mã QR này.',
    });
  }

  const participant = (meeting.dsNguoiThamDu || []).find(
    (p) => p.maNguoiDung === user.maNguoiDung
  );
  if (!participant) {
    throw new ApiError({
      status: 403,
      ma: 'DD01',
      thongBao: 'Bạn không có trong danh sách tham dự cuộc họp này.',
    });
  }

  if (participant.trangThaiPhanHoi === 'TU_CHOI') {
    throw new ApiError({
      status: 403,
      ma: 'DD02',
      thongBao: 'Bạn đã từ chối lời mời tham dự cuộc họp này nên không thể check-in.',
    });
  }

  if (meeting.trangThai === 'DA_HUY') {
    throw new ApiError({
      status: 409,
      ma: 'DD03',
      thongBao: 'Cuộc họp đã bị hủy, không thể thực hiện check-in.',
    });
  }

  if (participant.thoiGianCheckin) {
    throw new ApiError({
      status: 409,
      ma: 'DD04',
      thongBao: 'Bạn đã check-in cuộc họp này trước đó.',
    });
  }

  const nowMs = Date.now();
  const startDate = parseApiDateTime(meeting.thoiGianBatDau);
  if (
    !startDate ||
    nowMs < startDate.getTime() ||
    nowMs > startDate.getTime() + WINDOW_MINUTES_MS
  ) {
    throw new ApiError({
      status: 409,
      ma: 'DD03',
      thongBao:
        'Ngoài khung thời gian check-in. Chỉ được check-in trong vòng 15 phút tính từ giờ bắt đầu cuộc họp.',
    });
  }

  const nowStr = formatDateTimeForApi(new Date(nowMs));
  participant.thoiGianCheckin = nowStr;

  return {
    maCuocHop: meeting.maCuocHop,
    tieuDe: meeting.tieuDe,
    thoiGianCheckin: nowStr,
    thongBao: 'Check-in thành công.',
  };
}

/**
 * 2. POST /api/diem-danh/check-out
 */
export async function checkOutByQr(maQrCheckin) {
  const trimmedCode = String(maQrCheckin || '').trim();
  const body = { maQrCheckin: trimmedCode };

  if (!USE_MOCK) {
    return api.post('/api/diem-danh/check-out', body);
  }

  await delay(220);
  const user = assertMockAuthenticated();

  if (!trimmedCode) {
    throw new ApiError({
      status: 400,
      ma: 'DL01',
      thongBao: 'Vui lòng nhập mã QR điểm danh.',
    });
  }

  const meeting = findMockMeetingByQrCode(trimmedCode);
  if (!meeting) {
    throw new ApiError({
      status: 404,
      ma: 'DL02',
      thongBao: 'Không tìm thấy cuộc họp với mã QR này.',
    });
  }

  const participant = (meeting.dsNguoiThamDu || []).find(
    (p) => p.maNguoiDung === user.maNguoiDung
  );
  if (!participant) {
    throw new ApiError({
      status: 403,
      ma: 'DD01',
      thongBao: 'Bạn không có trong danh sách tham dự cuộc họp này.',
    });
  }

  if (participant.trangThaiPhanHoi === 'TU_CHOI') {
    throw new ApiError({
      status: 403,
      ma: 'DD02',
      thongBao: 'Bạn đã từ chối lời mời tham dự cuộc họp này.',
    });
  }

  if (!participant.thoiGianCheckin) {
    throw new ApiError({
      status: 409,
      ma: 'DD05',
      thongBao: 'Bạn chưa check-in nên không thể thực hiện check-out.',
    });
  }

  if (participant.thoiGianCheckout) {
    throw new ApiError({
      status: 409,
      ma: 'DD04',
      thongBao: 'Bạn đã check-out cuộc họp này trước đó.',
    });
  }

  const nowMs = Date.now();
  const endDate = parseApiDateTime(meeting.thoiGianKetThuc);
  if (!endDate || nowMs < endDate.getTime() || nowMs > endDate.getTime() + WINDOW_MINUTES_MS) {
    throw new ApiError({
      status: 409,
      ma: 'DD03',
      thongBao:
        'Ngoài khung thời gian check-out. Chỉ được check-out trong vòng 15 phút sau giờ kết thúc cuộc họp.',
    });
  }

  const nowStr = formatDateTimeForApi(new Date(nowMs));
  participant.thoiGianCheckout = nowStr;

  return {
    maCuocHop: meeting.maCuocHop,
    tieuDe: meeting.tieuDe,
    thoiGianCheckin: participant.thoiGianCheckin,
    thoiGianCheckout: nowStr,
    thongBao: 'Check-out thành công.',
  };
}

/**
 * 3. GET /api/cuoc-hop/{ma}/diem-danh
 */
export async function getMeetingAttendance(maCuocHop) {
  if (!USE_MOCK) {
    return api.get(`/api/cuoc-hop/${maCuocHop}/diem-danh`);
  }

  await delay(180);
  const user = assertMockAuthenticated();

  const meeting = findMockMeetingById(maCuocHop);
  if (!meeting) {
    throw new ApiError({
      status: 404,
      ma: 'DL02',
      thongBao: 'Không tìm thấy cuộc họp yêu cầu.',
    });
  }

  if (meeting.maNguoiTao !== user.maNguoiDung) {
    throw new ApiError({
      status: 403,
      ma: 'CH01',
      thongBao: 'Chỉ người tạo cuộc họp mới có quyền xem bảng điểm danh.',
    });
  }

  return getMockAttendanceList(meeting);
}
