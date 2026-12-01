'use client';

import React from 'react';
import { Files, Layers, CheckCircle2, Calendar, ShieldCheck, Sparkles } from 'lucide-react';

interface HeroBannerProps {
  totalDocs: number;
  activeMoits: number;
  totalMoits: number;
  selectedYear: string;
  selectedRoundTab: string;
  onExploreClick?: () => void;
}

export default function HeroBanner({
  totalDocs = 0,
  activeMoits = 0,
  totalMoits = 22,
  selectedYear,
  selectedRoundTab,
  onExploreClick
}: HeroBannerProps) {
  const percentage = totalMoits > 0 ? Math.min(100, Math.round((activeMoits / totalMoits) * 100)) : 0;

  return (
    <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 text-white shadow-xl transition-all duration-300 border border-emerald-500/20"
      style={{
        background: 'linear-gradient(135deg, #064e3b 0%, #065f46 45%, #047857 100%)',
      }}
    >
      {/* Decorative ambient blurred circles */}
      <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />
      <div className="absolute right-1/4 -bottom-20 w-72 h-72 rounded-full bg-teal-300/15 blur-2xl pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* Left: Title & Subtitle */}
        <div className="lg:col-span-7 space-y-3.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-medium text-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
            <span>ระบบประเมินคุณธรรมและความโปร่งใส (MOPH ITA)</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight font-prompt">
            ศูนย์รวมข้อมูลและเอกสารหลักฐาน <br />
            <span className="text-emerald-300">ITA โรงพยาบาลหนองหาน</span>
          </h1>

          <p className="text-emerald-100/85 text-xs sm:text-sm font-light max-w-xl leading-relaxed">
            เปิดเผยข้อมูลสาธารณะและการดำเนินงานตามเกณฑ์การประเมิน MOIT 1–22 ประจำปีงบประมาณ {selectedYear} เพื่อความโปร่งใสและตรวจสอบได้ตามหลักธรรมาภิบาล
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 text-white text-xs border border-white/15">
              <Calendar size={13} className="text-emerald-300" />
              <span>ปีงบประมาณ {selectedYear}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 text-white text-xs border border-white/15">
              <ShieldCheck size={13} className="text-emerald-300" />
              <span>รอบการประเมิน: {selectedRoundTab === 'All' ? 'ทุกรอบการประเมิน' : selectedRoundTab}</span>
            </span>
          </div>
        </div>

        {/* Right: Quick KPI Stat Cards */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
          
          {/* Card 1: Total Docs */}
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-sm transition-transform hover:-translate-y-0.5">
            <div className="flex items-center justify-between text-emerald-200 text-xs font-medium">
              <span>เอกสารเผยแพร่แล้ว</span>
              <Files size={15} className="text-emerald-300" />
            </div>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{totalDocs}</span>
              <span className="text-xs text-emerald-200 font-medium">ฉบับ</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-1.5 mt-2.5 overflow-hidden">
              <div
                className="bg-emerald-300 h-full rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, Math.max(10, totalDocs * 2))}%` }}
              />
            </div>
          </div>

          {/* Card 2: Active MOITs */}
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-sm transition-transform hover:-translate-y-0.5">
            <div className="flex items-center justify-between text-emerald-200 text-xs font-medium">
              <span>MOIT ที่มีข้อมูล</span>
              <Layers size={15} className="text-emerald-300" />
            </div>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{activeMoits}</span>
              <span className="text-xs text-emerald-200 font-medium">/ {totalMoits} หมวด</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-1.5 mt-2.5 overflow-hidden">
              <div
                className="bg-amber-300 h-full rounded-full transition-all duration-700"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>

          {/* Card 3: Completion Status Progress */}
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-sm col-span-2 flex items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-300" />
                <span className="text-xs font-semibold text-white">ความครอบคลุมตัวชี้วัด</span>
              </div>
              <p className="text-[11px] text-emerald-100/80">
                {activeMoits >= totalMoits ? 'ข้อมูลครบถ้วนทุกหมวดหมู่' : `พร้อมเผยแพร่แล้ว ${percentage}% ของตัวชี้วัดทั้งหมด`}
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="text-xl sm:text-2xl font-black text-emerald-300">{percentage}%</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}