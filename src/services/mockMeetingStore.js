/**
 * mockMeetingStore.js
 * Kho du lieu gia cho cuoc_hop, nguoi_tham_du, dat_phong (dung chung in-memory voi mockUserStore.js).
 * - Khi tao cuoc hop & moi nguoi dung khac -> dang xuat -> dang nhap bang tai khoan duoc moi
 *   se thay ngay cuoc hop trong danh sach "/" va xem duoc chi tiet "/cuoc-hop/:ma" (khong thay maQrCheckin).
 * - Khop 100% ten truong Danh_sach_API.md (Ban 2).
 */

import {
  buildRelativeApiDateTime,
  formatDateTimeForApi,
  parseApiDateTime,
} from '../utils/dateTime';
import { findMockUserById } from './mockUserStore';

const mockMeetings = [
  {
    maCuocHop: 101,
    tieuDe: 'Họp giao ban đầu tuần Nhóm 1',
    noiDung:
      'Rà soát tiến độ Sprint 3, kiểm tra danh sách API đã ghép giữa Frontend và Backend, phân công test chéo.',
    thoiGianBatDau: buildRelativeApiDateTime(1, 9, 0),
    thoiGianKetThuc: buildRelativeApiDateTime(1, 10, 30),
    trangThai: 'DA_LEN_LICH',
    lyDoHuy: null,
    maNguoiTao: 4, // Phan Van Phat (NGUOI_DAT_LICH)
    maQrCheckin: 'QR-NHOM1-101-A9X2',
    datPhong: {
      maDatPhong: 501,
      maPhong: 3,
      tenPhong: 'Phòng họp A301',
      thoiGianNhanPhong: buildRelativeApiDateTime(1, 8, 45),
      thoiGianTraPhong: buildRelativeApiDateTime(1, 10, 45),
    },
    dsNguoiThamDu: [
      { maNguoiDung: 4, vaiTroHop: 'NGUOI_CHU_TRI', trangThaiPhanHoi: 'DONG_Y' },
      { maNguoiDung: 1, vaiTroHop: 'THU_KY', trangThaiPhanHoi: 'DONG_Y' },
      { maNguoiDung: 5, vaiTroHop: 'THANH_VIEN', trangThaiPhanHoi: 'CHO_PHAN_HOI' },
    ],
  },
  {
    maCuocHop: 102,
    tieuDe: 'Lập kế hoạch triển khai nghiệm thu đợt 2',
    noiDung:
      'Thống nhất kịch bản test 10 bước và chuẩn bị dữ liệu mẫu cho buổi báo cáo cuối tuần.',
    thoiGianBatDau: buildRelativeApiDateTime(1, 14, 0),
    thoiGianKetThuc: buildRelativeApiDateTime(1, 15, 30),
    trangThai: 'DA_LEN_LICH',
    lyDoHuy: null,
    maNguoiTao: 1, // Nguyen Thuy Trang (ADMIN)
    maQrCheckin: 'QR-NHOM1-102-K4P8',
    datPhong: null, // Chua dat phong -> de test nut "Dat phong hop"
    dsNguoiThamDu: [
      { maNguoiDung: 1, vaiTroHop: 'NGUOI_CHU_TRI', trangThaiPhanHoi: 'DONG_Y' },
      { maNguoiDung: 6, vaiTroHop: 'THANH_VIEN', trangThaiPhanHoi: 'CHO_PHAN_HOI' },
    ],
  },
  {
    maCuocHop: 103,
    tieuDe: 'Review giao diện Quản lý lịch họp & Phòng họp',
    noiDung: 'Kiểm tra đồng bộ UI giữa TV4 và TV5 trước khi gộp nhánh develop.',
    thoiGianBatDau: buildRelativeApiDateTime(0, 14, 0),
    thoiGianKetThuc: buildRelativeApiDateTime(0, 15, 30),
    trangThai: 'DANG_DIEN_RA',
    lyDoHuy: null,
    maNguoiTao: 6, // Bui Hong Tuoi (NGUOI_DAT_LICH)
    maQrCheckin: 'QR-NHOM1-103-M7Q1',
    datPhong: {
      maDatPhong: 502,
      maPhong: 5,
      tenPhong: 'Phòng họp B202',
      thoiGianNhanPhong: buildRelativeApiDateTime(0, 13, 45),
      thoiGianTraPhong: buildRelativeApiDateTime(0, 15, 45),
    },
    dsNguoiThamDu: [
      { maNguoiDung: 6, vaiTroHop: 'NGUOI_CHU_TRI', trangThaiPhanHoi: 'DONG_Y' },
      { maNguoiDung: 1, vaiTroHop: 'THANH_VIEN', trangThaiPhanHoi: 'DONG_Y' },
      { maNguoiDung: 4, vaiTroHop: 'THU_KY', trangThaiPhanHoi: 'DONG_Y' },
      { maNguoiDung: 5, vaiTroHop: 'THANH_VIEN', trangThaiPhanHoi: 'DONG_Y' },
    ],
  },
  {
    maCuocHop: 104,
    tieuDe: 'Tổng kết Sprint 2 – Chốt đặc tả API Bản 2',
    noiDung: 'Chốt 4 điểm bổ sung Bản 2: CH08, PH03, CH09 và lộ trình ghép BE-FE.',
    thoiGianBatDau: buildRelativeApiDateTime(-2, 15, 0),
    thoiGianKetThuc: buildRelativeApiDateTime(-2, 16, 30),
    trangThai: 'HOAN_THANH',
    lyDoHuy: null,
    maNguoiTao: 4,
    maQrCheckin: 'QR-NHOM1-104-Z3W9',
    datPhong: {
      maDatPhong: 503,
      maPhong: 1,
      tenPhong: 'Phòng họp A101',
      thoiGianNhanPhong: buildRelativeApiDateTime(-2, 14, 45),
      thoiGianTraPhong: buildRelativeApiDateTime(-2, 16, 45),
    },
    dsNguoiThamDu: [
      { maNguoiDung: 4, vaiTroHop: 'NGUOI_CHU_TRI', trangThaiPhanHoi: 'DONG_Y' },
      { maNguoiDung: 5, vaiTroHop: 'THANH_VIEN', trangThaiPhanHoi: 'DONG_Y' },
      { maNguoiDung: 6, vaiTroHop: 'THANH_VIEN', trangThaiPhanHoi: 'TU_CHOI' },
    ],
  },
  {
    maCuocHop: 105,
    tieuDe: 'Họp đột xuất kế hoạch thiết bị phòng họp',
    noiDung: 'Trao đổi phương án mua sắm bổ sung micro hội nghị và màn hình tương tác.',
    thoiGianBatDau: buildRelativeApiDateTime(2, 10, 0),
    thoiGianKetThuc: buildRelativeApiDateTime(2, 11, 0),
    trangThai: 'DA_HUY',
    lyDoHuy: 'Dời sang đợt sau để tập trung hoàn thành 14 mục chính trước.',
    maNguoiTao: 1,
    maQrCheckin: 'QR-NHOM1-105-X8C5',
    datPhong: null,
    dsNguoiThamDu: [
      { maNguoiDung: 1, vaiTroHop: 'NGUOI_CHU_TRI', trangThaiPhanHoi: 'DONG_Y' },
      { maNguoiDung: 4, vaiTroHop: 'THANH_VIEN', trangThaiPhanHoi: 'CHO_PHAN_HOI' },
      { maNguoiDung: 5, vaiTroHop: 'THANH_VIEN', trangThaiPhanHoi: 'CHO_PHAN_HOI' },
    ],
  },
  {
    maCuocHop: 106,
    tieuDe: 'Họp rà soát nhanh trước giờ triển khai (đang trong 15p Check-in)',
    noiDung:
      'Cuộc họp mẫu đã bắt đầu 5 phút trước (trong khung 15 phút check-in RB36) để test Check-in, DD02, DD04 và CH03.',
    thoiGianBatDau: formatDateTimeForApi(new Date(Date.now() - 5 * 60 * 1000)),
    thoiGianKetThuc: formatDateTimeForApi(new Date(Date.now() + 55 * 60 * 1000)),
    trangThai: 'DA_LEN_LICH',
    lyDoHuy: null,
    maNguoiTao: 1, // Nguyen Thuy Trang (ADMIN)
    maQrCheckin: 'QR-NHOM1-106-T5R2',
    datPhong: null,
    dsNguoiThamDu: [
      {
        maNguoiDung: 1,
        vaiTroHop: 'NGUOI_CHU_TRI',
        trangThaiPhanHoi: 'DONG_Y',
        thoiGianCheckin: null,
        thoiGianCheckout: null,
      },
      {
        maNguoiDung: 4,
        vaiTroHop: 'THANH_VIEN',
        trangThaiPhanHoi: 'DONG_Y',
        thoiGianCheckin: null,
        thoiGianCheckout: null,
      },
      {
        maNguoiDung: 5,
        vaiTroHop: 'THANH_VIEN',
        trangThaiPhanHoi: 'CHO_PHAN_HOI',
        thoiGianCheckin: null,
        thoiGianCheckout: null,
      },
      {
        maNguoiDung: 6,
        vaiTroHop: 'THANH_VIEN',
        trangThaiPhanHoi: 'TU_CHOI',
        thoiGianCheckin: null,
        thoiGianCheckout: null,
      },
    ],
  },
  {
    maCuocHop: 107,
    tieuDe: 'Họp tổng kết ca làm việc (đang trong 15p Check-out)',
    noiDung:
      'Cuộc họp mẫu vừa kết thúc 5 phút trước (trong khung 15 phút check-out RB37) để test Check-out, DD04, DD05 và DD01.',
    thoiGianBatDau: formatDateTimeForApi(new Date(Date.now() - 65 * 60 * 1000)),
    thoiGianKetThuc: formatDateTimeForApi(new Date(Date.now() - 5 * 60 * 1000)),
    trangThai: 'DANG_DIEN_RA',
    lyDoHuy: null,
    maNguoiTao: 1, // Nguyen Thuy Trang (ADMIN)
    maQrCheckin: 'QR-NHOM1-107-C9K4',
    datPhong: null,
    dsNguoiThamDu: [
      {
        maNguoiDung: 1,
        vaiTroHop: 'NGUOI_CHU_TRI',
        trangThaiPhanHoi: 'DONG_Y',
        thoiGianCheckin: formatDateTimeForApi(new Date(Date.now() - 60 * 60 * 1000)),
        thoiGianCheckout: null,
      },
      {
        maNguoiDung: 5,
        vaiTroHop: 'THANH_VIEN',
        trangThaiPhanHoi: 'DONG_Y',
        thoiGianCheckin: formatDateTimeForApi(new Date(Date.now() - 62 * 60 * 1000)),
        thoiGianCheckout: null,
      },
      {
        maNguoiDung: 4,
        vaiTroHop: 'THANH_VIEN',
        trangThaiPhanHoi: 'DONG_Y',
        thoiGianCheckin: null,
        thoiGianCheckout: null,
      },
    ],
  },
];

// Ghi nhan thong bao MOI_HOP (chuan bi cho phan Thong bao sau nay)
const mockNotifications = [];

let nextMeetingId = 108;

function resolveUserName(maNguoiDung) {
  const user = findMockUserById(maNguoiDung);
  return user ? user.hoTen : `Người dùng #${maNguoiDung}`;
}

function isUserInMeeting(meeting, maNguoiDung) {
  if (meeting.maNguoiTao === maNguoiDung) return true;
  return meeting.dsNguoiThamDu.some((p) => p.maNguoiDung === maNguoiDung);
}

/**
 * Dinh dang 1 dong cho GET /api/cuoc-hop
 */
export function toMeetingListItem(meeting, currentUserId) {
  return {
    maCuocHop: meeting.maCuocHop,
    tieuDe: meeting.tieuDe,
    thoiGianBatDau: meeting.thoiGianBatDau,
    thoiGianKetThuc: meeting.thoiGianKetThuc,
    trangThai: meeting.trangThai,
    laNguoiTao: meeting.maNguoiTao === currentUserId,
    tenPhong: meeting.datPhong ? meeting.datPhong.tenPhong : null,
  };
}

/**
 * Dinh dang chi tiet cho GET /api/cuoc-hop/{ma}
 * maQrCheckin CHI tra khi laNguoiTao = true.
 */
export function toMeetingDetail(meeting, currentUserId) {
  const laNguoiTao = meeting.maNguoiTao === currentUserId;
  return {
    maCuocHop: meeting.maCuocHop,
    tieuDe: meeting.tieuDe,
    noiDung: meeting.noiDung || '',
    thoiGianBatDau: meeting.thoiGianBatDau,
    thoiGianKetThuc: meeting.thoiGianKetThuc,
    trangThai: meeting.trangThai,
    lyDoHuy: meeting.lyDoHuy || null,
    laNguoiTao,
    tenNguoiTao: resolveUserName(meeting.maNguoiTao),
    tenPhong: meeting.datPhong ? meeting.datPhong.tenPhong : null,
    dsNguoiThamDu: meeting.dsNguoiThamDu.map((p) => ({
      maNguoiDung: p.maNguoiDung,
      hoTen: resolveUserName(p.maNguoiDung),
      vaiTroHop: p.vaiTroHop,
      trangThaiPhanHoi: p.trangThaiPhanHoi,
    })),
    datPhong: meeting.datPhong ? { ...meeting.datPhong } : null,
    ...(laNguoiTao ? { maQrCheckin: meeting.maQrCheckin } : {}),
  };
}

export function getMockMeetingsForUser(currentUserId, { tuNgay = '', denNgay = '' } = {}) {
  return mockMeetings
    .filter((m) => isUserInMeeting(m, currentUserId))
    .filter((m) => {
      const startDateOnly = String(m.thoiGianBatDau).slice(0, 10);
      const endDateOnly = String(m.thoiGianKetThuc).slice(0, 10);
      if (tuNgay && endDateOnly < tuNgay) return false;
      if (denNgay && startDateOnly > denNgay) return false;
      return true;
    })
    .sort((a, b) => String(b.thoiGianBatDau).localeCompare(String(a.thoiGianBatDau)))
    .map((m) => toMeetingListItem(m, currentUserId));
}

export function findMockMeetingById(maCuocHop) {
  return mockMeetings.find((m) => m.maCuocHop === Number(maCuocHop)) || null;
}

export function canUserViewMockMeeting(meeting, currentUserId) {
  return isUserInMeeting(meeting, currentUserId);
}

/**
 * Kiem tra trung lich: tra [{ maNguoiDung, hoTen, batDau, ketThuc }]
 * Bo qua cuoc hop DA_HUY, nguoi TU_CHOI, va cuoc hop co ma = boQuaCuocHop.
 */
export function findMockScheduleConflicts({
  thoiGianBatDau,
  thoiGianKetThuc,
  dsNguoiMoi = [],
  boQuaCuocHop = null,
}) {
  const newStart = parseApiDateTime(thoiGianBatDau);
  const newEnd = parseApiDateTime(thoiGianKetThuc);
  if (!newStart || !newEnd || !Array.isArray(dsNguoiMoi) || dsNguoiMoi.length === 0) {
    return [];
  }

  const targetIds = new Set(dsNguoiMoi.map((id) => Number(id)));
  const skipId = boQuaCuocHop != null ? Number(boQuaCuocHop) : null;
  const conflicts = [];

  for (const meeting of mockMeetings) {
    if (meeting.trangThai === 'DA_HUY') continue;
    if (skipId != null && meeting.maCuocHop === skipId) continue;

    const existStart = parseApiDateTime(meeting.thoiGianBatDau);
    const existEnd = parseApiDateTime(meeting.thoiGianKetThuc);
    if (!existStart || !existEnd) continue;

    // Hai khoang [A, B) va [C, D) giao nhau khi A < D va B > C
    const isOverlapping = newStart.getTime() < existEnd.getTime() && newEnd.getTime() > existStart.getTime();
    if (!isOverlapping) continue;

    for (const participant of meeting.dsNguoiThamDu) {
      if (participant.trangThaiPhanHoi === 'TU_CHOI') continue;
      if (!targetIds.has(participant.maNguoiDung)) continue;

      conflicts.push({
        maNguoiDung: participant.maNguoiDung,
        hoTen: resolveUserName(participant.maNguoiDung),
        batDau: meeting.thoiGianBatDau,
        ketThuc: meeting.thoiGianKetThuc,
      });
    }
  }

  return conflicts;
}

export function addMockMeeting({
  creatorId,
  tieuDe,
  noiDung,
  thoiGianBatDau,
  thoiGianKetThuc,
  dsNguoiMoi = [],
  datPhong = null,
}) {
  const maCuocHop = nextMeetingId++;
  const uniqueInvitees = [...new Set(dsNguoiMoi.map((id) => Number(id)))].filter(
    (id) => id && id !== creatorId && Boolean(findMockUserById(id))
  );

  const dsNguoiThamDu = [
    { maNguoiDung: creatorId, vaiTroHop: 'NGUOI_CHU_TRI', trangThaiPhanHoi: 'DONG_Y' },
    ...uniqueInvitees.map((id) => ({
      maNguoiDung: id,
      vaiTroHop: 'THANH_VIEN',
      trangThaiPhanHoi: 'CHO_PHAN_HOI',
    })),
  ];

  const qrCode = `QR-NHOM1-${maCuocHop}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  const newMeeting = {
    maCuocHop,
    tieuDe: tieuDe.trim(),
    noiDung: (noiDung || '').trim(),
    thoiGianBatDau,
    thoiGianKetThuc,
    trangThai: 'DA_LEN_LICH',
    lyDoHuy: null,
    maNguoiTao: creatorId,
    maQrCheckin: qrCode,
    datPhong: datPhong ? { ...datPhong } : null,
    dsNguoiThamDu,
  };

  mockMeetings.unshift(newMeeting);

  // Ghi nhan thong bao MOI_HOP cho tung nguoi duoc moi
  uniqueInvitees.forEach((userId) => {
    mockNotifications.unshift({
      loai: 'MOI_HOP',
      maNguoiNhan: userId,
      maCuocHop,
      noiDung: `Bạn được mời tham dự cuộc họp "${newMeeting.tieuDe}".`,
    });
  });

  return {
    maCuocHop,
    canhBao: null,
  };
}

export function addMockParticipants(meeting, participants = []) {
  const added = [];
  for (const item of participants) {
    const userId = Number(item.maNguoiDung);
    const vaiTroHop = item.vaiTroHop === 'THU_KY' ? 'THU_KY' : 'THANH_VIEN';
    const entry = {
      maNguoiDung: userId,
      vaiTroHop,
      trangThaiPhanHoi: 'CHO_PHAN_HOI',
    };
    meeting.dsNguoiThamDu.push(entry);
    added.push(entry);
    mockNotifications.unshift({
      loai: 'MOI_HOP',
      maNguoiNhan: userId,
      maCuocHop: meeting.maCuocHop,
      noiDung: `Bạn được mời tham dự cuộc họp "${meeting.tieuDe}".`,
    });
  }
  return added;
}

/**
 * Tra toan bo luot dat phong tu mockMeetings de dong bo kiem tra trung gio (RB28)
 * cho STT 9 (Xem phong trong) & STT 10 (Dat phong).
 */
export function getAllMockMeetingRoomBookings() {
  return mockMeetings
    .filter((m) => m.datPhong && m.trangThai !== 'DA_HUY')
    .map((m) => ({
      maDatPhong: m.datPhong.maDatPhong,
      maCuocHop: m.maCuocHop,
      maPhong: m.datPhong.maPhong,
      thoiGianNhanPhong: m.datPhong.thoiGianNhanPhong,
      thoiGianTraPhong: m.datPhong.thoiGianTraPhong,
      trangThai: m.datPhong.trangThai || 'DA_DAT',
      lyDoHuy: m.datPhong.lyDoHuy || null,
    }));
}

let nextBookingId = 504;

// Luu lich su cac luot dat phong da huy (de mo phong ma loi CH07 neu huy lai)
const mockCancelledBookings = [];

/**
 * Gan luot dat phong moi (trangThai DA_DAT) cho cuoc hop trong Mock Mode (STT 10 - UC15).
 */
export function assignMockMeetingRoomBooking(
  meeting,
  { maPhong, tenPhong, thoiGianNhanPhong, thoiGianTraPhong }
) {
  const maDatPhong = nextBookingId++;
  meeting.datPhong = {
    maDatPhong,
    maPhong: Number(maPhong),
    tenPhong,
    thoiGianNhanPhong,
    thoiGianTraPhong,
    trangThai: 'DA_DAT',
  };
  return { maDatPhong };
}

/**
 * Tim luot dat phong theo maDatPhong (STT 12 - UC16):
 *   - Tra { meeting, booking, alreadyCancelled: false } neu dang DA_DAT
 *   - Tra { meeting: null, booking, alreadyCancelled: true } neu da huy truoc do (CH07)
 *   - Tra null neu khong ton tai (DL02)
 */
export function findMockBookingContextById(maDatPhong) {
  const targetId = Number(maDatPhong);
  const meeting = mockMeetings.find((m) => m.datPhong && m.datPhong.maDatPhong === targetId);
  if (meeting) {
    return {
      meeting,
      booking: meeting.datPhong,
      alreadyCancelled: meeting.datPhong.trangThai === 'DA_HUY',
    };
  }
  const cancelled = mockCancelledBookings.find((b) => b.maDatPhong === targetId);
  if (cancelled) {
    return {
      meeting: null,
      booking: cancelled,
      alreadyCancelled: true,
    };
  }
  return null;
}

/**
 * Huy luot dat phong (STT 12 - UC16):
 *   - Doi dat_phong sang DA_HUY kem lyDoHuy (RB35)
 *   - Giai phong phong (meeting.datPhong = null) nhung GIU NGUYEN cuoc hop
 */
export function cancelMockMeetingRoomBooking(meeting, lyDoHuy) {
  const cancelledRecord = {
    ...meeting.datPhong,
    maCuocHop: meeting.maCuocHop,
    trangThai: 'DA_HUY',
    lyDoHuy,
  };
  mockCancelledBookings.unshift(cancelledRecord);
  meeting.datPhong = null;
  return {
    maDatPhong: cancelledRecord.maDatPhong,
    trangThai: 'DA_HUY',
    lyDoHuy: cancelledRecord.lyDoHuy,
  };
}

/**
 * Cap nhat thong tin cuoc hop (STT 11 - UC02) va ghi nhan thong bao CAP_NHAT_LICH
 * cho cac nguoi tham du khac (bo qua nguoi tao va nguoi da TU_CHOI).
 */
export function updateMockMeetingRecord(
  meeting,
  { tieuDe, noiDung, thoiGianBatDau, thoiGianKetThuc }
) {
  meeting.tieuDe = tieuDe.trim();
  meeting.noiDung = (noiDung || '').trim();
  meeting.thoiGianBatDau = thoiGianBatDau;
  meeting.thoiGianKetThuc = thoiGianKetThuc;

  for (const participant of meeting.dsNguoiThamDu) {
    if (participant.maNguoiDung === meeting.maNguoiTao) continue;
    if (participant.trangThaiPhanHoi === 'TU_CHOI') continue;
    mockNotifications.unshift({
      loai: 'CAP_NHAT_LICH',
      maNguoiNhan: participant.maNguoiDung,
      maCuocHop: meeting.maCuocHop,
      noiDung: `Cuộc họp "${meeting.tieuDe}" vừa được cập nhật thông tin/thời gian.`,
    });
  }

  return toMeetingDetail(meeting, meeting.maNguoiTao);
}

/**
 * Huy cuoc hop (STT 13 - US2 / UC03) trong 1 thao tac dong bo:
 *   1. Doi cuoc_hop.trangThai = 'DA_HUY' va luu lyDoHuy (RB33)
 *   2. Neu co datPhong -> huy luon dat_phong sang DA_HUY va giai phong phong (trong lai o /phong-trong)
 *   3. Gui thong bao HUY_HOP cho tung nguoi tham du khac (bo qua nguoi tao va nguoi da TU_CHOI)
 *   // TODO (nhom Thiet bi sau 14 STT): bo sung huy cac luot dat_thiet_bi kem theo tai day.
 */
export function cancelMockMeetingRecord(meeting, lyDoHuy) {
  const trimmedReason = lyDoHuy.trim();
  const cancelledRoom = meeting.datPhong ? { ...meeting.datPhong } : null;

  meeting.trangThai = 'DA_HUY';
  meeting.lyDoHuy = trimmedReason;

  if (meeting.datPhong) {
    cancelMockMeetingRoomBooking(meeting, `Tự động hủy do cuộc họp bị hủy: ${trimmedReason}`);
  }

  for (const participant of meeting.dsNguoiThamDu) {
    if (participant.maNguoiDung === meeting.maNguoiTao) continue;
    if (participant.trangThaiPhanHoi === 'TU_CHOI') continue;
    mockNotifications.unshift({
      loai: 'HUY_HOP',
      maNguoiNhan: participant.maNguoiDung,
      maCuocHop: meeting.maCuocHop,
      noiDung: `Cuộc họp "${meeting.tieuDe}" đã bị hủy. Lý do: ${trimmedReason}`,
    });
  }

  return {
    maCuocHop: meeting.maCuocHop,
    trangThai: 'DA_HUY',
    lyDoHuy: trimmedReason,
    daHuyPhong: Boolean(cancelledRoom),
    tenPhongDaHuy: cancelledRoom ? cancelledRoom.tenPhong : null,
  };
}

/**
 * Tim cuoc hop theo maQrCheckin (STT 14 - UC10, UC11).
 */
export function findMockMeetingByQrCode(maQrCheckin) {
  const normalized = String(maQrCheckin || '').trim().toUpperCase();
  if (!normalized) return null;
  return (
    mockMeetings.find((m) => String(m.maQrCheckin || '').toUpperCase() === normalized) || null
  );
}

/**
 * Tinh trangThaiDiemDanh theo dung logic View v_diem_danh (CSDL Sprint 1):
 *   - Cuoc hop DA_HUY -> CUOC_HOP_HUY
 *   - Phan hoi TU_CHOI -> TU_CHOI
 *   - Da co thoiGianCheckin -> CO_MAT
 *   - Chua check-in va da qua thoiGianBatDau + 15 phut -> VANG
 *   - Con lai -> CHUA_DEN
 */
export function computeMockAttendanceStatus(meeting, participant, nowMs = Date.now()) {
  if (meeting.trangThai === 'DA_HUY') return 'CUOC_HOP_HUY';
  if (participant.trangThaiPhanHoi === 'TU_CHOI') return 'TU_CHOI';
  if (participant.thoiGianCheckin) return 'CO_MAT';
  const start = parseApiDateTime(meeting.thoiGianBatDau);
  if (start && nowMs > start.getTime() + 15 * 60 * 1000) return 'VANG';
  return 'CHUA_DEN';
}

/**
 * Tra bang diem danh cho GET /api/cuoc-hop/{ma}/diem-danh (STT 14 - UC12).
 */
export function getMockAttendanceList(meeting) {
  const nowMs = Date.now();
  return (meeting.dsNguoiThamDu || []).map((p) => ({
    maNguoiDung: p.maNguoiDung,
    hoTen: resolveUserName(p.maNguoiDung),
    vaiTroHop: p.vaiTroHop,
    thoiGianCheckin: p.thoiGianCheckin || null,
    thoiGianCheckout: p.thoiGianCheckout || null,
    trangThaiDiemDanh: computeMockAttendanceStatus(meeting, p, nowMs),
  }));
}

/**
 * Danh sach ma QR mau phuc vu hop "Ma QR test nhanh (Mock)" tren trang /diem-danh.
 */
export function getMockQuickQrList() {
  const quickMeta = {
    106: { tag: 'Khung 15p Check-in', hint: 'Check-in OK (Trang/Phát/Quân) • Tươi bị DD02' },
    107: { tag: 'Khung 15p Check-out', hint: 'Check-out OK (Trang/Quân) • Phát bị DD05 • Tươi bị DD01' },
    101: { tag: 'Ngoài khung 15p', hint: 'Diễn ra ngày mai → test 409 DD03' },
    102: { tag: 'Test không trong họp', hint: 'Quân không trong DS → test 403 DD01' },
    105: { tag: 'Cuộc họp đã hủy', hint: 'Trạng thái DA_HUY → không cho check-in' },
  };

  return mockMeetings
    .filter((m) => quickMeta[m.maCuocHop])
    .map((m) => ({
      maCuocHop: m.maCuocHop,
      tieuDe: m.tieuDe,
      maQrCheckin: m.maQrCheckin,
      thoiGianBatDau: m.thoiGianBatDau,
      thoiGianKetThuc: m.thoiGianKetThuc,
      tag: quickMeta[m.maCuocHop].tag,
      hint: quickMeta[m.maCuocHop].hint,
    }));
}
