'use client';

import React, { useState } from 'react';
import Image from 'next/image';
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
import { startProviderIdLogin } from '@/lib/provider-id';
import { sanitizeStoredUser } from '@/lib/security';
import { useAuth } from '@/components/providers/AuthProvider';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: () => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const { oauthError, clearOAuthError } = useAuth();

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
    startProviderIdLogin();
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
        className="fixed inset-0 bg-black/55 backdrop-blur-md flex items-center justify-center z-50 animate-in fade-in duration-300"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 pointer-events-none">
        <div
          className="pointer-events-auto w-full max-w-[420px] max-h-[92dvh] overflow-y-auto overflow-x-hidden rounded-3xl glass-modal modal-pop relative shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Premium Provider ID Header */}
          <div
            className="relative px-6 pt-7 pb-6 text-center text-white overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #064e3b 0%, #059669 55%, #0d9488 100%)',
            }}
          >
            {/* Subtle dot pattern */}
            <div
              className="absolute inset-0 opacity-10 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
                backgroundSize: '18px 18px',
              }}
            />
            <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-emerald-300/20 blur-2xl pointer-events-none" />
            <div className="absolute -left-12 -bottom-12 w-36 h-36 rounded-full bg-teal-200/15 blur-2xl pointer-events-none" />

            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-3.5 right-3.5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/90 hover:text-white border border-white/15 transition-all z-10 cursor-pointer active:scale-95"
              aria-label="ปิดหน้าต่าง"
            >
              <X size={16} />
            </button>

            {/* Hospital Logo + Provider Shield Badge */}
            <div className="relative z-10 flex items-center justify-center mb-3.5">
              <div className="relative w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-lg">
                <Image
                  src="https://img1.pic.in.th/images/nhh.png"
                  alt="โลโก้โรงพยาบาลหนองหาน"
                  width={44}
                  height={44}
                  className="w-11 h-11 object-contain drop-shadow"
                />
                <div className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-emerald-400 text-[#064e3b] flex items-center justify-center shadow-md border-2 border-[#065f46]">
                  <ShieldCheck size={15} strokeWidth={2.4} />
                </div>
              </div>
            </div>

            <div className="relative z-10 space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/15 text-emerald-100 border border-white/20">
                MOPH Provider ID
              </span>
              <h2 className="text-xl sm:text-2xl font-bold font-prompt tracking-tight text-white">
                เข้าสู่ระบบเจ้าหน้าที่
              </h2>
              <p className="text-xs font-prompt text-emerald-100/85">
                ระบบประเมินคุณธรรมและความโปร่งใส (ITA)
              </p>
            </div>
          </div>

          {/* Modal Body */}
          <div className="relative p-5 sm:p-6 space-y-4">
            {/* Hospital Restriction Card */}
            <div
              className="flex items-center gap-3 p-3.5 rounded-2xl"
              style={{
                background: 'var(--brand-light)',
                border: '1px solid var(--brand-border)',
              }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white shadow-xs"
                style={{ background: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)' }}
              >
                <Building2 size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold font-prompt" style={{ color: 'var(--brand)' }}>
                  เฉพาะเจ้าหน้าที่โรงพยาบาลหนองหาน
                </p>
              </div>
            </div>

            {/* Error / Success */}
            {displayError && (
              <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/30 text-red-500 text-xs sm:text-sm px-3.5 py-3 rounded-2xl font-prompt animate-in fade-in duration-200">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span className="break-words min-w-0">{displayError}</span>
              </div>
            )}

            {successMsg && (
              <div className="flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-xs sm:text-sm px-3.5 py-3 rounded-2xl font-prompt animate-in fade-in duration-200">
                <CheckCircle size={16} className="shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Main Provider ID Login Button */}
            <button
              type="button"
              onClick={handleProviderLogin}
              disabled={loading}
              className="group w-full min-h-[52px] py-3.5 px-5 rounded-2xl text-white font-bold text-sm sm:text-base shadow-lg shadow-emerald-600/25 hover:shadow-emerald-600/35 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-2.5 font-prompt cursor-pointer"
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
                  <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>

            {/* Optional Collapsible Legacy Admin Login */}
            <div className="pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
              <button
                type="button"
                onClick={() => setShowLegacyLogin((prev) => !prev)}
                className="w-full flex items-center justify-center gap-1.5 py-1 text-xs font-prompt transition-opacity hover:opacity-80 cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                <KeyRound size={13} />
                <span>{showLegacyLogin ? 'ซ่อนการเข้าสู่ระบบบัญชีผู้ดูแล' : 'เข้าสู่ระบบด้วยบัญชีผู้ดูแลระบบ (สำรอง)'}</span>
              </button>

              {showLegacyLogin && (
                <form onSubmit={handleLegacySubmit} className="mt-3.5 space-y-2.5 animate-in fade-in duration-200">
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                    placeholder="ชื่อผู้ใช้ (Username)"
                    className="w-full px-4 py-2.5 rounded-xl text-sm outline-none font-prompt focus:ring-2 focus:ring-emerald-500/40"
                    style={inputStyle}
                  />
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
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl text-sm outline-none font-prompt focus:ring-2 focus:ring-emerald-500/40"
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
                    className="w-full py-2.5 rounded-xl text-xs sm:text-sm font-bold font-prompt flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95"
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
