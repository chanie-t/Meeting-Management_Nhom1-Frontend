/**
 * roomService.js
 * Xu ly 5 API cua STT 7 - Quan ly phong hop (UC14, UC17) theo Danh_sach_API.md:
 *   1. GET  /api/phong-hop                    (Da dang nhap)
 *   2. GET  /api/phong-hop/{ma}               (Da dang nhap)
 *   3. POST /api/phong-hop                    (ADMIN)
 *   4. PUT  /api/phong-hop/{ma}               (ADMIN)
 *   5. POST /api/phong-hop/{ma}/ngung-su-dung (ADMIN)
 *
 * Khi VITE_USE_MOCK=false: goi thang API that qua apiClient (gui cookie phien + X-XSRF-TOKEN).
 * Khi VITE_USE_MOCK=true:  dung mockRoomStore.js va mo phong du ma loi PH01, PH02, DL02, Q01, Q02.
 */

import { api, ApiError, USE_MOCK } from './apiClient';
import { hasMinRole, ROLES } from '../utils/constants';
import { isPastDateTime, parseApiDateTime } from '../utils/dateTime';
import { getMockSessionUser } from './mockUserStore';
import {
  assignMockMeetingRoomBooking,
  cancelMockMeetingRoomBooking,
  findMockBookingContextById,
  findMockMeetingById,
} from './mockMeetingStore';
import {
  addMockRoom,
  deactivateMockRoom,
  findMockRoomById,
  findMockRoomByName,
  getAllActiveMockBookings,
  getMockRoomList,
  getMockRoomRestriction,
  queryMockAvailableRooms,
  ROOM_STATUSES,
  updateMockRoom,
} from './mockRoomStore';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function assertMockLoggedIn() {
  const sessionUser = getMockSessionUser();
  if (!sessionUser) {
    throw new ApiError({
      status: 401,
      ma: 'Q01',
      thongBao: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    });
  }
  return sessionUser;
}

function assertMockAdmin() {
  const sessionUser = assertMockLoggedIn();
  if (sessionUser.vaiTro !== ROLES.ADMIN) {
    throw new ApiError({
      status: 403,
      ma: 'Q02',
      thongBao: 'Chỉ Quản trị viên mới có quyền thêm, sửa hoặc ngừng sử dụng phòng họp.',
    });
  }
  return sessionUser;
}

function normalizeRoomPayload(payload) {
  const tenPhong = (payload.tenPhong || '').trim();
  const viTri = (payload.viTri || '').trim();
  const rawCapacity = payload.sucChua;
  const sucChua =
    rawCapacity === '' || rawCapacity === null || rawCapacity === undefined
      ? NaN
      : Number(rawCapacity);
  const moTaTrimmed = (payload.moTa || '').trim();
  const moTa = moTaTrimmed ? moTaTrimmed : null;
  const trangThai = payload.trangThai || 'HOAT_DONG';

  return { tenPhong, viTri, sucChua, moTa, trangThai };
}

function validateMockRoomPayload(body, excludeMaPhong = null) {
  if (!body.tenPhong || !body.viTri) {
    throw new ApiError({
      status: 400,
      ma: 'PH02',
      thongBao: 'Vui lòng nhập đầy đủ tên phòng và vị trí phòng họp.',
    });
  }

  if (body.tenPhong.length > 100) {
    throw new ApiError({
      status: 400,
      ma: 'PH02',
      thongBao: 'Tên phòng họp không được vượt quá 100 ký tự.',
    });
  }

  if (body.viTri.length > 150) {
    throw new ApiError({
      status: 400,
      ma: 'PH02',
      thongBao: 'Vị trí phòng họp không được vượt quá 150 ký tự.',
    });
  }

  if (!Number.isInteger(body.sucChua) || body.sucChua <= 0) {
    throw new ApiError({
      status: 400,
      ma: 'PH02',
      thongBao: 'Sức chứa phòng họp phải là số nguyên lớn hơn 0.',
    });
  }

  if (body.moTa && body.moTa.length > 500) {
    throw new ApiError({
      status: 400,
      ma: 'PH02',
      thongBao: 'Mô tả tiện ích không được vượt quá 500 ký tự.',
    });
  }

  if (!ROOM_STATUSES.includes(body.trangThai)) {
    throw new ApiError({
      status: 400,
      ma: 'PH02',
      thongBao: 'Trạng thái phòng họp không hợp lệ.',
    });
  }

  if (findMockRoomByName(body.tenPhong, excludeMaPhong)) {
    throw new ApiError({
      status: 409,
      ma: 'PH01',
      thongBao: `Tên phòng "${body.tenPhong}" đã tồn tại trong hệ thống. Vui lòng chọn tên khác.`,
    });
  }
}

/**
 * GET /api/phong-hop
 */
export async function getRooms() {
  if (!USE_MOCK) {
    return api.get('/api/phong-hop');
  }

  await delay(200);
  assertMockLoggedIn();
  return getMockRoomList();
}

/**
 * GET /api/phong-hop/{ma}
 */
export async function getRoomById(maPhong) {
  if (!USE_MOCK) {
    return api.get(`/api/phong-hop/${maPhong}`);
  }

  await delay(140);
  assertMockLoggedIn();

  const room = findMockRoomById(maPhong);
  if (!room) {
    throw new ApiError({
      status: 404,
      ma: 'DL02',
      thongBao: 'Không tìm thấy thông tin phòng họp.',
    });
  }
  return room;
}

/**
 * POST /api/phong-hop
 * Body: { tenPhong, viTri, sucChua, moTa, trangThai }
 */
export async function createRoom(payload) {
  const body = normalizeRoomPayload(payload);

  if (!USE_MOCK) {
    return api.post('/api/phong-hop', body);
  }

  await delay(260);
  assertMockAdmin();
  validateMockRoomPayload(body, null);
  return addMockRoom(body);
}

/**
 * PUT /api/phong-hop/{ma}
 * Body: { tenPhong, viTri, sucChua, moTa, trangThai }
 */
export async function updateRoom(maPhong, payload) {
  const body = normalizeRoomPayload(payload);

  if (!USE_MOCK) {
    return api.put(`/api/phong-hop/${maPhong}`, body);
  }

  await delay(260);
  assertMockAdmin();

  const existing = findMockRoomById(maPhong);
  if (!existing) {
    throw new ApiError({
      status: 404,
      ma: 'DL02',
      thongBao: 'Không tìm thấy phòng họp cần cập nhật.',
    });
  }

  validateMockRoomPayload(body, maPhong);
  return updateMockRoom(maPhong, body);
}

/**
 * POST /api/phong-hop/{ma}/ngung-su-dung
 * "Xoa" phong = doi trangThai sang NGUNG_SU_DUNG, khong xoa dong.
 */
export async function deactivateRoom(maPhong) {
  if (!USE_MOCK) {
    return api.post(`/api/phong-hop/${maPhong}/ngung-su-dung`);
  }

  await delay(240);
  assertMockAdmin();

  const existing = findMockRoomById(maPhong);
  if (!existing) {
    throw new ApiError({
      status: 404,
      ma: 'DL02',
      thongBao: 'Không tìm thấy phòng họp cần ngừng sử dụng.',
    });
  }

  return deactivateMockRoom(maPhong);
}

/**
 * GET /api/phong-hop/trong?gioNhan=&gioTra=&soNguoi=&viTri= (STT 9 - UC13, UC18)
 * - Quyen: NGUOI_DAT_LICH tro len (ADMIN, NGUOI_DAT_LICH)
 * - gioNhan, gioTra bat buoc, dinh dang "YYYY-MM-DDTHH:mm:ss" (gio VN, KHONG co Z)
 * - soNguoi (tinh ca nguoi tao) va viTri co the bo trong
 * - Tra: [{ maPhong, tenPhong, viTri, sucChua, moTa, biHanChe, lyDoHanChe }]
 * - Loi khung gio / so nguoi: 400 PT01
 */
export async function getAvailableRooms({ gioNhan, gioTra, soNguoi = '', viTri = '' } = {}) {
  const startStr = (gioNhan || '').trim();
  const endStr = (gioTra || '').trim();
  const locationStr = (viTri || '').trim();
  const hasCapacity = soNguoi !== '' && soNguoi !== null && soNguoi !== undefined;
  const parsedCapacity = hasCapacity ? Number(soNguoi) : null;

  if (!USE_MOCK) {
    const params = new URLSearchParams();
    if (startStr) params.set('gioNhan', startStr);
    if (endStr) params.set('gioTra', endStr);
    if (hasCapacity) params.set('soNguoi', String(soNguoi).trim());
    if (locationStr) params.set('viTri', locationStr);
    return api.get(`/api/phong-hop/trong?${params.toString()}`);
  }

  await delay(220);
  const sessionUser = assertMockLoggedIn();
  if (!hasMinRole(sessionUser.vaiTro, ROLES.NGUOI_DAT_LICH)) {
    throw new ApiError({
      status: 403,
      ma: 'Q02',
      thongBao: 'Chỉ Người đặt lịch hoặc Quản trị viên mới có quyền tra cứu phòng trống.',
    });
  }

  // UC13 ngoai le 4a (khop sp_xem_phong_trong)
  const startDate = parseApiDateTime(startStr);
  const endDate = parseApiDateTime(endStr);
  if (!startDate || !endDate || endDate.getTime() <= startDate.getTime()) {
    throw new ApiError({
      status: 400,
      ma: 'PT01',
      thongBao:
        'Vui lòng nhập đầy đủ khung giờ và đảm bảo thời gian trả phòng lớn hơn thời gian nhận phòng',
    });
  }

  // UC13 ngoai le 4b (khop sp_xem_phong_trong)
  if (hasCapacity && (!Number.isInteger(parsedCapacity) || parsedCapacity <= 0)) {
    throw new ApiError({
      status: 400,
      ma: 'PT01',
      thongBao: 'Sức chứa tối thiểu phải là số nguyên dương lớn hơn 0',
    });
  }

  return queryMockAvailableRooms({
    maNguoiDung: sessionUser.maNguoiDung,
    gioNhan: startStr,
    gioTra: endStr,
    soNguoi: parsedCapacity,
    viTri: locationStr,
  });
}

/**
 * POST /api/cuoc-hop/{ma}/dat-phong (STT 10 - UC15, UC18, UC19)
 * Body: { maPhong, thoiGianNhanPhong, thoiGianTraPhong }
 * Tra ve: { maDatPhong }
 *
 * Thu tu kiem tra khop sp_dat_phong_hop (US39) va Danh_sach_API.md:
 *   Q01 (401) -> DL02 (404) -> CH01 (403) -> DP03 (403) -> CH02 (409) -> CH09 (409)
 *   -> DP06 (400) -> DP07 (403, RB31) -> DP08 (409, RB22) -> DP09 (409, RB30)
 *   -> DP10 (409, RB28) -> DP11 (400, RB09) -> DP12 (400, RB29).
 */
export async function bookRoomForMeeting(maCuocHop, payload) {
  const body = {
    maPhong:
      payload?.maPhong !== '' && payload?.maPhong !== null && payload?.maPhong !== undefined
        ? Number(payload.maPhong)
        : null,
    thoiGianNhanPhong: (payload?.thoiGianNhanPhong || '').trim(),
    thoiGianTraPhong: (payload?.thoiGianTraPhong || '').trim(),
  };

  if (!USE_MOCK) {
    return api.post(`/api/cuoc-hop/${maCuocHop}/dat-phong`, body);
  }

  await delay(280);
  const sessionUser = assertMockLoggedIn();

  const meeting = findMockMeetingById(maCuocHop);
  if (!meeting) {
    throw new ApiError({
      status: 404,
      ma: 'DL02',
      thongBao: 'Không tìm thấy cuộc họp cần đặt phòng.',
    });
  }

  if (meeting.maNguoiTao !== sessionUser.maNguoiDung) {
    throw new ApiError({
      status: 403,
      ma: 'CH01',
      thongBao: 'Chỉ người tạo cuộc họp mới có quyền đặt phòng cho cuộc họp này.',
    });
  }

  if (!hasMinRole(sessionUser.vaiTro, ROLES.NGUOI_DAT_LICH)) {
    throw new ApiError({
      status: 403,
      ma: 'DP03',
      thongBao: 'Tài khoản của bạn không có quyền đặt phòng họp.',
    });
  }

  if (meeting.trangThai !== 'DA_LEN_LICH') {
    throw new ApiError({
      status: 409,
      ma: 'CH02',
      thongBao: 'Cuộc họp không còn ở trạng thái Đã lên lịch nên không thể đặt phòng.',
    });
  }

  if (meeting.datPhong) {
    throw new ApiError({
      status: 409,
      ma: 'CH09',
      thongBao:
        'Cuộc họp này đã có phòng họp được đặt. Vui lòng hủy lượt đặt phòng hiện tại trước khi đặt phòng mới.',
    });
  }

  // DP06: thieu phong, gio nhan hoac gio tra
  const reqStart = parseApiDateTime(body.thoiGianNhanPhong);
  const reqEnd = parseApiDateTime(body.thoiGianTraPhong);
  if (!body.maPhong || Number.isNaN(body.maPhong) || !reqStart || !reqEnd) {
    throw new ApiError({
      status: 400,
      ma: 'DP06',
      thongBao: 'Vui lòng chọn phòng họp và nhập đầy đủ thời gian nhận – trả phòng.',
    });
  }

  // CH08 (Ban 2): gio nhan phong da qua
  if (isPastDateTime(body.thoiGianNhanPhong)) {
    throw new ApiError({
      status: 400,
      ma: 'CH08',
      thongBao: 'Giờ nhận phòng đã qua, vui lòng chọn giờ muộn hơn.',
    });
  }

  // DP07 (RB31): nguoi dat bi han che phong nay
  const restriction = getMockRoomRestriction(sessionUser.maNguoiDung, body.maPhong);
  if (restriction) {
    const suffix = restriction.lyDo ? `. Lý do: ${restriction.lyDo}` : '';
    throw new ApiError({
      status: 403,
      ma: 'DP07',
      thongBao: `Bạn không được phép đặt phòng họp này${suffix}`,
    });
  }

  // DP08 (RB22): phong khong ton tai, bao tri hoac ngung su dung
  const room = findMockRoomById(body.maPhong);
  if (!room) {
    throw new ApiError({
      status: 409,
      ma: 'DP08',
      thongBao: 'Phòng họp không tồn tại.',
    });
  }
  if (room.trangThai !== 'HOAT_DONG') {
    throw new ApiError({
      status: 409,
      ma: 'DP08',
      thongBao: 'Phòng họp hiện đang bảo trì hoặc ngừng sử dụng, không thể đặt.',
    });
  }

  // DP09 (RB30): suc chua khong du cho so luong nguoi tham du (tinh ca nguoi tao)
  const totalParticipants = Array.isArray(meeting.dsNguoiThamDu)
    ? meeting.dsNguoiThamDu.length
    : 1;
  if (room.sucChua < totalParticipants) {
    throw new ApiError({
      status: 409,
      ma: 'DP09',
      thongBao: `Sức chứa phòng họp (${room.sucChua} chỗ) không đủ cho ${totalParticipants} người tham dự của cuộc họp.`,
    });
  }

  // DP10 (RB28): trung khung gio voi luot DA_DAT khac (tra dung luc luot sau nhan KHONG trung)
  const activeBookings = getAllActiveMockBookings();
  const isOverlapping = activeBookings.some((b) => {
    if (b.maPhong !== room.maPhong) return false;
    const bookStart = parseApiDateTime(b.thoiGianNhanPhong);
    const bookEnd = parseApiDateTime(b.thoiGianTraPhong);
    if (!bookStart || !bookEnd) return false;
    return (
      reqStart.getTime() < bookEnd.getTime() && reqEnd.getTime() > bookStart.getTime()
    );
  });
  if (isOverlapping) {
    throw new ApiError({
      status: 409,
      ma: 'DP10',
      thongBao:
        'Phòng họp đã được đặt trong khung giờ này. Vui lòng chọn phòng hoặc khung giờ khác.',
    });
  }

  // DP11 (RB09): gio tra phai lon hon gio nhan
  if (reqEnd.getTime() <= reqStart.getTime()) {
    throw new ApiError({
      status: 400,
      ma: 'DP11',
      thongBao: 'Thời gian trả phòng phải lớn hơn thời gian nhận phòng.',
    });
  }

  // DP12 (RB29): gio nhan - tra phai bao tron gio hop
  const meetingStart = parseApiDateTime(meeting.thoiGianBatDau);
  const meetingEnd = parseApiDateTime(meeting.thoiGianKetThuc);
  if (
    meetingStart &&
    meetingEnd &&
    (reqStart.getTime() > meetingStart.getTime() ||
      reqEnd.getTime() < meetingEnd.getTime())
  ) {
    throw new ApiError({
      status: 400,
      ma: 'DP12',
      thongBao: 'Thời gian nhận – trả phòng phải bao trọn thời gian diễn ra cuộc họp.',
    });
  }

  return assignMockMeetingRoomBooking(meeting, {
    maPhong: room.maPhong,
    tenPhong: room.tenPhong,
    thoiGianNhanPhong: body.thoiGianNhanPhong,
    thoiGianTraPhong: body.thoiGianTraPhong,
  });
}

/**
 * POST /api/dat-phong/{ma}/huy (STT 12 - UC16)
 * Body: { lyDoHuy } (bat buoc RB35, toi da 500 ky tu)
 * Quy tac:
 *   - Chi nguoi tao cuoc hop moi duoc huy dat phong (CH01 403)
 *   - Cuoc hop con o trang thai DA_LEN_LICH (CH02 409)
 *   - Luot dat phong da huy truoc do -> CH07 409
 *   - Thieu ly do huy -> CH04 400; qua 500 ky tu -> DL01 400
 *   - Chi doi dat_phong sang DA_HUY, cuoc hop giu nguyen.
 */
export async function cancelRoomBooking(maDatPhong, payload) {
  const lyDoHuy = (payload?.lyDoHuy || '').trim();
  const body = { lyDoHuy };

  if (!USE_MOCK) {
    return api.post(`/api/dat-phong/${maDatPhong}/huy`, body);
  }

  await delay(240);
  const sessionUser = assertMockLoggedIn();

  const ctx = findMockBookingContextById(maDatPhong);
  if (!ctx) {
    throw new ApiError({
      status: 404,
      ma: 'DL02',
      thongBao: 'Không tìm thấy lượt đặt phòng cần hủy.',
    });
  }

  if (ctx.alreadyCancelled) {
    throw new ApiError({
      status: 409,
      ma: 'CH07',
      thongBao: 'Lượt đặt phòng này đã được hủy trước đó.',
    });
  }

  const { meeting } = ctx;
  if (meeting.maNguoiTao !== sessionUser.maNguoiDung) {
    throw new ApiError({
      status: 403,
      ma: 'CH01',
      thongBao: 'Chỉ người tạo cuộc họp mới có quyền hủy đặt phòng này.',
    });
  }

  if (meeting.trangThai !== 'DA_LEN_LICH') {
    throw new ApiError({
      status: 409,
      ma: 'CH02',
      thongBao: 'Cuộc họp không còn ở trạng thái Đã lên lịch nên không thể hủy đặt phòng.',
    });
  }

  if (!lyDoHuy) {
    throw new ApiError({
      status: 400,
      ma: 'CH04',
      thongBao: 'Vui lòng nhập lý do hủy đặt phòng.',
    });
  }

  if (lyDoHuy.length > 500) {
    throw new ApiError({
      status: 400,
      ma: 'DL01',
      thongBao: 'Lý do hủy đặt phòng không được vượt quá 500 ký tự.',
    });
  }

  return cancelMockMeetingRoomBooking(meeting, lyDoHuy);
}
