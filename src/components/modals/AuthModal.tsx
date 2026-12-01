'use client';

import React, { useState } from 'react';
import {
  X,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  CheckCircle,
  ShieldCheck,
  Building2,
  ArrowRight,
  KeyRound,
} from 'lucide-react';
import { authenticateUser } from '@/lib/google-apps-script';
import {
  getDefaultProviderEnv,
  startProviderIdLogin,
  type ProviderEnv,
} from '@/lib/provider-id';
import { sanitizeStoredUser } from '@/lib/security';
import { useAuth } from '@/components/providers/AuthProvider';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: () => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const { oauthError, clearOAuthError } = useAuth();

  const [providerEnv, setProviderEnv] = useState<ProviderEnv>(getDefaultProviderEnv());
  const [showLegacyLogin, setShowLegacyLogin] = useState(false);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const displayError = error || oauthError;

  const handleClose = () => {
    setError(null);
    setSuccessMsg(null);
    clearOAuthError();
    onClose();
  };

  const handleProviderLogin = () => {
    setError(null);
    clearOAuthError();
    setLoading(true);
    startProviderIdLogin(providerEnv);
  };

  const handleLegacySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    clearOAuthError();
    setSuccessMsg(null);

    try {
      const result = await authenticateUser(identifier, password);
      if (result.success && result.user) {
        const safeUser = sanitizeStoredUser(result.user as unknown as Record<string, unknown>);
        localStorage.setItem('ita_user', JSON.stringify(safeUser));
        setSuccessMsg('เข้าสู่ระบบสำเร็จ');
        setTimeout(() => onAuthSuccess(), 800);
      } else {
        throw new Error(result.message || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาด');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    background: 'var(--input-bg)',
    border: '1px solid var(--input-border)',
    color: 'var(--text)',
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50 animate-in fade-in duration-300"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 pointer-events-none">
        <div
          className="pointer-events-auto w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-3xl glass-modal modal-pop relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top accent gradient */}
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-500" />

          {/* Subtle background blob */}
          <div className="absolute -top-28 -right-28 w-56 h-56 rounded-full blur-3xl pointer-events-none opacity-20 bg-gradient-to-br from-emerald-400 to-teal-500" />

          <div className="relative p-5 sm:p-7">
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 rounded-xl transition-all z-10 cursor-pointer"
              style={{ color: 'var(--text-muted)', border: '1px solid var(--border)' }}
              aria-label="ปิดหน้าต่าง"
            >
              <X size={18} />
            </button>

            {/* Header */}
            <div className="text-center mb-5">
              <div
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center mx-auto mb-3.5 shadow-lg shadow-emerald-500/20"
                style={{ background: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)', color: '#fff' }}
              >
                <ShieldCheck size={30} />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-prompt mb-1" style={{ color: 'var(--text)' }}>
                เข้าสู่ระบบเจ้าหน้าที่
              </h2>
              <p className="text-xs sm:text-sm font-prompt" style={{ color: 'var(--text-muted)' }}>
                ยืนยันตัวตนผ่าน MOPH Provider ID / Health ID
              </p>
            </div>

            {/* Hospital Restriction Badge */}
            <div
              className="flex items-center gap-3 p-3.5 rounded-2xl mb-5"
              style={{
                background: 'var(--brand-light)',
                border: '1px solid var(--brand-border)',
              }}
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white"
                style={{ background: 'var(--brand)' }}
              >
                <Building2 size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold font-prompt" style={{ color: 'var(--brand)' }}>
                  เฉพาะเจ้าหน้าที่โรงพยาบาลหนองหาน
                </p>
                <p className="text-[11px] font-prompt mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  รหัสหน่วยบริการ (HCODE): <span className="font-bold">11018</span> • Super App By รพ.หนองหาน
                </p>
              </div>
            </div>

            {/* Error / Success */}
            {displayError && (
              <div className="mb-4 flex items-start gap-2.5 bg-red-500/10 border border-red-500/30 text-red-500 text-xs sm:text-sm px-3.5 py-3 rounded-2xl font-prompt animate-in fade-in duration-200">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{displayError}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-xs sm:text-sm px-3.5 py-3 rounded-2xl font-prompt animate-in fade-in duration-200">
                <CheckCircle size={16} className="shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Main Provider ID Login Button */}
            <div className="space-y-3">
              {/* Environment Switch (PRD / UAT) */}
              <div
                className="grid grid-cols-2 p-1 rounded-xl gap-1 text-xs font-prompt"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
              >
                <button
                  type="button"
                  onClick={() => setProviderEnv('prd')}
                  className="py-1.5 rounded-lg font-semibold transition-all cursor-pointer"
                  style={
                    providerEnv === 'prd'
                      ? { background: 'var(--bg-surface)', color: 'var(--brand)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }
                      : { color: 'var(--text-muted)' }
                  }
                >
                  PRD (ใช้งานจริง)
                </button>
                <button
                  type="button"
                  onClick={() => setProviderEnv('uat')}
                  className="py-1.5 rounded-lg font-semibold transition-all cursor-pointer"
                  style={
                    providerEnv === 'uat'
                      ? { background: 'var(--bg-surface)', color: 'var(--brand)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }
                      : { color: 'var(--text-muted)' }
                  }
                >
                  UAT (ทดสอบ)
                </button>
              </div>

              <button
                type="button"
                onClick={handleProviderLogin}
                disabled={loading}
                className="w-full py-3.5 px-5 rounded-2xl text-white font-bold text-sm sm:text-base shadow-lg shadow-emerald-600/20 active:scale-[0.98] transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-2.5 font-prompt cursor-pointer"
                style={{
                  background: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
                }}
              >
                {loading && !showLegacyLogin ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    <span>กำลังเชื่อมต่อไปยัง Health ID...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={20} />
                    <span>เข้าสู่ระบบด้วย Provider ID</span>
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>

            {/* Optional Collapsible Legacy Admin Login */}
            <div className="mt-5 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
              <button
                type="button"
                onClick={() => setShowLegacyLogin((prev) => !prev)}
                className="w-full flex items-center justify-center gap-1.5 text-xs font-prompt transition-opacity hover:opacity-80 cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                <KeyRound size={13} />
                <span>{showLegacyLogin ? 'ซ่อนการเข้าสู่ระบบบัญชีผู้ดูแล' : 'เข้าสู่ระบบด้วยบัญชีผู้ดูแลระบบ (สำรอง)'}</span>
              </button>

              {showLegacyLogin && (
                <form onSubmit={handleLegacySubmit} className="mt-4 space-y-3 animate-in fade-in duration-200">
                  <div>
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      required
                      placeholder="ชื่อผู้ใช้ (Username)"
                      className="w-full px-4 py-2.5 rounded-xl text-sm outline-none font-prompt"
                      style={inputStyle}
                    />
                  </div>
                  <div className="relative">
                    <Lock
                      size={14}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      style={{ color: 'var(--text-muted)' }}
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="รหัสผ่าน"
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl text-sm outline-none font-prompt"
                      style={inputStyle}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 rounded-xl text-xs sm:text-sm font-bold font-prompt flex items-center justify-center gap-2 transition-all cursor-pointer"
                    style={{
                      background: 'var(--bg-card)',
                      color: 'var(--text)',
                      border: '1px solid var(--border-mid)',
                    }}
                  >
                    <LogIn size={15} />
                    <span>เข้าสู่ระบบ (บัญชีสำรอง)</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
