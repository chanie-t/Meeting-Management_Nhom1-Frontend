/**
 * apiClient.js
 * Dung chung cho moi API trong Danh_sach_API.md:
 * - Chi goi duong dan /api/... (Vite proxy tu chuyen sang cong 8080)
 * - Luon gui cookie phien (credentials: 'include')
 * - Tu dong doc cookie XSRF-TOKEN va gan header X-XSRF-TOKEN cho POST/PUT/DELETE
 * - Chuan hoa loi tra ve dang { status, ma, thongBao }
 */

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

function getCookie(name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export class ApiError extends Error {
  constructor({ status, ma, thongBao }) {
    super(thongBao || 'Hệ thống gặp lỗi, vui lòng thử lại');
    this.name = 'ApiError';
    this.status = status;
    this.ma = ma || 'HT01';
    this.thongBao = thongBao || 'Hệ thống gặp lỗi, vui lòng thử lại';
  }
}

export async function apiRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = {
    Accept: 'application/json',
    ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const xsrfToken = getCookie('XSRF-TOKEN');
    if (xsrfToken) {
      headers['X-XSRF-TOKEN'] = xsrfToken;
    }
  }

  const response = await fetch(path, {
    ...options,
    method,
    headers,
    credentials: 'include',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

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
    data = await response.text();
  }

  if (!response.ok) {
    const ma = data && typeof data === 'object' ? data.ma : undefined;
    const thongBao =
      data && typeof data === 'object' && data.thongBao
        ? data.thongBao
        : response.status === 401
          ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
          : response.status === 403
            ? 'Bạn không có quyền thực hiện thao tác này.'
            : response.status === 404
              ? 'Không tìm thấy dữ liệu yêu cầu.'
              : 'Hệ thống gặp lỗi, vui lòng thử lại sau.';

    throw new ApiError({ status: response.status, ma, thongBao });
  }

  return data;
}

export const api = {
  get: (path, options) => apiRequest(path, { ...options, method: 'GET' }),
  post: (path, body, options) => apiRequest(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => apiRequest(path, { ...options, method: 'PUT', body }),
  delete: (path, options) => apiRequest(path, { ...options, method: 'DELETE' }),
};
