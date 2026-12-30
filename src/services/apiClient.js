/**
 * apiClient.js
 * Module goi API dung chung cho toan bo du an (STT 5, 6, 7, 8, 9, 10, 11, 12, 13, 14):
 * - Chi goi duong dan tuong doi /api/... (Vite proxy tu chuyen sang cong 8080)
 * - Luon gui cookie phien (credentials: 'include'), KHONG dung localStorage/sessionStorage
 * - Tu dong doc cookie XSRF-TOKEN va gan header X-XSRF-TOKEN cho POST / PUT / PATCH / DELETE
 * - Chuan hoa loi tra ve dang { status, ma, thongBao } de UI hien thi nguyen van thongBao
 * - Ho tro callback onUnauthorized khi phien het han (401) o cac API nghiep vu
 */

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

let unauthorizedHandler = null;

/**
 * Dang ky ham xu ly khi API tra 401 (het phien giua chung).
 * AuthProvider dang ky ham nay de xoa trang thai user -> ProtectedRoute tu chuyen /dang-nhap.
 */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

export function getCookie(name) {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export class ApiError extends Error {
  constructor({ status, ma, thongBao }) {
    const safeMessage = thongBao || 'Hệ thống gặp lỗi, vui lòng thử lại sau.';
    super(safeMessage);
    this.name = 'ApiError';
    this.status = status;
    this.ma = ma || 'HT01';
    this.thongBao = safeMessage;
  }
}

function getFallbackErrorMeta(status) {
  switch (status) {
    case 400:
      return { ma: 'DL01', thongBao: 'Dữ liệu gửi lên không hợp lệ. Vui lòng kiểm tra lại.' };
    case 401:
      return { ma: 'Q01', thongBao: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' };
    case 403:
      return { ma: 'Q02', thongBao: 'Bạn không có quyền thực hiện thao tác này.' };
    case 404:
      return { ma: 'DL02', thongBao: 'Không tìm thấy dữ liệu yêu cầu.' };
    case 409:
      return { ma: 'DL01', thongBao: 'Thao tác không thể thực hiện do xung đột dữ liệu.' };
    default:
      return { ma: 'HT01', thongBao: 'Hệ thống gặp lỗi, vui lòng thử lại sau.' };
  }
}

export async function apiRequest(path, options = {}) {
  const { skipAuthRedirect = false, body, headers: customHeaders, method: rawMethod, ...rest } = options;
  const method = (rawMethod || 'GET').toUpperCase();

  const headers = {
    Accept: 'application/json',
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(customHeaders || {}),
  };

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const xsrfToken = getCookie('XSRF-TOKEN');
    if (xsrfToken) {
      headers['X-XSRF-TOKEN'] = xsrfToken;
    }
  }

  let response;
  try {
    response = await fetch(path, {
      ...rest,
      method,
      headers,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError({
      status: 0,
      ma: 'HT01',
      thongBao: 'Không thể kết nối tới máy chủ. Vui lòng kiểm tra lại kết nối và thử lại.',
    });
  }

  if (response.status === 204) {
    return null;
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    try {
      data = await response.text();
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const fallback = getFallbackErrorMeta(response.status);
    const hasApiBody = data && typeof data === 'object';
    const ma = hasApiBody && data.ma ? data.ma : fallback.ma;
    // Quy uoc #7: uu tien hien thi NGUYEN VAN thongBao do Backend tra ve
    const thongBao = hasApiBody && data.thongBao ? data.thongBao : fallback.thongBao;

    if (response.status === 401 && !skipAuthRedirect && unauthorizedHandler) {
      unauthorizedHandler();
    }

    throw new ApiError({ status: response.status, ma, thongBao });
  }

  return data;
}

export const api = {
  get: (path, options) => apiRequest(path, { ...options, method: 'GET' }),
  post: (path, body, options) => apiRequest(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => apiRequest(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => apiRequest(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => apiRequest(path, { ...options, method: 'DELETE' }),
};
