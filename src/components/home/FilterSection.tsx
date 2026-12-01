'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Filter, RefreshCw, LayoutGrid, FolderOpen,
  ChevronRight, ChevronDown, Layers, LogIn, LogOut, Users, Upload, User as UserIcon, Plus, Check, Search, X
} from 'lucide-react';
import type { User as GASUser } from '@/lib/google-apps-script';
import { getFiscalYearOptions } from '@/lib/fiscal-year';

const FISCAL_YEARS = getFiscalYearOptions(2);
const QUARTERS = [
  { value: "All", label: "ทุกรอบการประเมิน" },
  { value: "6 เดือน", label: "รอบ 6 เดือน" },
  { value: "12 เดือน", label: "รอบ 12 เดือน" },
];

interface FilterSectionProps {
  selectedYear: string;
  setSelectedYear: (y: string) => void;
  selectedMoit: string | null;
  setSelectedMoit: (m: string | null) => void;
  selectedRoundTab: string;
  setSelectedRoundTab: (r: string) => void;
  isAdmin?: boolean;
  isStaff?: boolean;
  user?: Omit<GASUser, 'password'> | null;
  authLoading?: boolean;
  onLoginClick?: () => void;
  onLogoutClick?: () => void;
  onUploadClick?: () => void;
  onManageUsersClick?: () => void;
  onProfileClick?: () => void;
  onAddMoitClick?: () => void;
  onRefresh?: () => void;
  availableYears?: string[];
  onAddYear?: (year: string) => void;
  searchQuery?: string;
  setSearchQuery?: (q: string) => void;
}

export default function FilterSection({
  selectedYear, setSelectedYear,
  selectedMoit, setSelectedMoit,
  selectedRoundTab, setSelectedRoundTab,
  isAdmin = false,
  isStaff = false,
  user = null,
  authLoading = false,
  onLoginClick,
  onLogoutClick,
  onUploadClick,
  onManageUsersClick,
  onProfileClick,
  onAddMoitClick,
  onRefresh,
  availableYears = [],
  onAddYear,
  searchQuery = '',
  setSearchQuery
}: FilterSectionProps) {

  const [refreshing, setRefreshing] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showYearDropdown, setShowYearDropdown] = useState(false);
  const yearRef = useRef<HTMLDivElement>(null);

  // Close year dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (yearRef.current && !yearRef.current.contains(e.target as Node)) {
        setShowYearDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    if (onRefresh) onRefresh();
    setTimeout(() => setRefreshing(false), 800);
  };

  return (
    <div className="space-y-4 mb-6">
      <div
        className="rounded-3xl p-4 sm:p-5 shadow-sm transition-all duration-300"
        style={{
          background: 'var(--glass-bg)',
          border: '1px solid var(--border)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
        }}
      >
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">

          {/* Left: Breadcrumb / Title Navigation */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {selectedMoit ? (
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => { setSelectedMoit(null); setSelectedRoundTab("All"); }}
                  className="flex items-center gap-1.5 transition-all font-semibold px-3.5 py-2 rounded-xl active:scale-95 text-xs sm:text-sm font-prompt hover:shadow-sm"
                  style={{ color: 'var(--brand)', border: '1px solid var(--brand-border)', background: 'var(--brand-light)' }}
                >
                  <LayoutGrid size={16} /> หน้ารวม MOIT
                </button>
                <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />
                <div
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold font-prompt text-xs sm:text-sm"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border-mid)', color: 'var(--text)' }}
                >
                  <FolderOpen size={16} style={{ color: 'var(--brand)' }} />
                  <span>{selectedMoit}</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-md shadow-emerald-500/10"
                  style={{ background: 'var(--brand)' }}
                >
                  <LayoutGrid size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-base sm:text-lg font-prompt tracking-tight" style={{ color: 'var(--text)' }}>
                    ตัวกรองและหมวดหมู่ ITA
                  </h2>
                  <p className="text-[11px] sm:text-xs" style={{ color: 'var(--text-secondary)' }}>
                    เลือกปีงบประมาณและรอบการประเมินเพื่อดูเอกสาร
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right: Controls & Actions */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-start lg:justify-end">
            
            {/* Search Input (if provided) */}
            {setSearchQuery && (
              <div className="relative min-w-[200px] flex-1 sm:flex-initial">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหา MOIT หรือเอกสาร..."
                  className="w-full pl-9 pr-8 py-2 rounded-xl text-xs font-prompt outline-none transition-all focus:ring-2 focus:ring-emerald-500"
                  style={{
                    background: 'var(--input-bg)',
                    border: '1px solid var(--border-mid)',
                    color: 'var(--text)'
                  }}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            )}

            {/* Year Selector */}
            <div className="relative min-w-[150px]" ref={yearRef}>
              <button
                onClick={() => setShowYearDropdown(!showYearDropdown)}
                className="w-full flex items-center justify-between gap-2 pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm font-bold font-prompt transition-all shadow-xs"
                style={{
                  background: 'var(--input-bg)',
                  border: showYearDropdown ? '1px solid var(--brand)' : '1px solid var(--border-mid)',
                  color: 'var(--text)',
                }}
              >
                <span>ปีงบ {selectedYear}</span>
                <ChevronDown
                  size={14}
                  style={{
                    color: 'var(--text-muted)',
                    transform: showYearDropdown ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.2s',
                  }}
                />
              </button>
              <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--brand)' }} />

              {showYearDropdown && (
                <div
                  className="absolute left-0 mt-1.5 w-full rounded-2xl shadow-xl z-50 py-1.5 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150"
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-mid)', maxHeight: '300px', overflowY: 'auto' }}
                >
                  {availableYears.map(year => (
                    <button
                      key={year}
                      onClick={() => { 
                        const yearStr = String(year);
                        setSelectedYear(yearStr); 
                        setShowYearDropdown(false); 
                      }}
                      className="w-full flex items-center justify-between px-3.5 py-2 text-xs sm:text-sm font-prompt transition-colors text-left"
                      style={{
                        color: String(year) === selectedYear ? 'var(--brand)' : 'var(--text)',
                        fontWeight: String(year) === selectedYear ? 700 : 400,
                      }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-card)'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                    >
                      <span>ปีงบประมาณ {year}</span>
                      {String(year) === selectedYear && <Check size={14} style={{ color: 'var(--brand)' }} />}
                    </button>
                  ))}
                  {isAdmin && onAddYear && (
                    <div className="border-t mt-1 pt-1" style={{ borderColor: 'var(--border)' }}>
                      <button
                        onClick={() => {
                          const newYear = window.prompt('เพิ่มปีงบประมาณใหม่ (เช่น 2570)');
                          if (newYear && newYear.trim() !== '') {
                            onAddYear(newYear.trim());
                            setShowYearDropdown(false);
                          }
                        }}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-prompt transition-colors text-left font-medium"
                        style={{ color: 'var(--brand)' }}
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-card)'}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                      >
                        <Plus size={14} /> เพิ่มปีงบประมาณ
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              className="p-2 rounded-xl transition-all active:scale-95 shadow-xs"
              style={{ background: 'var(--input-bg)', border: '1px solid var(--border-mid)', color: 'var(--text)' }}
              title="รีโหลดข้อมูล"
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} style={{ color: refreshing ? 'var(--brand)' : 'inherit' }} />
            </button>

            {/* Staff / Admin Actions */}
            {isStaff && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={onUploadClick}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold font-prompt text-xs text-white shadow-sm transition-all active:scale-95"
                  style={{ background: 'var(--brand)' }}
                  title="อัปโหลดเอกสาร"
                >
                  <Upload size={14} />
                  <span>อัปโหลด</span>
                </button>
                {isAdmin && onAddMoitClick && (
                  <button
                    onClick={onAddMoitClick}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold font-prompt text-xs transition-all active:scale-95"
                    style={{ background: 'var(--brand-light)', color: 'var(--brand)', border: '1px solid var(--brand-border)' }}
                    title="เพิ่ม MOIT"
                  >
                    <Plus size={14} />
                    <span className="hidden sm:inline">เพิ่ม MOIT</span>
                  </button>
                )}
              </div>
            )}
            
            {isAdmin && (
              <button
                onClick={onManageUsersClick}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold font-prompt text-xs transition-all active:scale-95"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border-mid)', color: 'var(--text)' }}
                title="จัดการผู้ใช้"
              >
                <Users size={14} />
                <span className="hidden sm:inline">ผู้ใช้</span>
              </button>
            )}

            {/* Auth Dropdown / Login Button */}
            {authLoading ? (
              <div
                className="w-8 h-8 border-2 rounded-full animate-spin"
                style={{ borderColor: 'var(--border-mid)', borderTopColor: 'var(--brand)' }}
              />
            ) : user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl font-bold font-prompt text-xs transition-all active:scale-95 shadow-xs"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--brand-border)', color: 'var(--text)' }}
                  title={user.username}
                >
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px]" style={{ background: 'var(--brand)' }}>
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                  <span className="max-w-[80px] sm:max-w-[110px] truncate">{user.username}</span>
                  <ChevronDown size={12} className="text-slate-400" />
                </button>

                {showUserDropdown && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setShowUserDropdown(false)}
                    />
                    <div
                      className="absolute right-0 mt-2 w-52 rounded-2xl shadow-xl z-50 py-2 animate-in fade-in slide-in-from-top-2 duration-150 border"
                      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-mid)' }}
                    >
                      <div className="px-4 py-2 border-b" style={{ borderColor: 'var(--border)' }}>
                        <p className="text-[11px] text-slate-400">เข้าสู่ระบบในชื่อ</p>
                        <p className="text-xs font-bold truncate" style={{ color: 'var(--text)' }}>{user.username}</p>
                      </div>
                      <button
                        onClick={() => {
                          setShowUserDropdown(false);
                          onProfileClick?.();
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold hover:bg-[var(--bg-card)] flex items-center gap-2 font-prompt transition-colors"
                        style={{ color: 'var(--text)' }}
                      >
                        <UserIcon size={14} style={{ color: 'var(--brand)' }} />
                        โปรไฟล์ของฉัน
                      </button>
                      <button
                        onClick={() => {
                          setShowUserDropdown(false);
                          onLogoutClick?.();
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold flex items-center gap-2 mt-1 pt-2 font-prompt transition-colors hover:bg-red-500/10"
                        style={{ color: '#ef4444', borderTop: '1px solid var(--border)' }}
                      >
                        <LogOut size={14} style={{ color: '#ef4444' }} />
                        ออกจากระบบ
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold font-prompt text-xs text-white shadow-sm transition-all active:scale-95"
                style={{ background: 'var(--brand)' }}
              >
                <LogIn size={14} />
                <span>เข้าสู่ระบบ</span>
              </button>
            )}

          </div>
        </div>

        {/* Quarter Tabs (Seamless integrated bar) */}
        <div className="flex items-center gap-1.5 pt-3 mt-3 border-t overflow-x-auto scrollbar-hide" style={{ borderColor: 'var(--border)' }}>
          <span className="text-xs font-medium mr-1 text-slate-400 shrink-0">รอบประเมิน:</span>
          {QUARTERS.map(q => {
            const isSelected = selectedRoundTab === q.value;
            return (
              <button
                key={q.value}
                onClick={() => setSelectedRoundTab(q.value)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold font-prompt transition-all shrink-0 flex items-center gap-1.5"
                style={isSelected ? {
                  background: 'var(--brand)',
                  color: '#ffffff',
                  boxShadow: '0 2px 8px -1px var(--brand-border)',
                } : {
                  background: 'var(--bg-card)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border)',
                }}
              >
                {q.value === "All" && <Layers size={13} />}
                <span>{q.label}</span>
              </button>
            );
          })}
        </div>

      </div>
    </div>
  );
}