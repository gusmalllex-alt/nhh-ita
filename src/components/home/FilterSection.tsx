'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Filter,
  RefreshCw,
  LayoutGrid,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Layers,
  Upload,
  Plus,
  Check,
  Search,
  X,
} from 'lucide-react';

const QUARTERS = [
  { value: 'All', label: 'ทุกรอบประเมิน', shortLabel: 'ทุกรอบ' },
  { value: '6 เดือน', label: 'รอบ 6 เดือน', shortLabel: '6 เดือน' },
  { value: '12 เดือน', label: 'รอบ 12 เดือน', shortLabel: '12 เดือน' },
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
  onUploadClick?: () => void;
  onAddMoitClick?: () => void;
  onRefresh?: () => void;
  availableYears?: string[];
  onAddYear?: (year: string) => void;
  searchQuery?: string;
  setSearchQuery?: (q: string) => void;
}

export default function FilterSection({
  selectedYear,
  setSelectedYear,
  selectedMoit,
  setSelectedMoit,
  selectedRoundTab,
  setSelectedRoundTab,
  isAdmin = false,
  isStaff = false,
  onUploadClick,
  onAddMoitClick,
  onRefresh,
  availableYears = [],
  onAddYear,
  searchQuery = '',
  setSearchQuery,
}: FilterSectionProps) {
  const [refreshing, setRefreshing] = useState(false);
  const [showYearDropdown, setShowYearDropdown] = useState(false);
  const yearRef = useRef<HTMLDivElement>(null);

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
    <div className="mb-5 sm:mb-6">
      <div
        className="rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 shadow-sm transition-all duration-300"
        style={{
          background: 'var(--glass-bg)',
          border: '1px solid var(--border)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4">
          {/* Left: Breadcrumb / Title */}
          <div className="flex items-center justify-between gap-3 w-full lg:w-auto">
            {selectedMoit ? (
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => {
                    setSelectedMoit(null);
                    setSelectedRoundTab('All');
                  }}
                  className="flex items-center gap-1.5 transition-all font-semibold px-3.5 py-2 min-h-[38px] rounded-xl active:scale-95 text-xs sm:text-sm font-prompt hover:shadow-sm cursor-pointer"
                  style={{
                    color: 'var(--brand)',
                    border: '1px solid var(--brand-border)',
                    background: 'var(--brand-light)',
                  }}
                >
                  <LayoutGrid size={15} /> หน้ารวม MOIT
                </button>
                <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />
                <div
                  className="flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl font-bold font-prompt text-xs sm:text-sm"
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-mid)',
                    color: 'var(--text)',
                  }}
                >
                  <FolderOpen size={15} style={{ color: 'var(--brand)' }} />
                  <span>{selectedMoit}</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center text-white shadow-md shadow-emerald-500/15 shrink-0"
                  style={{ background: 'var(--brand)' }}
                >
                  <LayoutGrid size={18} />
                </div>
                <div>
                  <h2
                    className="font-bold text-sm sm:text-base font-prompt tracking-tight"
                    style={{ color: 'var(--text)' }}
                  >
                    ตัวกรองและค้นหาเอกสาร ITA
                  </h2>
                  <p className="text-[11px] sm:text-xs font-prompt" style={{ color: 'var(--text-secondary)' }}>
                    เลือกปีงบประมาณ รอบประเมิน หรือพิมพ์คำค้นหา
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right: Search + Year + Refresh + Staff Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
            {/* Search Box (hidden when inside specific MOIT because DocumentList has its own search) */}
            {setSearchQuery && !selectedMoit && (
              <div className="relative w-full sm:w-56 md:w-64">
                <Search
                  size={14}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--text-muted)' }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหา MOIT หรือตัวชี้วัด..."
                  className="w-full pl-9 pr-8 py-2.5 min-h-[40px] rounded-xl text-xs sm:text-sm font-prompt outline-none transition-all focus:ring-2 focus:ring-emerald-500"
                  style={{
                    background: 'var(--input-bg)',
                    border: '1px solid var(--border-mid)',
                    color: 'var(--text)',
                  }}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md hover:opacity-75"
                    style={{ color: 'var(--text-muted)' }}
                    aria-label="ล้างคำค้นหา"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            )}

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {/* Year Selector */}
              <div className="relative flex-1 sm:flex-initial sm:min-w-[145px]" ref={yearRef}>
                <button
                  onClick={() => setShowYearDropdown(!showYearDropdown)}
                  className="w-full flex items-center justify-between gap-2 pl-9 pr-3 py-2.5 min-h-[40px] rounded-xl text-xs sm:text-sm font-bold font-prompt transition-all shadow-2xs cursor-pointer"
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
                <Filter
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--brand)' }}
                />

                {showYearDropdown && (
                  <div
                    className="absolute left-0 mt-1.5 w-full min-w-[170px] rounded-2xl shadow-xl z-50 py-1.5 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150"
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-mid)',
                      maxHeight: '300px',
                      overflowY: 'auto',
                    }}
                  >
                    {availableYears.map((year) => (
                      <button
                        key={year}
                        onClick={() => {
                          setSelectedYear(String(year));
                          setShowYearDropdown(false);
                        }}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs sm:text-sm font-prompt transition-colors text-left"
                        style={{
                          color: String(year) === selectedYear ? 'var(--brand)' : 'var(--text)',
                          fontWeight: String(year) === selectedYear ? 700 : 400,
                        }}
                        onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = 'var(--bg-card)')}
                        onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = 'transparent')}
                      >
                        <span>ปีงบประมาณ {year}</span>
                        {String(year) === selectedYear && <Check size={14} style={{ color: 'var(--brand)' }} />}
                      </button>
                    ))}
                    {isAdmin && onAddYear && (
                      <div className="border-t mt-1 pt-1" style={{ borderColor: 'var(--border)' }}>
                        <button
                          onClick={() => {
                            const newYear = window.prompt('เพิ่มปีงบประมาณใหม่ (เช่น 2571)');
                            if (newYear && newYear.trim() !== '') {
                              onAddYear(newYear.trim());
                              setShowYearDropdown(false);
                            }
                          }}
                          className="w-full flex items-center gap-2 px-3.5 py-2.5 text-xs font-prompt transition-colors text-left font-semibold"
                          style={{ color: 'var(--brand)' }}
                          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = 'var(--bg-card)')}
                          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = 'transparent')}
                        >
                          <Plus size={14} /> เพิ่มปีงบประมาณ
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Refresh */}
              <button
                onClick={handleRefresh}
                className="p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition-all active:scale-95 shadow-2xs shrink-0 cursor-pointer"
                style={{
                  background: 'var(--input-bg)',
                  border: '1px solid var(--border-mid)',
                  color: 'var(--text)',
                }}
                title="รีโหลดข้อมูล"
                aria-label="รีโหลดข้อมูล"
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? 'animate-spin' : ''}
                  style={{ color: refreshing ? 'var(--brand)' : 'inherit' }}
                />
              </button>

              {/* Staff / Admin Upload & Add MOIT */}
              {isStaff && (
                <>
                  <button
                    onClick={onUploadClick}
                    className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[40px] rounded-xl font-bold font-prompt text-xs sm:text-sm text-white shadow-sm transition-all active:scale-95 shrink-0 cursor-pointer"
                    style={{ background: 'var(--brand)' }}
                    title="อัปโหลดเอกสาร"
                  >
                    <Upload size={15} />
                    <span>อัปโหลด</span>
                  </button>
                  {isAdmin && onAddMoitClick && (
                    <button
                      onClick={onAddMoitClick}
                      className="flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[40px] rounded-xl font-bold font-prompt text-xs sm:text-sm transition-all active:scale-95 shrink-0 cursor-pointer"
                      style={{
                        background: 'var(--brand-light)',
                        color: 'var(--brand)',
                        border: '1px solid var(--brand-border)',
                      }}
                      title="เพิ่ม MOIT"
                    >
                      <Plus size={15} />
                      <span className="hidden md:inline">เพิ่ม MOIT</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Quarter Tabs — 3-column grid on mobile for easy thumb tap, inline flex on desktop */}
        <div
          className="pt-3 mt-3 border-t flex flex-col sm:flex-row sm:items-center gap-2"
          style={{ borderColor: 'var(--border)' }}
        >
          <span className="text-[11px] sm:text-xs font-medium font-prompt shrink-0" style={{ color: 'var(--text-muted)' }}>
            รอบการประเมิน:
          </span>
          <div className="grid grid-cols-3 sm:flex items-center gap-1.5 w-full sm:w-auto">
            {QUARTERS.map((q) => {
              const isSelected = selectedRoundTab === q.value;
              return (
                <button
                  key={q.value}
                  onClick={() => setSelectedRoundTab(q.value)}
                  className="px-2.5 sm:px-3.5 py-2 sm:py-1.5 min-h-[36px] rounded-xl text-xs font-bold font-prompt transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                  style={
                    isSelected
                      ? {
                          background: 'var(--brand)',
                          color: '#ffffff',
                          boxShadow: '0 2px 8px -1px var(--brand-border)',
                        }
                      : {
                          background: 'var(--bg-card)',
                          color: 'var(--text-secondary)',
                          border: '1px solid var(--border)',
                        }
                  }
                >
                  {q.value === 'All' && <Layers size={13} className="hidden sm:inline shrink-0" />}
                  <span className="sm:hidden">{q.shortLabel}</span>
                  <span className="hidden sm:inline">{q.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
