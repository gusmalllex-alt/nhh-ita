'use client';

import React from 'react';
import { getMoitCountForYear, getMoitCriterion, getMoitDescription } from '@/lib/moit-data';
import {
  FolderKanban,
  FileCheck2,
  ArrowUpRight,
  Trash2,
  Plus,
  Inbox,
} from 'lucide-react';

interface Moit {
  id: string;
  name: string;
  createdAt: string;
}

interface MoitGridProps {
  onSelect: (moitId: string) => void;
  moitList?: Moit[];
  docCounts?: Record<string, number>;
  canManage?: boolean;
  canDelete?: boolean;
  onAddMoitClick?: () => void;
  onDeleteMoit?: (moitId: string) => void;
  searchQuery?: string;
  viewMode?: 'card' | 'table';
  selectedYear?: string;
}

function getRoundBadgeMeta(moitId: string, fiscalYear?: string) {
  const criterion = getMoitCriterion(moitId, fiscalYear);
  if (!criterion) return null;
  if (criterion.roundMode === 'round6') {
    return {
      shortLabel: 'รอบ 6 เดือนเท่านั้น',
      fullLabel: criterion.roundLabel,
      className: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20',
    };
  }
  if (criterion.roundMode === 'both') {
    return {
      shortLabel: 'รอบ 6 และ 12 เดือน',
      fullLabel: criterion.roundLabel,
      className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20',
    };
  }
  return {
    shortLabel: 'รอบ 6 / 12 เดือน',
    fullLabel: criterion.roundLabel,
    className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20',
  };
}

export default function MoitGrid({
  onSelect,
  moitList,
  docCounts = {},
  canManage = false,
  canDelete = false,
  onAddMoitClick,
  onDeleteMoit,
  searchQuery = '',
  viewMode = 'card',
  selectedYear,
}: MoitGridProps) {
  const effectiveList = moitList ?? Array.from({ length: getMoitCountForYear(selectedYear) }, (_, i) => ({
    id: `MOIT ${i + 1}`,
    name: `MOIT ${i + 1}`,
    createdAt: new Date().toISOString(),
  }));

  const filteredList = effectiveList.filter((moit) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const nameMatch = moit.name.toLowerCase().includes(q);
    const idMatch = moit.id.toLowerCase().includes(q);
    const desc = getMoitDescription(moit.id, selectedYear).toLowerCase();
    const descMatch = desc.includes(q);
    return nameMatch || idMatch || descMatch;
  });

  if (filteredList.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center py-16 text-center rounded-3xl p-8 border border-dashed"
        style={{ borderColor: 'var(--border-mid)', background: 'var(--bg-card)' }}
      >
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 text-slate-400 bg-slate-200/50 dark:bg-slate-800">
          <Inbox size={32} />
        </div>
        <h3 className="font-bold text-base mb-1" style={{ color: 'var(--text)' }}>
          ไม่พบหมวดหมู่ MOIT ที่ตรงกับการค้นหา
        </h3>
        <p className="text-xs text-slate-400 max-w-sm">
          ลองค้นหาด้วยคำอื่น เช่น &ldquo;จัดซื้อจัดจ้าง&rdquo;, &ldquo;บุคลากร&rdquo;, หรือ &ldquo;MOIT 1&rdquo;
        </p>
      </div>
    );
  }

  if (viewMode === 'table') {
    return (
      <div
        className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs border animate-in fade-in duration-300"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border-mid)' }}>
                <th
                  className="px-4 py-3.5 text-xs font-bold uppercase tracking-wider font-prompt w-28 sm:w-36"
                  style={{ color: 'var(--text-muted)' }}
                >
                  รหัสตัวชี้วัด
                </th>
                <th
                  className="px-4 py-3.5 text-xs font-bold uppercase tracking-wider font-prompt"
                  style={{ color: 'var(--text-muted)' }}
                >
                  รายละเอียดตัวชี้วัด
                </th>
                <th
                  className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider font-prompt w-36"
                  style={{ color: 'var(--text-muted)' }}
                >
                  สถานะเอกสาร
                </th>
                <th
                  className="px-4 py-3.5 text-right text-xs font-bold uppercase tracking-wider font-prompt w-28"
                  style={{ color: 'var(--text-muted)' }}
                >
                  ดำเนินการ
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredList.map((moit, idx) => {
                const count = docCounts[moit.id] || 0;
                const hasDocs = count > 0;
                const roundBadge = getRoundBadgeMeta(moit.id, selectedYear);

                return (
                  <tr
                    key={moit.id}
                    onClick={() => onSelect(moit.id)}
                    className="group cursor-pointer transition-colors hover:bg-[var(--bg-card)]"
                    style={{
                      borderBottom: idx === filteredList.length - 1 ? 'none' : '1px solid var(--border)',
                    }}
                  >
                    <td className="px-4 py-3.5 align-middle">
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-xl text-xs font-extrabold font-prompt uppercase tracking-wider"
                        style={
                          hasDocs
                            ? {
                                background: 'var(--brand-light)',
                                color: 'var(--brand)',
                                border: '1px solid var(--brand-border)',
                              }
                            : {
                                background: 'var(--bg-card)',
                                color: 'var(--text-muted)',
                                border: '1px solid var(--border)',
                              }
                        }
                      >
                        {moit.name}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      <p
                        className="text-xs sm:text-sm font-semibold font-prompt group-hover:text-[var(--brand)] transition-colors"
                        style={{ color: 'var(--text)' }}
                      >
                        {getMoitDescription(moit.id, selectedYear) || moit.name}
                      </p>
                      {roundBadge && (
                        <span className={`inline-flex items-center mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold font-prompt ${roundBadge.className}`}>
                          {roundBadge.shortLabel}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-center align-middle">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold font-prompt"
                        style={
                          hasDocs
                            ? {
                                background: 'var(--brand-light)',
                                color: 'var(--brand)',
                                border: '1px solid var(--brand-border)',
                              }
                            : {
                                background: 'var(--bg-card)',
                                color: 'var(--text-muted)',
                                border: '1px solid var(--border)',
                              }
                        }
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: hasDocs ? 'var(--brand)' : 'var(--text-muted)' }}
                        />
                        {count > 0 ? `${count} รายการ` : 'ยังไม่มีเอกสาร'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right align-middle">
                      <div className="inline-flex items-center gap-1.5">
                        {canDelete && onDeleteMoit && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm(`ยืนยันการลบ ${moit.name}?`)) {
                                onDeleteMoit(moit.id);
                              }
                            }}
                            className="p-1.5 rounded-lg opacity-60 hover:opacity-100 hover:bg-rose-500/10 text-rose-500 transition-all"
                            title={`ลบ ${moit.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                        <span
                          className="inline-flex items-center gap-1 text-xs font-bold font-prompt"
                          style={{ color: 'var(--brand)' }}
                        >
                          เปิดดู <ArrowUpRight size={14} />
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {canManage && onAddMoitClick && (
          <div
            className="p-3 border-t flex justify-end"
            style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}
          >
            <button
              onClick={onAddMoitClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold font-prompt transition-all cursor-pointer"
              style={{
                background: 'var(--brand-light)',
                color: 'var(--brand)',
                border: '1px solid var(--brand-border)',
              }}
            >
              <Plus size={15} /> เพิ่มหมวดหมู่ MOIT
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {filteredList.map((moit) => {
        const count = docCounts[moit.id] || 0;
        const hasDocs = count > 0;

        return (
          <div
            key={moit.id}
            role="button"
            tabIndex={0}
            onClick={() => onSelect(moit.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onSelect(moit.id);
            }}
            className="group relative flex flex-col justify-between p-4 sm:p-6 rounded-2xl sm:rounded-3xl transition-all duration-300 text-left cursor-pointer select-none overflow-hidden focus:outline-none focus:ring-2 focus:ring-emerald-500/40 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/10 active:scale-[0.98] border"
            style={{
              background: 'var(--bg-surface)',
              borderColor: 'var(--border)',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.borderColor = hasDocs ? 'var(--brand)' : 'var(--border-mid)';
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.borderColor = 'var(--border)';
            }}
          >
            {/* Top accent line for active MOITs */}
            {hasDocs && (
              <div
                className="absolute top-0 left-0 right-0 h-1 opacity-80 group-hover:opacity-100 transition-opacity"
                style={{ background: 'linear-gradient(90deg, var(--brand) 0%, #14b8a6 100%)' }}
              />
            )}

            {/* Ambient subtle glow when has documents */}
            {hasDocs && (
              <div
                className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl pointer-events-none opacity-20 transition-opacity group-hover:opacity-40"
                style={{ background: 'var(--brand)' }}
              />
            )}

            {/* Top Bar inside card: MOIT Index Badge & Actions */}
            <div className="w-full flex items-center justify-between mb-3.5 sm:mb-4 relative z-10">
              <span
                className="px-3 py-1 rounded-xl text-xs font-extrabold font-prompt tracking-wider uppercase"
                style={
                  hasDocs
                    ? {
                        background: 'var(--brand-light)',
                        color: 'var(--brand)',
                        border: '1px solid var(--brand-border)',
                      }
                    : {
                        background: 'var(--bg-card)',
                        color: 'var(--text-muted)',
                        border: '1px solid var(--border)',
                      }
                }
              >
                {moit.name}
              </span>

              <div className="flex items-center gap-1.5">
                {canDelete && onDeleteMoit && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`ยืนยันการลบ ${moit.name}?`)) {
                        onDeleteMoit(moit.id);
                      }
                    }}
                    className="p-1.5 rounded-xl opacity-60 hover:opacity-100 hover:bg-rose-500/10 text-rose-500 transition-all"
                    title={`ลบ ${moit.name}`}
                  >
                    <Trash2 size={13} />
                  </button>
                )}

                <div
                  className="w-7 h-7 rounded-xl flex items-center justify-center transition-all duration-300 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  style={{
                    background: hasDocs ? 'var(--brand-light)' : 'var(--bg-card)',
                    color: hasDocs ? 'var(--brand)' : 'var(--text-muted)',
                  }}
                >
                  <ArrowUpRight size={14} />
                </div>
              </div>
            </div>

            {/* Icon + Information */}
            <div className="relative z-10 flex sm:flex-col items-start sm:items-stretch gap-3.5 sm:gap-3 mb-3.5 sm:mb-4">
              <div
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-xs group-hover:scale-105 shrink-0"
                style={
                  hasDocs
                    ? {
                        background: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
                        color: '#ffffff',
                        boxShadow: '0 6px 14px -3px rgba(5, 150, 105, 0.35)',
                      }
                    : {
                        background: 'var(--bg-card)',
                        color: 'var(--text-muted)',
                        border: '1px solid var(--border)',
                      }
                }
              >
                {hasDocs ? <FileCheck2 size={22} strokeWidth={2} /> : <FolderKanban size={22} strokeWidth={1.8} />}
              </div>

              <div>
                <h3
                  className="font-bold text-sm sm:text-base font-prompt line-clamp-2 leading-snug group-hover:text-[var(--brand)] transition-colors"
                  style={{ color: 'var(--text)' }}
                >
                  {getMoitDescription(moit.id, selectedYear) || moit.name}
                </h3>
                {(() => {
                  const roundBadge = getRoundBadgeMeta(moit.id, selectedYear);
                  if (!roundBadge) return null;
                  return (
                    <span className={`inline-flex items-center mt-2 px-2 py-0.5 rounded-full text-[10px] font-bold font-prompt ${roundBadge.className}`}>
                      {roundBadge.shortLabel}
                    </span>
                  );
                })()}
              </div>
            </div>

            {/* Bottom Status Pill */}
            <div
              className="w-full pt-3 border-t relative z-10 flex items-center justify-between"
              style={{ borderColor: 'var(--border)' }}
            >
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold font-prompt transition-all"
                style={
                  hasDocs
                    ? {
                        background: 'var(--brand-light)',
                        color: 'var(--brand)',
                        border: '1px solid var(--brand-border)',
                      }
                    : {
                        background: 'var(--bg-card)',
                        color: 'var(--text-muted)',
                        border: '1px solid var(--border)',
                      }
                }
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    background: hasDocs ? 'var(--brand)' : 'var(--text-muted)',
                  }}
                />
                {count > 0 ? `${count} รายการ` : 'ยังไม่มีเอกสาร'}
              </span>

              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                เปิดดู &rarr;
              </span>
            </div>
          </div>
        );
      })}

      {/* Add MOIT Card for Admins */}
      {canManage && onAddMoitClick && (
        <button
          onClick={onAddMoitClick}
          className="group relative flex flex-col items-center justify-center p-6 rounded-3xl transition-all duration-300 text-center cursor-pointer min-h-[220px] border-2 border-dashed hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background: 'var(--bg-card)',
            borderColor: 'var(--brand-border)',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = 'var(--brand)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = 'var(--brand-border)';
          }}
        >
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110 shadow-xs"
            style={{
              background: 'var(--brand-light)',
              color: 'var(--brand)',
              border: '1px solid var(--brand-border)',
            }}
          >
            <Plus size={22} strokeWidth={2.5} />
          </div>
          <span className="font-bold text-xs sm:text-sm font-prompt" style={{ color: 'var(--brand)' }}>
            + เพิ่มหมวดหมู่ MOIT
          </span>
          <span className="text-[11px] font-prompt mt-1" style={{ color: 'var(--text-muted)' }}>
            สร้างตัวชี้วัดใหม่สำหรับปีงบประมาณ
          </span>
        </button>
      )}
    </div>
  );
}
