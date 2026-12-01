'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  Sun,
  Moon,
  ShieldCheck,
  LogIn,
  LogOut,
  User as UserIcon,
  Users,
  ChevronDown,
} from 'lucide-react';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useAuth } from '@/components/providers/AuthProvider';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const {
    user,
    authLoading,
    isSuperAdmin,
    setShowAuthModal,
    setShowProfileModal,
    setShowUserModal,
    signOut,
  } = useAuth();

  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const roleLabel = isSuperAdmin ? 'Admin' : user?.role === 'staff' ? 'Staff' : 'Viewer';

  return (
    <nav
      className="glass-nav sticky top-0 z-40 transition-all duration-300 border-b shadow-md"
      style={{ borderColor: 'rgba(255,255,255,0.1)' }}
    >
      <div className="container mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Brand & Hospital Logo */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 select-none group">
          <div className="relative p-1.5 sm:p-2 bg-white/10 rounded-xl sm:rounded-2xl group-hover:bg-white/20 transition-all duration-300 border border-white/20 shadow-inner shrink-0">
            <Image
              src="https://img1.pic.in.th/images/nhh.png"
              alt="โลโก้โรงพยาบาลหนองหาน"
              width={40}
              height={40}
              className="w-7 h-7 sm:w-9 sm:h-9 object-contain drop-shadow"
            />
            <span
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#064e3b]"
              title="ระบบออนไลน์พร้อมใช้งาน"
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h1 className="text-xs sm:text-sm md:text-base font-bold tracking-tight text-white truncate font-prompt">
                MOPH ITA PORTAL
              </h1>
              <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 shrink-0">
                <ShieldCheck size={11} className="text-emerald-300" />
                ITA รพ.หนองหาน
              </span>
            </div>
            <span className="font-normal text-[10px] sm:text-xs block text-emerald-100/85 leading-tight truncate mt-0.5 font-prompt">
              โรงพยาบาลหนองหาน จ.อุดรธานี
            </span>
          </div>
        </div>

        {/* Right: Auth Action + Theme Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          {authLoading ? (
            <div className="w-9 h-9 rounded-full border-2 border-white/25 border-t-emerald-300 animate-spin" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowDropdown((prev) => !prev)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 sm:pr-3 py-1.5 min-h-[38px] rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-all active:scale-95 cursor-pointer"
                title={user.name || user.username}
              >
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-emerald-400 text-[#064e3b] font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
                  {(user.name || user.username || 'U').charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:flex flex-col items-start leading-tight text-left">
                  <span className="text-xs font-semibold max-w-[160px] md:max-w-[200px] truncate font-prompt">
                    {user.name || user.username}
                  </span>
                  <span className="text-[10px] text-emerald-200/90 font-normal max-w-[160px] md:max-w-[200px] truncate font-prompt mt-0.5">
                    {user.position ? `${user.position} • ${roleLabel}` : roleLabel}
                  </span>
                </div>
                <span className="sm:hidden text-xs font-semibold max-w-[96px] truncate font-prompt">
                  {user.name || user.username}
                </span>
                <ChevronDown
                  size={13}
                  className={`text-emerald-200 transition-transform duration-200 ${
                    showDropdown ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showDropdown && (
                <div
                  className="absolute right-0 mt-2 w-56 rounded-2xl shadow-2xl z-50 py-2 border animate-in fade-in slide-in-from-top-2 duration-150"
                  style={{
                    background: 'var(--bg-surface)',
                    borderColor: 'var(--border-mid)',
                  }}
                >
                  <div className="px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
                    <p className="text-[11px] font-prompt" style={{ color: 'var(--text-muted)' }}>
                      เข้าสู่ระบบในชื่อ
                    </p>
                    <p className="text-xs sm:text-sm font-bold truncate font-prompt mt-0.5" style={{ color: 'var(--text)' }}>
                      {user.name || user.username}
                    </p>
                    {user.position && (
                      <p className="text-[11px] truncate font-prompt mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                        {user.position}
                      </p>
                    )}
                    <span
                      className="inline-block mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                      style={{
                        background: 'var(--brand-light)',
                        color: 'var(--brand)',
                        border: '1px solid var(--brand-border)',
                      }}
                    >
                      {roleLabel}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setShowDropdown(false);
                      setShowProfileModal(true);
                    }}
                    className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-semibold hover:bg-[var(--bg-card)] flex items-center gap-2.5 font-prompt transition-colors"
                    style={{ color: 'var(--text)' }}
                  >
                    <UserIcon size={15} style={{ color: 'var(--brand)' }} />
                    โปรไฟล์ของฉัน
                  </button>

                  {isSuperAdmin && (
                    <button
                      onClick={() => {
                        setShowDropdown(false);
                        setShowUserModal(true);
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-semibold hover:bg-[var(--bg-card)] flex items-center gap-2.5 font-prompt transition-colors"
                      style={{ color: 'var(--text)' }}
                    >
                      <Users size={15} style={{ color: 'var(--brand)' }} />
                      จัดการผู้ใช้งาน
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setShowDropdown(false);
                      signOut();
                    }}
                    className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2.5 mt-1 pt-2.5 font-prompt transition-colors hover:bg-red-500/10"
                    style={{ color: '#ef4444', borderTop: '1px solid var(--border)' }}
                  >
                    <LogOut size={15} style={{ color: '#ef4444' }} />
                    ออกจากระบบ
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setShowAuthModal(true)}
              className="flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 min-h-[38px] rounded-full text-xs sm:text-sm font-bold font-prompt bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-950/30 border border-emerald-300/30 transition-all active:scale-95 cursor-pointer"
            >
              <LogIn size={15} />
              <span>เข้าสู่ระบบ</span>
            </button>
          )}

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="theme-toggle shrink-0 active:scale-95 transition-transform min-w-[38px] min-h-[38px]"
            title={theme === 'light' ? 'เปลี่ยนเป็นโหมดมืด' : 'เปลี่ยนเป็นโหมดสว่าง'}
            aria-label="Toggle theme"
          >
            {theme === 'light' ? (
              <Moon size={16} strokeWidth={2} className="text-emerald-100 hover:text-white transition-colors" />
            ) : (
              <Sun size={16} strokeWidth={2} className="text-amber-300 hover:text-white transition-colors" />
            )}
          </button>
        </div>
      </div>
    </nav>
  );
}
