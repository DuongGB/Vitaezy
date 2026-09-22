import React from 'react';
import { Template } from '@/types';
import { Code2, Sparkles, Briefcase, GraduationCap } from 'lucide-react';

interface TemplateThumbnailProps {
  template: Template;
  className?: string;
}

export const TemplateThumbnail: React.FC<TemplateThumbnailProps> = ({ template, className = '' }) => {
  if (template.thumbnailUrl) {
    return (
      <img
        src={template.thumbnailUrl}
        alt={template.name}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const isDark = Boolean(template.layoutConfig?.darkMode) || template.name.toLowerCase().includes('dark');
  const isMasonry = template.layoutConfig?.layout === 'masonry';

  // Distinct stylized archetype previews
  if (isDark) {
    return (
      <div className={`w-full h-full bg-[#0F172A] p-4 flex flex-col justify-between select-none relative overflow-hidden ${className}`}>
        {/* Terminal Header */}
        <div className="flex items-center justify-between border-b border-[#1E293B] pb-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
            <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
          </div>
          <div className="flex items-center gap-1 text-[9px] font-mono text-[#38BDF8]">
            <Code2 size={10} />
            <span>dev.vitaezy.io</span>
          </div>
        </div>

        {/* Mockup content */}
        <div className="space-y-2 py-2 font-mono">
          <div className="w-24 h-3 rounded bg-[#38BDF8]/20 border border-[#38BDF8]/40" />
          <div className="w-36 h-2 rounded bg-slate-700" />
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            <div className="h-6 rounded bg-[#1E293B] border border-slate-700/60 p-1">
              <div className="w-8 h-1.5 rounded bg-[#38BDF8]/60 mb-1" />
              <div className="w-full h-1 rounded bg-slate-700" />
            </div>
            <div className="h-6 rounded bg-[#1E293B] border border-slate-700/60 p-1">
              <div className="w-10 h-1.5 rounded bg-[#818CF8]/60 mb-1" />
              <div className="w-full h-1 rounded bg-slate-700" />
            </div>
            <div className="h-6 rounded bg-[#1E293B] border border-slate-700/60 p-1">
              <div className="w-6 h-1.5 rounded bg-[#34D399]/60 mb-1" />
              <div className="w-full h-1 rounded bg-slate-700" />
            </div>
          </div>
        </div>

        {/* Bottom indicator */}
        <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 pt-1 border-t border-[#1E293B]">
          <span className="text-cyan-400 font-semibold">[ TECH / DARK ]</span>
          <span>100% ATS Ready</span>
        </div>
      </div>
    );
  }

  if (template.category === 'CREATIVE' || isMasonry) {
    return (
      <div className={`w-full h-full bg-gradient-to-br from-[#FFF5F7] via-[#FAF5FF] to-[#F3E8FF] p-4 flex flex-col justify-between select-none relative overflow-hidden ${className}`}>
        {/* Creative Floating Pill */}
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-serif uppercase tracking-wider bg-white/80 border border-pink-200 text-pink-700 shadow-2xs">
            <Sparkles size={9} /> Visual Canvas
          </span>
          <span className="text-[10px] font-mono text-purple-600">2026 Edition</span>
        </div>

        {/* Bento grid representation */}
        <div className="grid grid-cols-12 gap-2 my-1">
          <div className="col-span-5 rounded-xl bg-white/90 border border-pink-100 p-2 shadow-2xs space-y-1.5">
            <div className="w-7 h-7 rounded-full bg-pink-100 border border-pink-300 flex items-center justify-center text-pink-600 text-[9px] font-bold">
              TL
            </div>
            <div className="w-12 h-2 rounded bg-pink-400" />
            <div className="w-16 h-1.5 rounded bg-gray-300" />
          </div>

          <div className="col-span-7 space-y-1.5">
            <div className="h-10 rounded-xl bg-gradient-to-r from-pink-500/15 to-purple-500/15 border border-purple-200/50 p-2 flex flex-col justify-between">
              <div className="w-14 h-2 rounded bg-purple-600/80" />
              <div className="w-full h-1.5 rounded bg-purple-300/60" />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div className="h-6 rounded-lg bg-white/80 border border-pink-100" />
              <div className="h-6 rounded-lg bg-white/80 border border-purple-100" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[9px] font-mono text-pink-600/80 pt-1 border-t border-pink-100/60">
          <span className="font-semibold">[ CREATIVE & BENTO ]</span>
          <span>Gallery Style</span>
        </div>
      </div>
    );
  }

  if (template.category === 'BUSINESS') {
    return (
      <div className={`w-full h-full bg-[#FBFBFA] p-4 flex flex-col justify-between select-none relative overflow-hidden ${className}`}>
        {/* Top bar corporate accent */}
        <div className="h-1 w-full bg-teal-600 rounded-full mb-2" />

        <div className="flex items-center justify-between pb-1.5 border-b border-gray-200">
          <div>
            <div className="w-20 h-2.5 rounded bg-teal-800" />
            <div className="w-28 h-1.5 rounded bg-gray-400 mt-1" />
          </div>
          <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-teal-50 border border-teal-200 text-teal-800">
            <Briefcase size={9} className="inline mr-0.5" /> Executive
          </span>
        </div>

        {/* Columns */}
        <div className="flex gap-3 my-1">
          <div className="w-1/3 space-y-1.5 border-r border-gray-200 pr-2">
            <div className="w-8 h-1.5 rounded bg-teal-700 font-semibold" />
            <div className="w-full h-1 rounded bg-gray-300" />
            <div className="w-full h-1 rounded bg-gray-300" />
            <div className="w-3/4 h-1 rounded bg-gray-300" />
          </div>
          <div className="w-2/3 space-y-1.5">
            <div className="w-16 h-1.5 rounded bg-teal-800" />
            <div className="w-full h-1 rounded bg-gray-400" />
            <div className="w-5/6 h-1 rounded bg-gray-300" />
            <div className="w-4/5 h-1 rounded bg-gray-300" />
          </div>
        </div>

        <div className="flex items-center justify-between text-[9px] font-mono text-teal-700 pt-1 border-t border-gray-200">
          <span className="font-semibold">[ CORPORATE ATS ]</span>
          <span>Metrics Driven</span>
        </div>
      </div>
    );
  }

  if (template.category === 'ACADEMIC') {
    return (
      <div className={`w-full h-full bg-[#FCFBF7] p-4 flex flex-col justify-between select-none relative overflow-hidden border border-amber-900/10 ${className}`}>
        {/* Academic crest line */}
        <div className="flex items-center justify-between pb-1.5 border-b-2 border-indigo-900/20">
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full bg-indigo-950 flex items-center justify-center text-amber-200 text-[10px]">
              <GraduationCap size={11} />
            </div>
            <div>
              <div className="w-20 h-2 rounded bg-indigo-950" />
              <div className="w-16 h-1 rounded bg-amber-800/60 mt-0.5" />
            </div>
          </div>
          <span className="text-[9px] font-serif text-indigo-900 italic">Curriculum Vitae</span>
        </div>

        {/* Academic section items */}
        <div className="space-y-1.5 my-1 font-serif">
          <div className="flex items-center justify-between">
            <div className="w-24 h-1.5 rounded bg-indigo-900 font-bold" />
            <div className="w-10 h-1 rounded bg-gray-400" />
          </div>
          <div className="w-full h-1 rounded bg-gray-300" />
          <div className="w-11/12 h-1 rounded bg-gray-300" />
          <div className="w-20 h-1.5 rounded bg-indigo-900 font-bold mt-1" />
          <div className="w-4/5 h-1 rounded bg-gray-300" />
        </div>

        <div className="flex items-center justify-between text-[9px] font-mono text-indigo-900 pt-1 border-t border-indigo-900/10">
          <span className="font-semibold">[ ACADEMIC & RESEARCH ]</span>
          <span>Formal Citations</span>
        </div>
      </div>
    );
  }

  // Default: Minimalist Pro / Clean Modern Single or Two Column
  return (
    <div className={`w-full h-full bg-white p-4 flex flex-col justify-between select-none relative overflow-hidden ${className}`}>
      {/* Minimalist Left-Border Header */}
      <div className="flex items-start justify-between border-b border-gray-100 pb-2">
        <div className="border-l-2 border-blue-600 pl-2 space-y-1">
          <div className="w-24 h-2.5 rounded bg-gray-900" />
          <div className="w-32 h-1.5 rounded bg-blue-600" />
        </div>
        <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-gray-50 text-gray-500 border border-gray-200">
          Minimalist
        </span>
      </div>

      {/* Body content */}
      <div className="space-y-2 my-1">
        <div className="w-full h-1.5 rounded bg-gray-200" />
        <div className="w-5/6 h-1.5 rounded bg-gray-200" />
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="h-7 rounded bg-gray-50 border border-gray-100 p-1">
            <div className="w-8 h-1 rounded bg-blue-600 mb-1" />
            <div className="w-full h-1 rounded bg-gray-200" />
          </div>
          <div className="h-7 rounded bg-gray-50 border border-gray-100 p-1">
            <div className="w-10 h-1 rounded bg-blue-600 mb-1" />
            <div className="w-full h-1 rounded bg-gray-200" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[9px] font-mono text-gray-500 pt-1 border-t border-gray-100">
        <span className="text-blue-600 font-semibold">[ TECH & MINIMAL ]</span>
        <span>Clean Grid</span>
      </div>
    </div>
  );
};
