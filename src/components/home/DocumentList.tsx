'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  FileSpreadsheet,
  ExternalLink,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  User as UserIcon,
  Calendar,
  FolderOpen,
  ArrowUpRight,
  LayoutGrid,
  Table2
} from 'lucide-react';
import { deleteDocument, type Document as GASDocument } from '@/lib/google-apps-script';
import { sanitizeExternalUrl } from '@/lib/security';

interface DocumentListProps {
  documents: GASDocument[];
  isAdmin?: boolean;
  onEdit?: (doc: GASDocument) => void;
  onDocumentDeleted?: () => void;
}

const PAGE_SIZE_OPTIONS = [10, 20, 50];

/**
 * Natural numeric sort on title string.
 * Example order: 1, 1.1, 1.2, 2, 2.1, 2.2, 3, 3.1, 4.1
 */
function naturalTitleSort(a: GASDocument, b: GASDocument): number {
  const toSegments = (str: string): (number | string)[] =>
    str
      .split(/(\d+(?:\.\d+)*)/)
      .filter(Boolean)
      .map((s) => (/^\d+(\.\d+)*$/.test(s) ? parseFloat(s) : s.toLowerCase()));

  const segsA = toSegments(String(a.title ?? ''));
  const segsB = toSegments(String(b.title ?? ''));
  const len = Math.min(segsA.length, segsB.length);

  for (let i = 0; i < len; i++) {
    const sa = segsA[i];
    const sb = segsB[i];
    if (typeof sa === 'number' && typeof sb === 'number') {
      if (sa !== sb) return sa - sb;
    } else {
      const cmp = String(sa).localeCompare(String(sb), 'th', { numeric: true });
      if (cmp !== 0) return cmp;
    }
  }
  return segsA.length - segsB.length;
}

/**
 * Get file type meta (icon, label, colors)
 */
function getFileTypeMeta(fileName?: string, url?: string) {
  const str = `${fileName || ''} ${url || ''}`.toLowerCase();
  if (str.includes('.pdf') || str.includes('/pdf')) {
    return {
      label: 'PDF',
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.08)',
      border: 'rgba(239, 68, 68, 0.25)',
      Icon: FileText,
    };
  }
  if (str.includes('.xls') || str.includes('.xlsx') || str.includes('spreadsheets') || str.includes('.csv')) {
    return {
      label: 'Excel',
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.08)',
      border: 'rgba(16, 185, 129, 0.25)',
      Icon: FileSpreadsheet,
    };
  }
  if (str.includes('.doc') || str.includes('.docx') || str.includes('document')) {
    return {
      label: 'Word',
      color: '#3b82f6',
      bg: 'rgba(59, 130, 246, 0.08)',
      border: 'rgba(59, 130, 246, 0.25)',
      Icon: FileText,
    };
  }
  return {
    label: 'File',
    color: 'var(--brand)',
    bg: 'var(--brand-light)',
    border: 'var(--brand-border)',
    Icon: ExternalLink,
  };
}

export default function DocumentList({
  documents,
  isAdmin = false,
  onEdit,
  onDocumentDeleted,
}: DocumentListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedQuarterFilter, setSelectedQuarterFilter] = useState<'All' | '6 เดือน' | '12 เดือน'>('All');
  const [viewMode, setViewMode] = useState<'table' | 'card'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ita_doc_view_mode');
      if (saved === 'table' || saved === 'card') return saved;
      return window.innerWidth < 768 ? 'card' : 'table';
    }
    return 'table';
  });

  const handleViewModeChange = (mode: 'table' | 'card') => {
    setViewMode(mode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ita_doc_view_mode', mode);
    }
  };

  // Filter & natural sort
  const filteredDocuments = useMemo(() => {
    let list = [...documents];

    if (selectedQuarterFilter !== 'All') {
      list = list.filter((d) => String(d.quarter || '').includes(selectedQuarterFilter));
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      list = list.filter(
        (d) =>
          String(d.title || '').toLowerCase().includes(q) ||
          String(d.description || '').toLowerCase().includes(q) ||
          String(d.fileName || '').toLowerCase().includes(q) ||
          String(d.uploader || '').toLowerCase().includes(q)
      );
    }

    return list.sort(naturalTitleSort);
  }, [documents, searchTerm, selectedQuarterFilter]);

  // Pagination state
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(filteredDocuments.length / pageSize));

  // Reset page when filter or page size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filteredDocuments.length, pageSize]);

  const startIdx = (currentPage - 1) * pageSize;
  const pageDocuments = filteredDocuments.slice(startIdx, startIdx + pageSize);

  const handleDelete = async (id: number) => {
    if (!confirm('ยืนยันการลบเอกสารนี้?')) return;
    try {
      const result = await deleteDocument(id);
      if (result.status === 'success') {
        alert('ลบเอกสารสำเร็จ');
        if (onDocumentDeleted) onDocumentDeleted();
      } else {
        alert('ไม่สามารถลบเอกสารได้: ' + result.message);
      }
    } catch (err: unknown) {
      alert('ไม่สามารถลบเอกสารได้: ' + String(err));
    }
  };

  // If initial documents list is empty
  if (documents.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 px-6 rounded-3xl text-center relative overflow-hidden transition-all"
        style={{
          background: 'var(--bg-surface)',
          border: '1.5px dashed var(--border-mid)',
        }}
      >
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5 shadow-sm"
          style={{ background: 'var(--brand-light)', color: 'var(--brand)', border: '1px solid var(--brand-border)' }}
        >
          <FolderOpen size={38} strokeWidth={1.75} />
        </div>
        <h3 className="text-xl font-bold font-prompt mb-1.5" style={{ color: 'var(--text)' }}>
          ยังไม่มีเอกสารในหมวดหมู่นี้
        </h3>
        <p className="text-sm font-prompt max-w-sm" style={{ color: 'var(--text-muted)' }}>
          ยังไม่มีการอัปโหลดเอกสารหลักฐานสำหรับรอบการประเมินนี้ หรือเอกสารอยู่ระหว่างการรวบรวม
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {/* ── Top Bar: Search & Quick Filters ── */}
      <div
        className="p-3 md:p-4 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-xs"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
        }}
      >
        {/* Search Input */}
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ค้นหาเอกสารในหัวข้อนี้..."
            className="w-full pl-10 pr-9 py-2 rounded-xl text-sm font-prompt transition-all outline-none"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              color: 'var(--text)',
            }}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-md hover:opacity-75 transition-opacity"
              style={{ color: 'var(--text-muted)' }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Round Filter Tabs & View Switcher */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto scrollbar-hide shrink-0">
          <div className="flex items-center gap-1.5">
            {(['All', '6 เดือน', '12 เดือน'] as const).map((tab) => {
              const isActive = selectedQuarterFilter === tab;
              const label = tab === 'All' ? 'ทั้งหมด' : `รอบ ${tab}`;
              return (
                <button
                  key={tab}
                  onClick={() => setSelectedQuarterFilter(tab)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold font-prompt transition-all whitespace-nowrap active:scale-95 cursor-pointer"
                  style={
                    isActive
                      ? {
                          background: 'var(--brand)',
                          color: '#fff',
                          boxShadow: '0 2px 8px rgba(5,150,105,0.25)',
                        }
                      : {
                          background: 'var(--bg-card)',
                          color: 'var(--text-secondary)',
                          border: '1px solid var(--border)',
                        }
                  }
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* View Mode Toggle: Table / Card */}
          <div
            className="flex items-center p-1 rounded-xl gap-1 shrink-0"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
          >
            <button
              type="button"
              onClick={() => handleViewModeChange('table')}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold font-prompt transition-all cursor-pointer"
              style={
                viewMode === 'table'
                  ? { background: 'var(--bg-surface)', color: 'var(--brand)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }
                  : { color: 'var(--text-muted)' }
              }
              title="มุมมองตาราง"
            >
              <Table2 size={14} />
              <span>ตาราง</span>
            </button>
            <button
              type="button"
              onClick={() => handleViewModeChange('card')}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold font-prompt transition-all cursor-pointer"
              style={
                viewMode === 'card'
                  ? { background: 'var(--bg-surface)', color: 'var(--brand)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }
                  : { color: 'var(--text-muted)' }
              }
              title="มุมมองการ์ด"
            >
              <LayoutGrid size={14} />
              <span>การ์ด</span>
            </button>
          </div>
        </div>
      </div>

      {/* When search returns 0 items */}
      {filteredDocuments.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-16 px-4 rounded-3xl text-center"
          style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
        >
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3"
            style={{ background: 'var(--bg-card)', color: 'var(--text-muted)' }}
          >
            <Search size={26} />
          </div>
          <p className="font-bold text-base font-prompt mb-1" style={{ color: 'var(--text)' }}>
            ไม่พบเอกสารที่ตรงกับคำค้นหา
          </p>
          <p className="text-xs font-prompt mb-4" style={{ color: 'var(--text-muted)' }}>
            ลองเปลี่ยนคำค้นหา หรือเลือกตัวกรองรอบเป็น &quot;ทั้งหมด&quot;
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedQuarterFilter('All');
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold font-prompt transition-all"
            style={{
              background: 'var(--brand-light)',
              color: 'var(--brand)',
              border: '1px solid var(--brand-border)',
            }}
          >
            ล้างตัวกรองทั้งหมด
          </button>
        </div>
      ) : (
        <>
          {/* ── Table View ── */}
          {viewMode === 'table' ? (
          <div
            className="rounded-3xl overflow-hidden shadow-xs transition-all"
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
            }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    style={{
                      background: 'var(--bg-card)',
                      borderBottom: '1px solid var(--border-mid)',
                    }}
                  >
                    <th
                      className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider font-prompt w-16"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      #
                    </th>
                    <th
                      className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider font-prompt"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      ชื่อเอกสาร / รายละเอียด
                    </th>
                    <th
                      className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider font-prompt w-32"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      รอบการประเมิน
                    </th>
                    <th
                      className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider font-prompt w-36"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      ลิงก์เอกสาร
                    </th>
                    {isAdmin && (
                      <th
                        className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider font-prompt w-32"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        ผู้อัปโหลด
                      </th>
                    )}
                    {isAdmin && (
                      <th
                        className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider font-prompt w-28"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        จัดการ
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {pageDocuments.map((doc, idx) => {
                    const fileMeta = getFileTypeMeta(doc.fileName, doc.url);
                    const FileIcon = fileMeta.Icon;
                    const isRound6 = doc.quarter?.includes('6');
                    const safeUrl = sanitizeExternalUrl(doc.url);

                    return (
                      <tr
                        key={doc.id}
                        className="group transition-all duration-150 relative"
                        style={{
                          borderBottom: idx === pageDocuments.length - 1 ? 'none' : '1px solid var(--border)',
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.background = 'var(--bg-card)';
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.background = 'transparent';
                        }}
                      >
                        {/* 1. ลำดับ */}
                        <td className="px-4 py-4 text-center align-middle">
                          <span
                            className="inline-flex items-center justify-center w-8 h-8 rounded-xl text-xs font-bold font-prompt transition-all group-hover:scale-105"
                            style={{
                              background: 'var(--bg-surface)',
                              color: 'var(--text-secondary)',
                              border: '1px solid var(--border)',
                            }}
                          >
                            {startIdx + idx + 1}
                          </span>
                        </td>

                        {/* 2. หัวข้อ & รายละเอียด */}
                        <td className="px-4 py-4 align-middle">
                          <div className="flex items-start gap-3.5">
                            {/* File Icon Badge */}
                            <div
                              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs mt-0.5 transition-transform group-hover:scale-105"
                              style={{
                                background: fileMeta.bg,
                                color: fileMeta.color,
                                border: `1px solid ${fileMeta.border}`,
                              }}
                              title={fileMeta.label}
                            >
                              <FileIcon size={18} strokeWidth={2} />
                            </div>

                            {/* Text content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4
                                  className="font-semibold text-sm font-prompt transition-colors group-hover:text-[var(--brand)] leading-snug"
                                  style={{ color: 'var(--text)' }}
                                  title={doc.title}
                                >
                                  {doc.title}
                                </h4>
                                {fileMeta.label !== 'File' && (
                                  <span
                                    className="text-[10px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider"
                                    style={{
                                      background: fileMeta.bg,
                                      color: fileMeta.color,
                                      border: `1px solid ${fileMeta.border}`,
                                    }}
                                  >
                                    {fileMeta.label}
                                  </span>
                                )}
                              </div>

                              {doc.description && (
                                <p
                                  className="text-xs font-prompt mt-1 line-clamp-1"
                                  style={{ color: 'var(--text-muted)' }}
                                  title={doc.description}
                                >
                                  {doc.description}
                                </p>
                              )}

                              {doc.fileName && doc.fileName !== doc.title && (
                                <p
                                  className="text-[11px] font-prompt mt-0.5 truncate opacity-70"
                                  style={{ color: 'var(--text-muted)' }}
                                >
                                  📎 {doc.fileName}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* 3. รอบการประเมิน */}
                        <td className="px-4 py-4 text-center align-middle">
                          <span
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-prompt"
                            style={
                              isRound6
                                ? {
                                    background: 'rgba(5, 150, 105, 0.1)',
                                    color: 'var(--brand)',
                                    border: '1px solid var(--brand-border)',
                                  }
                                : {
                                    background: 'rgba(59, 130, 246, 0.1)',
                                    color: '#2563eb',
                                    border: '1px solid rgba(59, 130, 246, 0.25)',
                                  }
                            }
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ background: isRound6 ? 'var(--brand)' : '#2563eb' }}
                            />
                            {doc.quarter || 'ทั่วไป'}
                          </span>
                        </td>

                        {/* 4. ลิงก์เอกสาร */}
                        <td className="px-4 py-4 text-center align-middle">
                          {safeUrl ? (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold font-prompt transition-all duration-200 active:scale-95 shadow-2xs group/btn"
                              style={{
                                background: 'var(--brand-light)',
                                color: 'var(--brand)',
                                border: '1px solid var(--brand-border)',
                              }}
                              onMouseEnter={(e) => {
                                const el = e.currentTarget as HTMLElement;
                                el.style.background = 'var(--brand)';
                                el.style.color = '#ffffff';
                              }}
                              onMouseLeave={(e) => {
                                const el = e.currentTarget as HTMLElement;
                                el.style.background = 'var(--brand-light)';
                                el.style.color = 'var(--brand)';
                              }}
                            >
                              <span>เปิดอ่าน</span>
                              <ArrowUpRight
                                size={13}
                                className="transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                              />
                            </a>
                          ) : (
                            <span className="text-xs font-prompt opacity-60" style={{ color: 'var(--text-muted)' }}>
                              ลิงก์ไม่ถูกต้อง
                            </span>
                          )}
                        </td>

                        {/* 5. ผู้อัปโหลด (Admin) */}
                        {isAdmin && (
                          <td className="px-4 py-4 text-center align-middle">
                            <span
                              className="inline-flex items-center gap-1.5 text-xs font-prompt text-center px-2 py-1 rounded-lg"
                              style={{ color: 'var(--text-secondary)', background: 'var(--bg-surface)' }}
                            >
                              <UserIcon size={12} className="opacity-60" />
                              <span className="truncate max-w-[100px]">{doc.uploader || '-'}</span>
                            </span>
                          </td>
                        )}

                        {/* 6. การจัดการ (Admin) */}
                        {isAdmin && (
                          <td className="px-4 py-4 text-center align-middle">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => onEdit?.(doc)}
                                className="p-2 rounded-xl transition-all duration-200 active:scale-95 hover:shadow-xs"
                                style={{
                                  background: 'rgba(59, 130, 246, 0.1)',
                                  color: '#2563eb',
                                  border: '1px solid rgba(59, 130, 246, 0.25)',
                                }}
                                title="แก้ไขเอกสาร"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                onClick={() => handleDelete(doc.id)}
                                className="p-2 rounded-xl transition-all duration-200 active:scale-95 hover:shadow-xs"
                                style={{
                                  background: 'rgba(239, 68, 68, 0.1)',
                                  color: '#ef4444',
                                  border: '1px solid rgba(239, 68, 68, 0.25)',
                                }}
                                title="ลบเอกสาร"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          ) : (
          /* ── Card View (All Screens) ── */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {pageDocuments.map((doc, idx) => {
              const fileMeta = getFileTypeMeta(doc.fileName, doc.url);
              const FileIcon = fileMeta.Icon;
              const isRound6 = doc.quarter?.includes('6');
              const safeUrl = sanitizeExternalUrl(doc.url);

              return (
                <div
                  key={doc.id}
                  className="p-4 rounded-2xl shadow-xs transition-all relative overflow-hidden flex flex-col gap-3"
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {/* Card Header: Number & Quarter Badge */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-flex items-center justify-center w-6 h-6 rounded-lg text-xs font-bold font-prompt"
                        style={{
                          background: 'var(--bg-card)',
                          color: 'var(--text-secondary)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        {startIdx + idx + 1}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold font-prompt"
                        style={
                          isRound6
                            ? {
                                background: 'rgba(5, 150, 105, 0.1)',
                                color: 'var(--brand)',
                                border: '1px solid var(--brand-border)',
                              }
                            : {
                                background: 'rgba(59, 130, 246, 0.1)',
                                color: '#2563eb',
                                border: '1px solid rgba(59, 130, 246, 0.25)',
                              }
                        }
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: isRound6 ? 'var(--brand)' : '#2563eb' }}
                        />
                        {doc.quarter || 'ทั่วไป'}
                      </span>
                    </div>

                    {fileMeta.label !== 'File' && (
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider"
                        style={{
                          background: fileMeta.bg,
                          color: fileMeta.color,
                          border: `1px solid ${fileMeta.border}`,
                        }}
                      >
                        {fileMeta.label}
                      </span>
                    )}
                  </div>

                  {/* Card Title & Desc */}
                  <div>
                    <h4 className="font-semibold text-sm font-prompt leading-snug" style={{ color: 'var(--text)' }}>
                      {doc.title}
                    </h4>
                    {doc.description && (
                      <p className="text-xs font-prompt mt-1" style={{ color: 'var(--text-muted)' }}>
                        {doc.description}
                      </p>
                    )}
                  </div>

                  {/* Card Footer: Action button & Admin controls */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                    {safeUrl ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold font-prompt shadow-xs transition-all active:scale-95"
                        style={{
                          background: 'var(--brand-light)',
                          color: 'var(--brand)',
                          border: '1px solid var(--brand-border)',
                        }}
                      >
                        <FileIcon size={14} />
                        <span>เปิดอ่านเอกสาร</span>
                        <ArrowUpRight size={13} />
                      </a>
                    ) : (
                      <span
                        className="flex-1 inline-flex items-center justify-center py-2 rounded-xl text-xs font-prompt opacity-60"
                        style={{ background: 'var(--bg-card)', color: 'var(--text-muted)' }}
                      >
                        ลิงก์ไม่ถูกต้อง
                      </span>
                    )}

                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => onEdit?.(doc)}
                          className="p-2 rounded-xl transition-all"
                          style={{
                            background: 'rgba(59, 130, 246, 0.1)',
                            color: '#2563eb',
                            border: '1px solid rgba(59, 130, 246, 0.25)',
                          }}
                          title="แก้ไข"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="p-2 rounded-xl transition-all"
                          style={{
                            background: 'rgba(239, 68, 68, 0.1)',
                            color: '#ef4444',
                            border: '1px solid rgba(239, 68, 68, 0.25)',
                          }}
                          title="ลบ"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          )}

          {/* ── Sleek Pagination Bar ── */}
          <div
            className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-2xl shadow-2xs"
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
            }}
          >
            {/* Info */}
            <p className="text-xs md:text-sm font-prompt" style={{ color: 'var(--text-muted)' }}>
              แสดง{' '}
              <span className="font-bold" style={{ color: 'var(--text)' }}>
                {startIdx + 1}
              </span>{' '}
              –{' '}
              <span className="font-bold" style={{ color: 'var(--text)' }}>
                {Math.min(startIdx + pageSize, filteredDocuments.length)}
              </span>{' '}
              จากทั้งหมด{' '}
              <span className="font-bold" style={{ color: 'var(--text)' }}>
                {filteredDocuments.length}
              </span>{' '}
              รายการ
            </p>

            {/* Controls */}
            <div className="flex items-center gap-3 flex-wrap justify-center">
              {/* Page Size Select */}
              <div className="flex items-center gap-1.5 text-xs font-prompt" style={{ color: 'var(--text-muted)' }}>
                <span>แสดง:</span>
                <div className="flex gap-1">
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <button
                      key={size}
                      onClick={() => setPageSize(size)}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold transition-all font-prompt"
                      style={
                        pageSize === size
                          ? {
                              background: 'var(--brand)',
                              color: '#fff',
                            }
                          : {
                              background: 'var(--bg-card)',
                              color: 'var(--text-secondary)',
                              border: '1px solid var(--border)',
                            }
                      }
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Prev / Page / Next */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-lg text-xs font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    color: 'var(--text)',
                  }}
                  title="หน้าก่อนหน้า"
                >
                  <ChevronLeft size={16} />
                </button>

                <div className="flex gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                    .reduce<(number | '...')[]>((acc, p, i, arr) => {
                      if (i > 0 && typeof arr[i - 1] === 'number' && (p as number) - (arr[i - 1] as number) > 1) {
                        acc.push('...');
                      }
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((p, i) =>
                      p === '...' ? (
                        <span
                          key={`ellipsis-${i}`}
                          className="px-2 py-1 text-xs"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          …
                        </span>
                      ) : (
                        <button
                          key={p}
                          onClick={() => setCurrentPage(p as number)}
                          className="w-7 h-7 rounded-lg text-xs font-bold transition-all font-prompt"
                          style={
                            currentPage === p
                              ? {
                                  background: 'var(--brand)',
                                  color: '#fff',
                                }
                              : {
                                  background: 'var(--bg-card)',
                                  color: 'var(--text)',
                                  border: '1px solid var(--border)',
                                }
                          }
                        >
                          {p}
                        </button>
                      )
                    )}
                </div>

                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-lg text-xs font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    color: 'var(--text)',
                  }}
                  title="หน้าถัดไป"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
