'use client';

import React from 'react';
import { Files, Layers, CheckCircle2, Calendar, ShieldCheck, Sparkles } from 'lucide-react';

interface HeroBannerProps {
  totalDocs: number;
  activeMoits: number;
  totalMoits: number;
  selectedYear: string;
  selectedRoundTab: string;
}

export default function HeroBanner({
  totalDocs = 0,
  activeMoits = 0,
  totalMoits = 22,
  selectedYear,
  selectedRoundTab,
}: HeroBannerProps) {
  const percentage = totalMoits > 0 ? Math.min(100, Math.round((activeMoits / totalMoits) * 100)) : 0;

  return (
    <section
      className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-5 sm:p-7 lg:p-8 text-white shadow-xl transition-all duration-300 border border-emerald-400/20"
      style={{
        background: 'linear-gradient(135deg, #064e3b 0%, #065f46 48%, #047857 100%)',
      }}
    >
      {/* Subtle geometric dot pattern */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Ambient glows */}
      <div className="absolute -right-16 -top-16 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-emerald-400/15 blur-3xl pointer-events-none" />
      <div className="absolute left-1/4 -bottom-24 w-64 h-64 rounded-full bg-teal-300/15 blur-3xl pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
        {/* Left: Title & Info */}
        <div className="lg:col-span-7 space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs font-medium text-emerald-100">
            <Sparkles size={12} className="text-emerald-300 shrink-0" />
            <span>ระบบประเมินคุณธรรมและความโปร่งใส (MOPH ITA)</span>
          </div>

          <h2 className="text-xl sm:text-3xl lg:text-[2.25rem] font-extrabold tracking-tight text-white leading-snug sm:leading-tight font-prompt">
            ศูนย์รวมข้อมูลและเอกสารหลักฐาน{' '}
            <span className="text-emerald-300 block sm:inline">ITA โรงพยาบาลหนองหาน</span>
          </h2>

          <p className="text-emerald-100/85 text-xs sm:text-sm font-light max-w-xl leading-relaxed font-prompt">
            เปิดเผยข้อมูลสาธารณะตามเกณฑ์การประเมิน MOIT 1–{totalMoits} ประจำปีงบประมาณ {selectedYear} โปร่งใส ตรวจสอบได้ ยึดมั่นหลักธรรมาภิบาล
          </p>

          <div className="pt-0.5 flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 text-white text-[11px] sm:text-xs border border-white/15 backdrop-blur-xs font-prompt">
              <Calendar size={13} className="text-emerald-300 shrink-0" />
              <span>ปีงบประมาณ {selectedYear}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 text-white text-[11px] sm:text-xs border border-white/15 backdrop-blur-xs font-prompt">
              <ShieldCheck size={13} className="text-emerald-300 shrink-0" />
              <span>{selectedRoundTab === 'All' ? 'ทุกรอบการประเมิน' : `รอบ ${selectedRoundTab}`}</span>
            </span>
          </div>
        </div>

        {/* Right: KPI Stat Cards */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 sm:gap-3.5">
          {/* Card 1: Total Docs */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-sm transition-transform hover:-translate-y-0.5">
            <div className="flex items-center justify-between text-emerald-100 text-[11px] sm:text-xs font-medium font-prompt">
              <span>เอกสารเผยแพร่</span>
              <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                <Files size={14} className="text-emerald-300" />
              </div>
            </div>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-prompt">
                {totalDocs}
              </span>
              <span className="text-[11px] sm:text-xs text-emerald-200 font-medium font-prompt">ฉบับ</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-1.5 mt-2.5 overflow-hidden">
              <div
                className="bg-emerald-300 h-full rounded-full transition-all duration-700"
                style={{ width: `${totalDocs > 0 ? Math.min(100, Math.max(12, totalDocs * 2)) : 0}%` }}
              />
            </div>
          </div>

          {/* Card 2: Active MOITs */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-sm transition-transform hover:-translate-y-0.5">
            <div className="flex items-center justify-between text-emerald-100 text-[11px] sm:text-xs font-medium font-prompt">
              <span>MOIT ที่มีข้อมูล</span>
              <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                <Layers size={14} className="text-emerald-300" />
              </div>
            </div>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-prompt">
                {activeMoits}
              </span>
              <span className="text-[11px] sm:text-xs text-emerald-200 font-medium font-prompt">
                / {totalMoits} หมวด
              </span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-1.5 mt-2.5 overflow-hidden">
              <div
                className="bg-amber-300 h-full rounded-full transition-all duration-700"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>

          {/* Card 3: Completion Progress */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-sm col-span-2 flex items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-300 shrink-0" />
                <span className="text-xs font-semibold text-white font-prompt">ความครอบคลุมตัวชี้วัด</span>
              </div>
              <p className="text-[11px] text-emerald-100/80 font-prompt truncate">
                {activeMoits >= totalMoits
                  ? 'ข้อมูลครบถ้วนทุกหมวดหมู่แล้ว'
                  : `พร้อมเผยแพร่แล้ว ${percentage}% ของตัวชี้วัดทั้งหมด`}
              </p>
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-emerald-400/20 border border-emerald-300/30 shrink-0">
              <span className="text-lg sm:text-2xl font-black text-emerald-200 font-prompt">{percentage}%</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
