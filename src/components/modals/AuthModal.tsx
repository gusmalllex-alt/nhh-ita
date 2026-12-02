'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  X,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  AlertCircle,
  CheckCircle,
  ShieldCheck,
  Building2,
  ArrowRight,
  User as UserIcon,
} from 'lucide-react';
import { authenticateUser, registerUser, type UserData } from '@/lib/google-apps-script';
import { startProviderIdLogin } from '@/lib/provider-id';
import { sanitizeStoredUser, sanitizeTextInput } from '@/lib/security';
import { useAuth } from '@/components/providers/AuthProvider';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: () => void;
}

type AuthTab = 'provider' | 'credentials';
type CredentialMode = 'login' | 'register';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const { oauthError, clearOAuthError } = useAuth();

  const [activeTab, setActiveTab] = useState<AuthTab>(oauthError ? 'provider' : 'credentials');
  const [credMode, setCredMode] = useState<CredentialMode>('login');

  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const displayError = error || oauthError;

  const resetMessages = () => {
    setError(null);
    setSuccessMsg(null);
    clearOAuthError();
  };

  const handleClose = () => {
    resetMessages();
    onClose();
  };

  const switchTab = (tab: AuthTab) => {
    resetMessages();
    setActiveTab(tab);
  };

  const switchCredMode = (mode: CredentialMode) => {
    resetMessages();
    setCredMode(mode);
  };

  const handleProviderLogin = () => {
    resetMessages();
    setLoading(true);
    startProviderIdLogin();
  };

  const handleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    resetMessages();

    try {
      if (credMode === 'login') {
        const result = await authenticateUser(identifier.trim(), password);
        if (result.success && result.user) {
          const safeUser = sanitizeStoredUser(result.user as unknown as Record<string, unknown>);
          localStorage.setItem('ita_user', JSON.stringify(safeUser));
          setSuccessMsg('เข้าสู่ระบบสำเร็จ');
          setTimeout(() => onAuthSuccess(), 800);
        } else {
          throw new Error(result.message || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง หรือบัญชียังไม่ได้รับอนุมัติ');
        }
      } else {
        const cleanUsername = sanitizeTextInput(username, 50);
        const cleanName = sanitizeTextInput(`${firstName} ${lastName}`, 120);
        if (!cleanUsername || !cleanName || !password) {
          throw new Error('กรุณากรอกข้อมูลให้ครบถ้วน');
        }
        const userData: UserData = {
          username: cleanUsername,
          password,
          name: cleanName,
        };
        const result = await registerUser(userData);
        if (result.status === 'success') {
          setSuccessMsg('สมัครสมาชิกสำเร็จ กรุณารอการอนุมัติจากผู้ดูแลระบบ');
          setUsername('');
          setFirstName('');
          setLastName('');
          setPassword('');
        } else {
          throw new Error(result.message || 'สมัครสมาชิกไม่สำเร็จ');
        }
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
          className="pointer-events-auto w-full max-w-[440px] max-h-[92dvh] overflow-y-auto overflow-x-hidden rounded-3xl glass-modal modal-pop relative shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div
            className="relative px-6 pt-6 pb-5 text-center text-white overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #064e3b 0%, #059669 55%, #0d9488 100%)',
            }}
          >
            <div
              className="absolute inset-0 opacity-10 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
                backgroundSize: '18px 18px',
              }}
            />
            <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-emerald-300/20 blur-2xl pointer-events-none" />
            <div className="absolute -left-12 -bottom-12 w-36 h-36 rounded-full bg-teal-200/15 blur-2xl pointer-events-none" />

            <button
              onClick={handleClose}
              className="absolute top-3.5 right-3.5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/90 hover:text-white border border-white/15 transition-all z-10 cursor-pointer active:scale-95"
              aria-label="ปิดหน้าต่าง"
            >
              <X size={16} />
            </button>

            <div className="relative z-10 flex items-center justify-center mb-3">
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-lg">
                <Image
                  src="https://img1.pic.in.th/images/nhh.png"
                  alt="โลโก้โรงพยาบาลหนองหาน"
                  width={44}
                  height={44}
                  className="w-10 h-10 sm:w-11 sm:h-11 object-contain drop-shadow"
                />
                <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 sm:w-7 sm:h-7 rounded-xl bg-emerald-400 text-[#064e3b] flex items-center justify-center shadow-md border-2 border-[#065f46]">
                  <ShieldCheck size={14} strokeWidth={2.4} />
                </div>
              </div>
            </div>

            <div className="relative z-10 space-y-1">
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
            {/* 2-System Switcher Tabs */}
            <div
              className="grid grid-cols-2 p-1 rounded-2xl gap-1"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <button
                type="button"
                onClick={() => switchTab('credentials')}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold font-prompt transition-all cursor-pointer"
                style={
                  activeTab === 'credentials'
                    ? {
                        background: 'var(--bg-surface)',
                        color: 'var(--brand)',
                        border: '1px solid var(--brand-border)',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                      }
                    : { color: 'var(--text-muted)', border: '1px solid transparent' }
                }
              >
                <UserIcon size={15} />
                <span>บัญชีผู้ใช้</span>
              </button>
              <button
                type="button"
                onClick={() => switchTab('provider')}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold font-prompt transition-all cursor-pointer"
                style={
                  activeTab === 'provider'
                    ? {
                        background: 'var(--bg-surface)',
                        color: 'var(--brand)',
                        border: '1px solid var(--brand-border)',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                      }
                    : { color: 'var(--text-muted)', border: '1px solid transparent' }
                }
              >
                <ShieldCheck size={15} />
                <span>Provider ID</span>
              </button>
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

            {activeTab === 'provider' ? (
              /* System 1: MOPH Provider ID */
              <div className="space-y-4 animate-in fade-in duration-200">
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

                <button
                  type="button"
                  onClick={handleProviderLogin}
                  disabled={loading}
                  className="group w-full min-h-[52px] py-3.5 px-5 rounded-2xl text-white font-bold text-sm sm:text-base shadow-lg shadow-emerald-600/25 hover:shadow-emerald-600/35 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-2.5 font-prompt cursor-pointer"
                  style={{
                    background: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
                  }}
                >
                  {loading ? (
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
              </div>
            ) : (
              /* System 2: Classic Username & Password (+ Register) */
              <div className="space-y-3.5 animate-in fade-in duration-200">
                <form onSubmit={handleCredentialSubmit} className="space-y-3">
                  {credMode === 'login' ? (
                    <div>
                      <label className="block text-xs font-semibold mb-1 font-prompt" style={{ color: 'var(--text-secondary)' }}>
                        ชื่อผู้ใช้ (Username)
                      </label>
                      <div className="relative">
                        <UserIcon
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          style={{ color: 'var(--text-muted)' }}
                        />
                        <input
                          type="text"
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          required
                          placeholder="ระบุชื่อผู้ใช้..."
                          className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl text-sm outline-none font-prompt focus:ring-2 focus:ring-emerald-500/40"
                          style={inputStyle}
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-xs font-semibold mb-1 font-prompt" style={{ color: 'var(--text-secondary)' }}>
                            ชื่อจริง
                          </label>
                          <input
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            required
                            placeholder="ชื่อ"
                            className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl text-sm outline-none font-prompt focus:ring-2 focus:ring-emerald-500/40"
                            style={inputStyle}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1 font-prompt" style={{ color: 'var(--text-secondary)' }}>
                            นามสกุล
                          </label>
                          <input
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            required
                            placeholder="นามสกุล"
                            className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl text-sm outline-none font-prompt focus:ring-2 focus:ring-emerald-500/40"
                            style={inputStyle}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1 font-prompt" style={{ color: 'var(--text-secondary)' }}>
                          ชื่อผู้ใช้ที่ต้องการ (Username)
                        </label>
                        <input
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          required
                          placeholder="เช่น somchai.k"
                          className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl text-sm outline-none font-prompt focus:ring-2 focus:ring-emerald-500/40"
                          style={inputStyle}
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs font-semibold mb-1 font-prompt" style={{ color: 'var(--text-secondary)' }}>
                      รหัสผ่าน
                    </label>
                    <div className="relative">
                      <Lock
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: 'var(--text-muted)' }}
                      />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="ระบุรหัสผ่าน..."
                        className="w-full pl-10 pr-10 py-2.5 min-h-[44px] rounded-xl text-sm outline-none font-prompt focus:ring-2 focus:ring-emerald-500/40"
                        style={inputStyle}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                        style={{ color: 'var(--text-muted)' }}
                        aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full min-h-[48px] py-3 rounded-2xl text-white font-bold text-sm sm:text-base shadow-lg shadow-emerald-600/20 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2 font-prompt cursor-pointer"
                    style={{
                      background: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
                    }}
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        <span>กำลังดำเนินการ...</span>
                      </>
                    ) : credMode === 'login' ? (
                      <>
                        <LogIn size={18} />
                        <span>เข้าสู่ระบบ</span>
                      </>
                    ) : (
                      <>
                        <UserPlus size={18} />
                        <span>สมัครสมาชิก</span>
                      </>
                    )}
                  </button>
                </form>

                <div className="pt-2 border-t text-center" style={{ borderColor: 'var(--border)' }}>
                  {credMode === 'login' ? (
                    <button
                      type="button"
                      onClick={() => switchCredMode('register')}
                      className="text-xs font-semibold font-prompt hover:underline cursor-pointer"
                      style={{ color: 'var(--brand)' }}
                    >
                      ยังไม่มีบัญชี? สมัครสมาชิกใหม่
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => switchCredMode('login')}
                      className="text-xs font-semibold font-prompt hover:underline cursor-pointer"
                      style={{ color: 'var(--brand)' }}
                    >
                      มีบัญชีอยู่แล้ว? กลับไปหน้าเข้าสู่ระบบ
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
