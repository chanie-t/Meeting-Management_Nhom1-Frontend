/**
 * meetingService.js
 * 6 API cua STT 8 - Tao lich hop & moi nguoi tham du (UC01, UC05, UC09) khop Danh_sach_API.md (Ban 2):
 *   1. GET  /api/nhan-vien?tuKhoa=
 *   2. GET  /api/cuoc-hop?tuNgay=&denNgay=
 *   3. GET  /api/cuoc-hop/{ma}
 *   4. POST /api/cuoc-hop/kiem-tra-trung-lich
 *   5. POST /api/cuoc-hop                       (KHONG gui maNguoiTao - BE lay tu session)
 *   6. POST /api/cuoc-hop/{ma}/nguoi-tham-du
 *
 * Khi VITE_USE_MOCK=false: goi thang 6 API that qua apiClient (credentials: 'include' + X-XSRF-TOKEN).
 * Khi VITE_USE_MOCK=true:  dung chung mockMeetingStore.js + mockUserStore.js.
 */

import { api, ApiError, USE_MOCK } from './apiClient';
import { hasMinRole, ROLES } from '../utils/constants';
import { isPastDateTime, parseApiDateTime } from '../utils/dateTime';
import {
  findMockUserById,
  getMockSessionUser,
  searchActiveMockEmployees,
} from './mockUserStore';
import {
  addMockMeeting,
  addMockParticipants,
  cancelMockMeetingRecord,
  canUserViewMockMeeting,
  findMockMeetingById,
  findMockScheduleConflicts,
  getMockMeetingsForUser,
  toMeetingDetail,
  updateMockMeetingRecord,
} from './mockMeetingStore';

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

function assertMockCanBook() {
  const user = assertMockAuthenticated();
  if (!hasMinRole(user.vaiTro, ROLES.NGUOI_DAT_LICH)) {
    throw new ApiError({
      status: 403,
      ma: 'Q02',
      thongBao: 'Bạn không có quyền tạo hoặc quản lý lịch họp.',
    });
  }
  return user;
}

/**
 * 1. GET /api/nhan-vien?tuKhoa=
 */
export async function searchEmployees(tuKhoa = '') {
  if (!USE_MOCK) {
    const query = tuKhoa.trim() ? `?tuKhoa=${encodeURIComponent(tuKhoa.trim())}` : '';
    return api.get(`/api/nhan-vien${query}`);
  }

  await delay(120);
  assertMockAuthenticated();
  return searchActiveMockEmployees(tuKhoa);
}

/**
 * 2. GET /api/cuoc-hop?tuNgay=&denNgay=
 */
export async function getMyMeetings({ tuNgay = '', denNgay = '' } = {}) {
  if (!USE_MOCK) {
    const params = new URLSearchParams();
    if (tuNgay) params.set('tuNgay', tuNgay);
    if (denNgay) params.set('denNgay', denNgay);
    const qs = params.toString();
    return api.get(`/api/cuoc-hop${qs ? `?${qs}` : ''}`);
  }

  await delay(200);
  const user = assertMockAuthenticated();
  return getMockMeetingsForUser(user.maNguoiDung, { tuNgay, denNgay });
}

/**
 * 3. GET /api/cuoc-hop/{ma}
 */
export async function getMeetingDetail(maCuocHop) {
  if (!USE_MOCK) {
    return api.get(`/api/cuoc-hop/${maCuocHop}`);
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

  if (!canUserViewMockMeeting(meeting, user.maNguoiDung)) {
    throw new ApiError({
      status: 403,
      ma: 'Q02',
      thongBao: 'Bạn không có quyền xem chi tiết cuộc họp này.',
    });
  }

  return toMeetingDetail(meeting, user.maNguoiDung);
}

/**
 * 4. POST /api/cuoc-hop/kiem-tra-trung-lich
 * Body: { thoiGianBatDau, thoiGianKetThuc, dsNguoiMoi, boQuaCuocHop }
 */
export async function checkScheduleConflicts({
  thoiGianBatDau,
  thoiGianKetThuc,
  dsNguoiMoi = [],
  boQuaCuocHop = null,
}) {
  const body = {
    thoiGianBatDau,
    thoiGianKetThuc,
    dsNguoiMoi: dsNguoiMoi.map((id) => Number(id)),
    boQuaCuocHop: boQuaCuocHop != null ? Number(boQuaCuocHop) : null,
  };

  if (!USE_MOCK) {
    return api.post('/api/cuoc-hop/kiem-tra-trung-lich', body);
  }

  await delay(180);
  assertMockCanBook();
  return findMockScheduleConflicts(body);
}

/**
 * 5. POST /api/cuoc-hop
 * Body: { tieuDe, noiDung, thoiGianBatDau, thoiGianKetThuc, dsNguoiMoi, datPhong: null }
 * KHONG gui maNguoiTao (BE lay tu session).
 */
export async function createMeeting({
  tieuDe,
  noiDung = '',
  thoiGianBatDau,
  thoiGianKetThuc,
  dsNguoiMoi = [],
  datPhong = null,
}) {
  const body = {
    tieuDe: (tieuDe || '').trim(),
    noiDung: (noiDung || '').trim(),
    thoiGianBatDau,
    thoiGianKetThuc,
    dsNguoiMoi: dsNguoiMoi.map((id) => Number(id)),
    datPhong,
  };

  if (!USE_MOCK) {
    return api.post('/api/cuoc-hop', body);
  }

  await delay(260);
  const creator = assertMockCanBook();

  if (!body.tieuDe || !body.thoiGianBatDau || !body.thoiGianKetThuc) {
    throw new ApiError({
      status: 400,
      ma: 'DL01',
      thongBao: 'Vui lòng nhập đầy đủ tiêu đề và thời gian cuộc họp.',
    });
  }

  const start = parseApiDateTime(body.thoiGianBatDau);
  const end = parseApiDateTime(body.thoiGianKetThuc);
  if (!start || !end || end.getTime() <= start.getTime()) {
    throw new ApiError({
      status: 400,
      ma: 'RB08',
      thongBao: 'Thời gian kết thúc phải lớn hơn thời gian bắt đầu.',
    });
  }

  if (isPastDateTime(body.thoiGianBatDau)) {
    throw new ApiError({
      status: 400,
      ma: 'CH08',
      thongBao: 'Không thể tạo cuộc họp ở thời điểm đã qua.',
    });
  }

  return addMockMeeting({
    creatorId: creator.maNguoiDung,
    ...body,
  });
}

/**
 * 6. POST /api/cuoc-hop/{ma}/nguoi-tham-du
 * Body: [{ maNguoiDung, vaiTroHop }] (vaiTroHop: "THANH_VIEN" | "THU_KY")
 */
export async function inviteParticipants(maCuocHop, participants = []) {
  const body = participants.map((item) => ({
    maNguoiDung: Number(item.maNguoiDung),
    vaiTroHop: item.vaiTroHop === 'THU_KY' ? 'THU_KY' : 'THANH_VIEN',
  }));

  if (!USE_MOCK) {
    return api.post(`/api/cuoc-hop/${maCuocHop}/nguoi-tham-du`, body);
  }

  await delay(240);
  const user = assertMockCanBook();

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
      thongBao: 'Chỉ người tạo cuộc họp mới có quyền mời thêm người tham dự.',
    });
  }

  if (meeting.trangThai !== 'DA_LEN_LICH') {
    throw new ApiError({
      status: 409,
      ma: 'CH02',
      thongBao: 'Chỉ có thể mời thêm người khi cuộc họp đang ở trạng thái Đã lên lịch.',
    });
  }

  if (body.length === 0) {
    throw new ApiError({
      status: 400,
      ma: 'DL01',
      thongBao: 'Vui lòng chọn ít nhất một người tham dự để mời.',
    });
  }

  const existingIds = new Set(meeting.dsNguoiThamDu.map((p) => p.maNguoiDung));
  for (const item of body) {
    if (existingIds.has(item.maNguoiDung)) {
      const dupUser = findMockUserById(item.maNguoiDung);
      throw new ApiError({
        status: 409,
        ma: 'CH05',
        thongBao: `${dupUser ? dupUser.hoTen : 'Người dùng này'} đã có trong danh sách tham dự cuộc họp.`,
      });
    }
    const found = findMockUserById(item.maNguoiDung);
    if (!found || found.trangThai !== 1) {
      throw new ApiError({
        status: 400,
        ma: 'DL01',
        thongBao: 'Người dùng được mời không tồn tại hoặc đã bị khóa.',
      });
    }
  }

  addMockParticipants(meeting, body);
  return toMeetingDetail(meeting, user.maNguoiDung);
}

/**
 * 7. PUT /api/cuoc-hop/{ma}  (STT 11 - Sua lich hop - UC02)
 * Body: { tieuDe, noiDung, thoiGianBatDau, thoiGianKetThuc }
 * Quy tac bat buoc:
 *   - Chi nguoi tao (403 CH01)
 *   - Chi khi con DA_LEN_LICH (409 CH02)
 *   - thoiGianKetThuc > thoiGianBatDau (400 RB08)
 *   - Gio bat dau moi khong o qua khu (400 CH08)
 *   - Neu da dat phong (RB29): gio hop moi phai nam trong gio nhan - tra phong (409 CH06)
 */
export async function updateMeeting(
  maCuocHop,
  { tieuDe, noiDung = '', thoiGianBatDau, thoiGianKetThuc }
) {
  const body = {
    tieuDe: (tieuDe || '').trim(),
    noiDung: (noiDung || '').trim(),
    thoiGianBatDau,
    thoiGianKetThuc,
  };

  if (!USE_MOCK) {
    return api.put(`/api/cuoc-hop/${maCuocHop}`, body);
  }

  await delay(260);
  const user = assertMockCanBook();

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
      thongBao: 'Chỉ người tạo cuộc họp mới có quyền sửa lịch họp này.',
    });
  }

  if (meeting.trangThai !== 'DA_LEN_LICH') {
    throw new ApiError({
      status: 409,
      ma: 'CH02',
      thongBao: 'Chỉ có thể sửa lịch họp khi cuộc họp đang ở trạng thái Đã lên lịch.',
    });
  }

  if (!body.tieuDe || !body.thoiGianBatDau || !body.thoiGianKetThuc) {
    throw new ApiError({
      status: 400,
      ma: 'DL01',
      thongBao: 'Vui lòng nhập đầy đủ tiêu đề và thời gian cuộc họp.',
    });
  }

  const start = parseApiDateTime(body.thoiGianBatDau);
  const end = parseApiDateTime(body.thoiGianKetThuc);
  if (!start || !end || end.getTime() <= start.getTime()) {
    throw new ApiError({
      status: 400,
      ma: 'RB08',
      thongBao: 'Thời gian kết thúc phải lớn hơn thời gian bắt đầu.',
    });
  }

  if (isPastDateTime(body.thoiGianBatDau)) {
    throw new ApiError({
      status: 400,
      ma: 'CH08',
      thongBao: 'Không thể đặt giờ bắt đầu cuộc họp ở thời điểm đã qua.',
    });
  }

  // RB29 (CH06): Da dat phong -> gio hop moi phai nam trong gio nhan - tra phong
  if (meeting.datPhong) {
    const roomStart = parseApiDateTime(meeting.datPhong.thoiGianNhanPhong);
    const roomEnd = parseApiDateTime(meeting.datPhong.thoiGianTraPhong);
    if (
      roomStart &&
      roomEnd &&
      (start.getTime() < roomStart.getTime() || end.getTime() > roomEnd.getTime())
    ) {
      throw new ApiError({
        status: 409,
        ma: 'CH06',
        thongBao:
          'Giờ họp mới vượt quá khung giờ nhận – trả phòng đã đặt. Vui lòng chọn giờ trong khung phòng đã đặt hoặc hủy phòng trước.',
      });
    }
  }

  return updateMockMeetingRecord(meeting, body);
}

/**
 * 8. POST /api/cuoc-hop/{ma}/huy  (STT 13 - Huy cuoc hop - US2 / UC03)
 * Body: { lyDoHuy } (bat buoc, toi da 500 ky tu - RB33)
 * Quy tac bat buoc:
 *   - Chi nguoi tao (403 CH01)
 *   - Chi khi con DA_LEN_LICH (409 CH02)
 *   - Chua den gio bat dau cuoc hop (409 CH03)
 *   - Co ly do huy hop le 1..500 ky tu (400 CH04)
 *   - Huy cuoc hop se dong thoi huy phong da dat (neu co) va gui thong bao HUY_HOP
 */
export async function cancelMeeting(maCuocHop, { lyDoHuy = '' } = {}) {
  const trimmedReason = String(lyDoHuy || '').trim();
  const body = { lyDoHuy: trimmedReason };

  if (!USE_MOCK) {
    return api.post(`/api/cuoc-hop/${maCuocHop}/huy`, body);
  }

  await delay(260);
  const user = assertMockCanBook();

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
      thongBao: 'Chỉ người tạo cuộc họp mới có quyền hủy cuộc họp này.',
    });
  }

  if (meeting.trangThai !== 'DA_LEN_LICH') {
    throw new ApiError({
      status: 409,
      ma: 'CH02',
      thongBao: 'Chỉ có thể hủy cuộc họp khi đang ở trạng thái Đã lên lịch.',
    });
  }

  const startDate = parseApiDateTime(meeting.thoiGianBatDau);
  if (startDate && startDate.getTime() <= Date.now()) {
    throw new ApiError({
      status: 409,
      ma: 'CH03',
      thongBao: 'Không thể hủy cuộc họp vì đã đến hoặc quá giờ bắt đầu.',
    });
  }

  if (!trimmedReason) {
    throw new ApiError({
      status: 400,
      ma: 'CH04',
      thongBao: 'Vui lòng nhập lý do hủy cuộc họp.',
    });
  }

  if (trimmedReason.length > 500) {
    throw new ApiError({
      status: 400,
      ma: 'CH04',
      thongBao: 'Lý do hủy cuộc họp không được vượt quá 500 ký tự.',
    });
  }

  return cancelMockMeetingRecord(meeting, trimmedReason);
}
