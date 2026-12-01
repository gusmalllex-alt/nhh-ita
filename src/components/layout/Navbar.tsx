'use client';

import React from 'react';
import Image from 'next/image';
import { Sun, Moon, ShieldCheck } from 'lucide-react';
import { useTheme } from '@/components/providers/ThemeProvider';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="glass-nav sticky top-0 z-40 transition-all duration-300 border-b shadow-sm" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
      <div className="container mx-auto px-4 py-2.5 sm:py-3.5 flex items-center justify-between gap-3">

        {/* Logo Section */}
        <div className="flex items-center gap-3 sm:gap-3.5 cursor-pointer group select-none">
          <div className="relative p-1.5 sm:p-2 bg-white/10 rounded-2xl group-hover:bg-white/20 transition-all duration-300 border border-white/20 shadow-inner shrink-0 group-hover:scale-105">
            <Image
              src="https://img1.pic.in.th/images/nhh.png"
              alt="โลโก้โรงพยาบาลหนองหาน"
              width={40}
              height={40}
              className="w-8 h-8 sm:w-10 sm:h-10 object-contain drop-shadow"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xs sm:text-sm md:text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                MOPH ITA PORTAL
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-400/20 text-emerald-200 border border-emerald-400/30">
                <ShieldCheck size={12} className="text-emerald-300" />
                ITA รพ.หนองหาน
              </span>
            </div>
            <span className="font-normal text-[11px] sm:text-xs block text-emerald-100/90 leading-tight mt-0.5">
              โรงพยาบาลหนองหาน อำเภอหนองหาน จังหวัดอุดรธานี
            </span>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs text-emerald-100">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
            </span>
            <span className="text-[11px] font-medium text-white/90">ระบบออนไลน์พร้อมใช้งาน</span>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="theme-toggle shrink-0 active:scale-95 transition-transform"
            title={theme === 'light' ? 'เปลี่ยนเป็นโหมดมืด' : 'เปลี่ยนเป็นโหมดสว่าง'}
            aria-label="Toggle theme"
          >
            {theme === 'light'
              ? <Moon size={16} strokeWidth={2} className="text-emerald-200 hover:text-white transition-colors" />
              : <Sun  size={16} strokeWidth={2} className="text-amber-300 hover:text-white transition-colors" />
            }
          </button>
        </div>

      </div>
    </nav>
  );
}
