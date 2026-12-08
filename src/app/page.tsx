'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Code, LayoutGrid, Table2, CheckCircle2, Calendar, Upload, ExternalLink, AlertCircle } from 'lucide-react';
import HeroBanner from '@/components/home/HeroBanner';
import FilterSection from '@/components/home/FilterSection';
import MoitGrid from '@/components/home/MoitGrid';
import DocumentList from '@/components/home/DocumentList';
import AuthModal from '@/components/modals/AuthModal';
import DocumentModal from '@/components/modals/DocumentModal';
import UserManagementModal from '@/components/modals/UserManagementModal';
import UserProfileModal from '@/components/modals/UserProfileModal';
import MoitManagementModal from '@/components/modals/MoitManagementModal';
import { getDocuments, getMoits, deleteMoit, type Document as GASDocument } from '@/lib/google-apps-script';
import { getCurrentFiscalYear } from '@/lib/fiscal-year';
import {
  getMoitCountForYear,
  getMoitCriterion,
  getMoitDescription,
  isMoitActiveForYear,
  matchDocumentToSubItem,
  type MoitSubItem,
} from '@/lib/moit-data';
import { sanitizeExternalUrl } from '@/lib/security';
import { useAuth } from '@/components/providers/AuthProvider';

// Use the Document type from Google Apps Script
type Document = GASDocument;

export default function Home() {
  // --- Auth State (shared with Navbar via AuthProvider) ---
  const {
    user,
    isSuperAdmin,
    isStaff,
    showAuthModal,
    setShowAuthModal,
    showProfileModal,
    setShowProfileModal,
    showUserModal,
    setShowUserModal,
    reloadAuth,
  } = useAuth();

  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [showMoitModal, setShowMoitModal] = useState(false);
  const [editingDoc, setEditingDoc] = useState<Document | null>(null);

  // --- Data States ---
  const [items, setItems] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(getCurrentFiscalYear().toString());
  const [moitList, setMoitList] = useState<{ id: string; name: string; createdAt: string }[]>([]);
  const [selectedMoit, setSelectedMoit] = useState<string | null>(null);
  const [selectedRoundTab, setSelectedRoundTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState('');
  const [moitViewMode, setMoitViewMode] = useState<'card' | 'table'>('card');
  const [uploadPreset, setUploadPreset] = useState<{ moit?: string; quarter?: string; title?: string } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('ita_moit_view_mode');
    if (saved === 'card' || saved === 'table') {
      setMoitViewMode(saved);
    }
  }, []);

  const handleMoitViewModeChange = (mode: 'card' | 'table') => {
    setMoitViewMode(mode);
    localStorage.setItem('ita_moit_view_mode', mode);
  };

  const fetchData = async (forceRefresh = false) => {
    console.log('fetchData called');
    setLoading(true);
    try {
      const data = await getDocuments(forceRefresh);
      console.log('Fetched documents (raw):', data);
      const normalized = data.map(item => ({
        ...item,
        fiscalYear: String(item.fiscalYear),
        description: String(item.description ?? ''),
      }));
      setItems(normalized);
    } catch (error) {
      console.error('Error fetching documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMoits = async (forceRefresh = false) => {
    try {
      const data = await getMoits(forceRefresh);
      setMoitList(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching MOITs:', error);
    }
  };

  const handleManualRefresh = () => {
    fetchData(true);
    fetchMoits(true);
  };

  useEffect(() => {
    fetchData();
    fetchMoits();
  }, [selectedYear]);

  // --- Logic การนับจำนวนเอกสารต่อ MOIT ---
  const moitCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    items.forEach(item => {
      if (item.fiscalYear === selectedYear) {
        counts[item.moit] = (counts[item.moit] || 0) + 1;
      }
    });
    return counts;
  }, [items, selectedYear]);

  const currentYearDocsCount = useMemo(() => {
    return items.filter(item => item.fiscalYear === selectedYear).length;
  }, [items, selectedYear]);

  const activeMoitsCount = useMemo(() => {
    return Object.values(moitCounts).filter(c => c > 0).length;
  }, [moitCounts]);

  const activeMoitList = useMemo(
    () => moitList.filter((m) => isMoitActiveForYear(m.id, selectedYear)),
    [moitList, selectedYear]
  );

  const totalMoitsCount = activeMoitList.length > 0 ? activeMoitList.length : getMoitCountForYear(selectedYear);

  const selectedCriterion = useMemo(
    () => (selectedMoit ? getMoitCriterion(selectedMoit, selectedYear) : undefined),
    [selectedMoit, selectedYear]
  );

  // --- Logic การกรองรายการเอกสาร ---
  const filteredItems = useMemo(() => {
    if (!selectedMoit) return [];

    console.log('Filtering items:', {
      totalItems: items.length,
      selectedYear,
      selectedMoit,
      selectedRoundTab
    });

    const filtered = items.filter(item => {
      const matchYear = item.fiscalYear === selectedYear;
      const matchMoit = item.moit === selectedMoit;

      // Handle both old (6M/12M) and new (6 เดือน/12 เดือน) quarter values
      let matchRound = selectedRoundTab === "All";
      if (!matchRound) {
        if (selectedRoundTab === "6 เดือน" || selectedRoundTab === "รอบ 6 เดือน") {
          matchRound = item.quarter === "6 เดือน" || item.quarter === "6M" || item.quarter === "รอบ 6 เดือน";
        } else if (selectedRoundTab === "12 เดือน" || selectedRoundTab === "รอบ 12 เดือน") {
          matchRound = item.quarter === "12 เดือน" || item.quarter === "12M" || item.quarter === "รอบ 12 เดือน";
        } else {
          matchRound = item.quarter === selectedRoundTab;
        }
      }

      console.log(`Item ${item.id}:`, {
        fiscalYear: item.fiscalYear,
        moit: item.moit,
        quarter: item.quarter,
        matchYear,
        matchMoit,
        matchRound
      });

      return matchYear && matchMoit && matchRound;
    });

    console.log('Filtered items count:', filtered.length);
    return filtered;
  }, [items, selectedYear, selectedMoit, selectedRoundTab]);

  const handleAddMoit = () => {
    setShowMoitModal(true);
  };

  const handleDeleteMoit = async (moitId: string) => {
    const result = await deleteMoit(moitId);
    if (result.status === 'success') {
      await fetchMoits();
    } else {
      alert(result.message || 'ไม่สามารถลบ MOIT ได้');
    }
  };

  const [customYears, setCustomYears] = useState<string[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('ita_custom_years');
    if (stored) {
      try {
        setCustomYears(JSON.parse(stored));
      } catch (e) {
        console.error('Error parsing custom years', e);
      }
    }
  }, []);

  const handleAddYear = (newYear: string) => {
    if (!customYears.includes(newYear)) {
      const updated = [...customYears, newYear];
      setCustomYears(updated);
      localStorage.setItem('ita_custom_years', JSON.stringify(updated));
    }
    setSelectedYear(newYear);
  };

  const baseYears = ['2570', '2569', '2568'];
  const dbYears = items.map(i => String(i.fiscalYear));
  const availableYears = Array.from(new Set([...baseYears, ...customYears, ...dbYears])).sort().reverse();

  return (
    <main className="flex-1 flex flex-col w-full animate-in fade-in duration-500 pb-12 sm:pb-20" style={{ background: 'var(--bg)' }}>
      <div className="container mx-auto px-3 sm:px-4 mt-4 sm:mt-6 space-y-5 sm:space-y-6">
        
        {/* ส่วนแบนเนอร์สรุปภาพรวม (แสดงเมื่ออยู่หน้ารวม) */}
        {!selectedMoit && (
          <HeroBanner
            totalDocs={currentYearDocsCount}
            activeMoits={activeMoitsCount}
            totalMoits={totalMoitsCount}
            selectedYear={selectedYear}
            selectedRoundTab={selectedRoundTab}
          />
        )}

        {/* ส่วนตัวกรอง */}
        <FilterSection
          selectedYear={selectedYear}
          setSelectedYear={setSelectedYear}
          selectedMoit={selectedMoit}
          setSelectedMoit={setSelectedMoit}
          selectedRoundTab={selectedRoundTab}
          setSelectedRoundTab={setSelectedRoundTab}
          isAdmin={isSuperAdmin}
          isStaff={isStaff}
          onUploadClick={() => setShowDocumentModal(true)}
          onAddMoitClick={handleAddMoit}
          onRefresh={handleManualRefresh}
          availableYears={availableYears}
          onAddYear={handleAddYear}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {/* ส่วนแสดงเนื้อหาหลัก */}
        <div className="mt-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 text-center">
              <div className="relative w-16 h-16 mb-5">
                <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20" />
                <div className="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
                <div className="absolute inset-2.5 rounded-full border-3 border-teal-400/20" />
                <div className="absolute inset-2.5 rounded-full border-3 border-teal-400 border-b-transparent animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.2s' }} />
              </div>
              <p className="font-bold text-base sm:text-lg font-prompt tracking-wide mb-1" style={{ color: 'var(--text)' }}>
                กำลังเชื่อมต่อข้อมูลเอกสาร ITA...
              </p>
              <p className="text-xs text-slate-400 font-prompt">
                โรงพยาบาลหนองหาน จังหวัดอุดรธานี
              </p>
            </div>
          ) : !selectedMoit ? (
            /* แสดง Grid ของ MOIT 1-20 */
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div
                  className="inline-flex items-center gap-3 rounded-2xl px-4 py-2 shadow-2xs"
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', backdropFilter: 'blur(8px)' }}
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ background: 'var(--brand)', boxShadow: '0 0 8px 2px var(--brand-border)' }}
                  />
                  <h2 className="text-base sm:text-lg font-bold tracking-tight font-prompt" style={{ color: 'var(--text)' }}>
                    หมวดหมู่ตัวชี้วัด
                    <span className="ml-1.5 font-bold" style={{ color: 'var(--brand)' }}>MOIT 1–{totalMoitsCount}</span>
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className="flex items-center p-1 rounded-xl gap-1"
                    style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
                  >
                    <button
                      type="button"
                      onClick={() => handleMoitViewModeChange('card')}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold font-prompt transition-all cursor-pointer"
                      style={
                        moitViewMode === 'card'
                          ? { background: 'var(--bg-surface)', color: 'var(--brand)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }
                          : { color: 'var(--text-muted)' }
                      }
                    >
                      <LayoutGrid size={14} />
                      <span>การ์ด</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoitViewModeChange('table')}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold font-prompt transition-all cursor-pointer"
                      style={
                        moitViewMode === 'table'
                          ? { background: 'var(--bg-surface)', color: 'var(--brand)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }
                          : { color: 'var(--text-muted)' }
                      }
                    >
                      <Table2 size={14} />
                      <span>ตาราง</span>
                    </button>
                  </div>
                </div>
              </div>
              <MoitGrid
                moitList={activeMoitList.length > 0 ? activeMoitList : undefined}
                onSelect={setSelectedMoit}
                docCounts={moitCounts}
                canManage={isSuperAdmin}
                canDelete={isSuperAdmin}
                onAddMoitClick={handleAddMoit}
                onDeleteMoit={handleDeleteMoit}
                searchQuery={searchQuery}
                viewMode={moitViewMode}
                selectedYear={selectedYear}
              />
            </div>
          ) : (
            /* แสดงรายการเอกสารใน MOIT ที่เลือก */
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <div
                    className="inline-flex items-center gap-3 rounded-2xl px-5 py-3 shadow-2xs flex-wrap"
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', backdropFilter: 'blur(8px)' }}
                  >
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ background: 'var(--brand)', boxShadow: '0 0 8px 2px var(--brand-border)' }}
                    />
                    <h2 className="text-xl font-bold tracking-wide font-prompt flex items-center gap-2" style={{ color: 'var(--text)' }}>
                      {selectedMoit}
                    </h2>
                    {getMoitDescription(selectedMoit, selectedYear) && (
                      <span className="text-xs md:text-sm font-normal opacity-75 border-l pl-3 dark:border-white/20 line-clamp-1" style={{ color: 'var(--text-secondary)' }}>
                        {getMoitDescription(selectedMoit, selectedYear)}
                      </span>
                    )}
                    <span
                      className="px-2.5 py-0.5 rounded-full text-xs font-bold font-prompt"
                      style={{ background: 'var(--brand-light)', border: '1px solid var(--brand-border)', color: 'var(--brand)' }}
                    >
                      {filteredItems.length} รายการ
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedMoit(null)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold font-prompt transition-all active:scale-95 self-start sm:self-auto hover:opacity-80"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
                >
                  ← กลับไปหน้ารวม MOIT
                </button>
              </div>

              {selectedCriterion && (
                <div
                  className="rounded-2xl sm:rounded-3xl p-4 sm:p-5 space-y-4 shadow-2xs"
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} style={{ color: 'var(--brand)' }} />
                      <h3 className="text-sm sm:text-base font-bold font-prompt" style={{ color: 'var(--text)' }}>
                        เกณฑ์การประเมิน MOPH ITA 2027 — {selectedCriterion.id}
                      </h3>
                    </div>
                    <span
                      className="px-3 py-1 rounded-full text-xs font-bold font-prompt"
                      style={{
                        background: 'var(--brand-light)',
                        color: 'var(--brand)',
                        border: '1px solid var(--brand-border)',
                      }}
                    >
                      {selectedCriterion.roundLabel}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {selectedCriterion.round6SubItems.length > 0 && (
                      <div
                        className={`rounded-2xl p-3.5 sm:p-4 space-y-2.5 transition-opacity ${
                          selectedRoundTab === '12 เดือน' ? 'opacity-65' : ''
                        }`}
                        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-xs font-bold font-prompt text-sky-600 dark:text-sky-400">
                            รายการไฟล์ประเมิน รอบ 6 เดือน
                          </span>
                          {selectedCriterion.round6Period && (
                            <span className="text-[11px] font-medium font-prompt" style={{ color: 'var(--text-muted)' }}>
                              {selectedCriterion.round6Period}
                            </span>
                          )}
                        </div>
                        <ul className="space-y-2">
                          {selectedCriterion.round6SubItems.map((sub: MoitSubItem) => {
                            const roundDocs = items.filter(
                              (item) =>
                                String(item.fiscalYear) === String(selectedYear) &&
                                item.moit === selectedMoit &&
                                (item.quarter === '6 เดือน' || item.quarter === '6M' || item.quarter === 'รอบ 6 เดือน') &&
                                matchDocumentToSubItem(item.title, sub)
                            );
                            const hasFile = roundDocs.length > 0;
                            return (
                              <li
                                key={sub.code}
                                className="rounded-xl p-2.5 space-y-1.5"
                                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-start gap-2 text-xs font-prompt leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                                    {hasFile ? (
                                      <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-500" />
                                    ) : (
                                      <AlertCircle size={14} className="shrink-0 mt-0.5 text-amber-500" />
                                    )}
                                    <span>
                                      <strong className="font-bold" style={{ color: 'var(--text)' }}>{sub.code}</strong>{' '}
                                      {sub.label}
                                    </span>
                                  </div>
                                  <span
                                    className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold font-prompt ${
                                      hasFile
                                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                                    }`}
                                  >
                                    {hasFile ? `มีไฟล์แล้ว (${roundDocs.length})` : 'ยังไม่มีไฟล์'}
                                  </span>
                                </div>
                                {hasFile ? (
                                  <div className="flex flex-wrap gap-1.5 pl-5">
                                    {roundDocs.map((doc) => {
                                      const safeUrl = sanitizeExternalUrl(doc.url);
                                      return safeUrl ? (
                                        <a
                                          key={doc.id}
                                          href={safeUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 text-[11px] font-medium font-prompt px-2 py-0.5 rounded-lg hover:underline"
                                          style={{ background: 'var(--brand-light)', color: 'var(--brand)' }}
                                        >
                                          <ExternalLink size={11} />
                                          <span className="truncate max-w-[200px]">{doc.fileName || doc.title}</span>
                                        </a>
                                      ) : null;
                                    })}
                                  </div>
                                ) : isStaff ? (
                                  <div className="pl-5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingDoc(null);
                                        setUploadPreset({
                                          moit: selectedMoit || 'MOIT 1',
                                          quarter: '6 เดือน',
                                          title: `${sub.code} ${sub.label}`,
                                        });
                                        setShowDocumentModal(true);
                                      }}
                                      className="inline-flex items-center gap-1 text-[11px] font-bold font-prompt px-2.5 py-1 rounded-lg transition-opacity hover:opacity-85 cursor-pointer"
                                      style={{ background: 'var(--brand-light)', color: 'var(--brand)', border: '1px solid var(--brand-border)' }}
                                    >
                                      <Upload size={11} />
                                      <span>อัปโหลด {sub.code}</span>
                                    </button>
                                  </div>
                                ) : null}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    <div
                      className={`rounded-2xl p-3.5 sm:p-4 space-y-2.5 transition-opacity ${
                        selectedRoundTab === '6 เดือน' ? 'opacity-65' : ''
                      }`}
                      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-bold font-prompt text-emerald-600 dark:text-emerald-400">
                          รายการไฟล์ประเมิน รอบ 12 เดือน
                        </span>
                        {selectedCriterion.round12Period && (
                          <span className="text-[11px] font-medium font-prompt" style={{ color: 'var(--text-muted)' }}>
                            {selectedCriterion.round12Period}
                          </span>
                        )}
                      </div>
                      {selectedCriterion.round12SubItems.length > 0 ? (
                        <ul className="space-y-2">
                          {selectedCriterion.round12SubItems.map((sub: MoitSubItem) => {
                            const roundDocs = items.filter(
                              (item) =>
                                String(item.fiscalYear) === String(selectedYear) &&
                                item.moit === selectedMoit &&
                                (item.quarter === '12 เดือน' || item.quarter === '12M' || item.quarter === 'รอบ 12 เดือน') &&
                                matchDocumentToSubItem(item.title, sub)
                            );
                            const hasFile = roundDocs.length > 0;
                            return (
                              <li
                                key={sub.code}
                                className="rounded-xl p-2.5 space-y-1.5"
                                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-start gap-2 text-xs font-prompt leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                                    {hasFile ? (
                                      <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-500" />
                                    ) : (
                                      <AlertCircle size={14} className="shrink-0 mt-0.5 text-amber-500" />
                                    )}
                                    <span>
                                      <strong className="font-bold" style={{ color: 'var(--text)' }}>{sub.code}</strong>{' '}
                                      {sub.label}
                                    </span>
                                  </div>
                                  <span
                                    className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold font-prompt ${
                                      hasFile
                                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                                    }`}
                                  >
                                    {hasFile ? `มีไฟล์แล้ว (${roundDocs.length})` : 'ยังไม่มีไฟล์'}
                                  </span>
                                </div>
                                {hasFile ? (
                                  <div className="flex flex-wrap gap-1.5 pl-5">
                                    {roundDocs.map((doc) => {
                                      const safeUrl = sanitizeExternalUrl(doc.url);
                                      return safeUrl ? (
                                        <a
                                          key={doc.id}
                                          href={safeUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 text-[11px] font-medium font-prompt px-2 py-0.5 rounded-lg hover:underline"
                                          style={{ background: 'var(--brand-light)', color: 'var(--brand)' }}
                                        >
                                          <ExternalLink size={11} />
                                          <span className="truncate max-w-[200px]">{doc.fileName || doc.title}</span>
                                        </a>
                                      ) : null;
                                    })}
                                  </div>
                                ) : isStaff ? (
                                  <div className="pl-5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingDoc(null);
                                        setUploadPreset({
                                          moit: selectedMoit || 'MOIT 1',
                                          quarter: '12 เดือน',
                                          title: `${sub.code} ${sub.label}`,
                                        });
                                        setShowDocumentModal(true);
                                      }}
                                      className="inline-flex items-center gap-1 text-[11px] font-bold font-prompt px-2.5 py-1 rounded-lg transition-opacity hover:opacity-85 cursor-pointer"
                                      style={{ background: 'var(--brand-light)', color: 'var(--brand)', border: '1px solid var(--brand-border)' }}
                                    >
                                      <Upload size={11} />
                                      <span>อัปโหลด {sub.code}</span>
                                    </button>
                                  </div>
                                ) : null}
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className="text-xs font-prompt" style={{ color: 'var(--text-muted)' }}>
                          ไม่ต้องประเมินในรอบ 12 เดือน (ประเมินเฉพาะรอบ 6 เดือน)
                        </p>
                      )}
                    </div>
                  </div>

                  {selectedCriterion.note && (
                    <p className="text-xs font-prompt px-3 py-2 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                      {selectedCriterion.note}
                    </p>
                  )}
                </div>
              )}

              <DocumentList
                documents={filteredItems}
                isAdmin={isStaff}
                onDocumentDeleted={() => fetchData(true)}
                onEdit={(doc) => {
                  setEditingDoc(doc);
                  setShowDocumentModal(true);
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer
        className="mt-20 py-10 backdrop-blur-sm"
        style={{ background: 'var(--footer-bg)', borderTop: '1px solid var(--footer-divider)' }}
      >
        <div className="container mx-auto px-4 text-center space-y-3">

          {/* Logo + ชื่อโรงพยาบาล */}
          <div className="flex items-center justify-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.18)' }}
            >
              <span className="text-white font-bold text-sm">ITA</span>
            </div>
            <p className="text-lg font-bold font-prompt" style={{ color: 'var(--footer-text)' }}>
              {new Date().getFullYear()} โรงพยาบาลหนองหาน อำเภอหนองหาน จังหวัดอุดรธานี
            </p>
          </div>

          {/* ชื่อระบบ */}
          <p className="text-sm font-medium font-prompt" style={{ color: 'var(--footer-sub)' }}>
            MOPH Open Data Integrity and Transparency Assessment (ITA) Portal
          </p>

          {/* Divider */}
          <div className="flex items-center justify-center gap-3 pt-1">
            <div className="h-px w-16" style={{ background: 'var(--footer-divider)' }} />
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--footer-muted)', opacity: 0.7 }} />
            <div className="h-px w-16" style={{ background: 'var(--footer-divider)' }} />
          </div>

          {/* Developer credit */}
          <div
            className="inline-flex items-center gap-3 rounded-xl px-4 py-2"
            style={{ border: '1px solid var(--border-mid)' }}
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'var(--brand)' }}>
              <Code size={16} color="#ffffff" />
            </div>
            <p className="text-xs font-prompt" style={{ color: 'var(--footer-sub)' }}>
              พัฒนาโดย <span className="font-bold" style={{ color: 'var(--brand)' }}>นายศุภชัย สุนารักษ์</span> &nbsp;&middot;&nbsp; นักวิชาการสถิติ &nbsp;&middot;&nbsp; กลุ่มงานสุขภาพดิจิทัล
            </p>
          </div>

        </div>
      </footer>

      {/* === Modals === */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={() => {
          reloadAuth();
          setShowAuthModal(false);
        }}
      />
      <DocumentModal
        isOpen={showDocumentModal}
        editDoc={editingDoc}
        currentYear={selectedYear}
        availableYears={availableYears}
        defaultMoit={uploadPreset?.moit}
        defaultQuarter={uploadPreset?.quarter}
        defaultTitle={uploadPreset?.title}
        onClose={() => {
          setShowDocumentModal(false);
          setEditingDoc(null);
          setUploadPreset(null);
        }}
        onUploadSuccess={() => {
          setShowDocumentModal(false);
          setEditingDoc(null);
          setUploadPreset(null);
          fetchData(true);
        }}
      />
      <UserManagementModal
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
      />
      {user && (
        <UserProfileModal
          isOpen={showProfileModal}
          onClose={() => setShowProfileModal(false)}
          userId={user.username}
        />
      )}
      <MoitManagementModal
        isOpen={showMoitModal}
        onClose={() => setShowMoitModal(false)}
        onAddSuccess={fetchMoits}
      />
    </main>
  );
}
