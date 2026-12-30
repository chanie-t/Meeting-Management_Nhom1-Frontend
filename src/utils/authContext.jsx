import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, USE_MOCK } from '../services/apiClient';
import { ROLES } from './constants';

const MOCK_USERS = {
  ADMIN: {
    maNguoiDung: 1,
    hoTen: 'Nguyễn Thùy Trang',
    email: 'admin@nhom1.vn',
    vaiTro: ROLES.ADMIN,
  },
  NGUOI_DAT_LICH: {
    maNguoiDung: 4,
    hoTen: 'Phan Văn Phát',
    email: 'phat.pv@nhom1.vn',
    vaiTro: ROLES.NGUOI_DAT_LICH,
  },
  NGUOI_THAM_DU: {
    maNguoiDung: 5,
    hoTen: 'Nguyễn Anh Quân',
    email: 'quan.na@nhom1.vn',
    vaiTro: ROLES.NGUOI_THAM_DU,
  },
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(USE_MOCK ? MOCK_USERS.ADMIN : null);
  const [loading, setLoading] = useState(!USE_MOCK);

  // Khi tat mock (ghep API that), tu dong goi GET /api/toi de kiem tra phien dang nhap
  const fetchCurrentUser = useCallback(async () => {
    if (USE_MOCK) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const me = await api.get('/api/toi');
      setUser(me);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const logout = useCallback(async () => {
    if (USE_MOCK) {
      setUser(null);
      return;
    }
    try {
      await api.post('/api/dang-xuat');
    } finally {
      setUser(null);
    }
  }, []);

  // Chi dung trong che do du lieu gia de TV4/TV5 thu nhanh menu theo 3 vai tro
  const switchMockRole = useCallback((role) => {
    if (!USE_MOCK) return;
    setUser(MOCK_USERS[role] || MOCK_USERS.NGUOI_DAT_LICH);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        isMockMode: USE_MOCK,
        refreshUser: fetchCurrentUser,
        logout,
        switchMockRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth phai duoc dung ben trong AuthProvider');
  }
  return ctx;
}
