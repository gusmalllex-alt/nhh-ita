'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { loginWithProviderId, type User as GASUser } from '@/lib/google-apps-script';
import { consumeOAuthCallbackParams } from '@/lib/provider-id';
import { sanitizeStoredUser } from '@/lib/security';

export type SafeUser = Omit<GASUser, 'password'>;

interface AuthContextValue {
  user: SafeUser | null;
  userRole: string;
  authLoading: boolean;
  oauthProcessing: boolean;
  oauthError: string | null;
  clearOAuthError: () => void;
  isSuperAdmin: boolean;
  isStaff: boolean;
  showAuthModal: boolean;
  setShowAuthModal: (open: boolean) => void;
  showProfileModal: boolean;
  setShowProfileModal: (open: boolean) => void;
  showUserModal: boolean;
  setShowUserModal: (open: boolean) => void;
  reloadAuth: () => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [userRole, setUserRole] = useState<string>('viewer');
  const [authLoading, setAuthLoading] = useState(true);
  const [oauthProcessing, setOauthProcessing] = useState(false);
  const [oauthError, setOauthError] = useState<string | null>(null);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const oauthHandledRef = useRef(false);

  const loadStoredUser = useCallback(() => {
    try {
      const storedUser = localStorage.getItem('ita_user');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser) as Record<string, unknown>;
        const safeUser = sanitizeStoredUser(parsedUser) as SafeUser | null;
        if (safeUser) {
          if ('password' in parsedUser) {
            localStorage.setItem('ita_user', JSON.stringify(safeUser));
          }
          setUser(safeUser);
          setUserRole(safeUser.role || 'staff');
          return;
        }
      }
      setUser(null);
      setUserRole('viewer');
    } catch (e) {
      console.error('Error parsing stored user:', e);
      localStorage.removeItem('ita_user');
      setUser(null);
      setUserRole('viewer');
    }
  }, []);

  useEffect(() => {
    loadStoredUser();
    setAuthLoading(false);

    // Handle MOPH Health ID / Provider ID OAuth callback (?code=...)
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      const code = url.searchParams.get('code');
      const returnedState = url.searchParams.get('state');
      const errorParam = url.searchParams.get('error');

      if (errorParam) {
        url.searchParams.delete('error');
        url.searchParams.delete('error_description');
        url.searchParams.delete('state');
        window.history.replaceState({}, '', url.toString());
        setOauthError('ยกเลิกการเข้าสู่ระบบด้วย Provider ID หรือไม่ได้รับอนุญาต');
        setShowAuthModal(true);
        return;
      }

      if (code) {
        if (oauthHandledRef.current) return;
        oauthHandledRef.current = true;

        // Strip OAuth params immediately from browser URL
        url.searchParams.delete('code');
        url.searchParams.delete('state');
        window.history.replaceState({}, '', url.toString());

        const { valid, env, redirectUri } = consumeOAuthCallbackParams(returnedState);
        if (!valid) {
          setOauthError('การตรวจสอบความปลอดภัย OAuth (state) ไม่ถูกต้อง กรุณาลองเข้าสู่ระบบใหม่อีกครั้ง');
          setShowAuthModal(true);
          return;
        }

        setOauthProcessing(true);
        setOauthError(null);

        loginWithProviderId(code, redirectUri, env)
          .then((res) => {
            if (res.success && res.user) {
              const safeUser = sanitizeStoredUser(
                res.user as unknown as Record<string, unknown>
              ) as SafeUser | null;
              if (safeUser) {
                localStorage.setItem('ita_user', JSON.stringify(safeUser));
                setUser(safeUser);
                setUserRole(safeUser.role || 'staff');
                setShowAuthModal(false);
              }
            } else {
              setOauthError(res.message || 'ไม่สามารถเข้าสู่ระบบด้วย Provider ID ได้');
              setShowAuthModal(true);
            }
          })
          .catch(() => {
            setOauthError('เกิดข้อผิดพลาดในการเชื่อมต่อกับระบบ Provider ID');
            setShowAuthModal(true);
          })
          .finally(() => {
            setOauthProcessing(false);
          });
      }
    }
  }, [loadStoredUser]);

  const reloadAuth = useCallback(() => {
    loadStoredUser();
  }, [loadStoredUser]);

  const signOut = useCallback(() => {
    localStorage.removeItem('ita_user');
    setUser(null);
    setUserRole('viewer');
    setShowProfileModal(false);
    setShowUserModal(false);
  }, []);

  const clearOAuthError = useCallback(() => setOauthError(null), []);

  const isSuperAdmin = user?.username === 'admin' || userRole === 'admin';
  const isStaff = isSuperAdmin || userRole === 'staff';

  return (
    <AuthContext.Provider
      value={{
        user,
        userRole,
        authLoading,
        oauthProcessing,
        oauthError,
        clearOAuthError,
        isSuperAdmin,
        isStaff,
        showAuthModal,
        setShowAuthModal,
        showProfileModal,
        setShowProfileModal,
        showUserModal,
        setShowUserModal,
        reloadAuth,
        signOut,
      }}
    >
      {children}
      {oauthProcessing && (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl border"
            style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-mid)' }}
          >
            <div className="w-12 h-12 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin mx-auto mb-4" />
            <h3 className="font-bold text-base font-prompt" style={{ color: 'var(--text)' }}>
              กำลังตรวจสอบ Provider ID
            </h3>
            <p className="text-xs font-prompt mt-1.5" style={{ color: 'var(--text-muted)' }}>
              ตรวจสอบสิทธิ์เจ้าหน้าที่โรงพยาบาลหนองหาน (อาจใช้เวลา 15–45 วินาที)...
            </p>
            <button
              type="button"
              onClick={() => {
                setOauthProcessing(false);
                setOauthError('ยกเลิกการตรวจสอบสิทธิ์ กรุณาลองเข้าสู่ระบบใหม่อีกครั้ง');
                setShowAuthModal(true);
              }}
              className="mt-5 px-4 py-2 rounded-xl text-xs font-semibold font-prompt transition-all cursor-pointer hover:opacity-80"
              style={{
                background: 'var(--bg-card)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-mid)',
              }}
            >
              ยกเลิก
            </button>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
