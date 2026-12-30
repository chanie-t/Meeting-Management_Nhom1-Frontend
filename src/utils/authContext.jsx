import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { setUnauthorizedHandler, USE_MOCK } from '../services/apiClient';
import {
  getCurrentUser,
  loginAccount,
  logoutAccount,
  setMockUserByRole,
} from '../services/authService';
import { hasMinRole as checkMinRole } from './constants';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // Phan biet nguoi dung chu dong bam Dang xuat voi truong hop chua dang nhap / het phien
  const explicitLogoutRef = useRef(false);

  // Khi mo web, tu dong goi GET /api/toi de kiem tra phien dang nhap hien tai
  const fetchCurrentUser = useCallback(async () => {
    setLoading(true);
    try {
      const me = await getCurrentUser();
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

  // Neu bat ky API nghiep vu nao tra 401 giua chung -> xoa user de ProtectedRoute chuyen ve /dang-nhap
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async ({ email, matKhau }) => {
    const loggedInUser = await loginAccount({ email, matKhau });
    explicitLogoutRef.current = false;
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const logout = useCallback(async () => {
    explicitLogoutRef.current = true;
    try {
      await logoutAccount();
    } finally {
      setUser(null);
    }
  }, []);

  const isExplicitLogout = useCallback(() => explicitLogoutRef.current, []);
  const resetExplicitLogout = useCallback(() => {
    explicitLogoutRef.current = false;
  }, []);

  // Kiem tra nguoi dung hien tai co dat vai tro toi thieu hay khong (ADMIN > NGUOI_DAT_LICH > NGUOI_THAM_DU)
  const hasMinRole = useCallback(
    (requiredRole) => {
      if (!requiredRole) return Boolean(user);
      return checkMinRole(user?.vaiTro, requiredRole);
    },
    [user]
  );

  // Chi dung trong che do du lieu gia de TV4/TV5 thu nhanh menu theo 3 vai tro
  const switchMockRole = useCallback((role) => {
    if (!USE_MOCK) return;
    const nextUser = setMockUserByRole(role);
    setUser(nextUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      loading,
      isAuthenticated: Boolean(user),
      isMockMode: USE_MOCK,
      login,
      logout,
      refreshUser: fetchCurrentUser,
      hasMinRole,
      switchMockRole,
      isExplicitLogout,
      resetExplicitLogout,
    }),
    [
      user,
      loading,
      login,
      logout,
      fetchCurrentUser,
      hasMinRole,
      switchMockRole,
      isExplicitLogout,
      resetExplicitLogout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth phai duoc dung ben trong AuthProvider');
  }
  return ctx;
}
