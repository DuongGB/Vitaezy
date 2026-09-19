import React, { useState } from 'react';
import { useGuestCvStore, WordFont, WordFontSize, WordMargins } from '../hooks/useGuestCvStore';
import { ProfessionType, PROFESSIONS } from '../utils/industryPresets';
import { printCvDocument } from '../utils/printCv';
import { SectionType } from '../../../types';
import { 
  Printer, 
  FileJson, 
  Sparkles, 
  UploadCloud, 
  Plus, 
  RotateCcw, 
  Columns, 
  AlignLeft, 
  AlignCenter, 
  AlignJustify, 
  ZoomIn, 
  ZoomOut, 
  Save, 
  ChevronDown
} from 'lucide-react';

interface WordToolbarProps {
  onOpenImport: () => void;
  onOpenAi: () => void;
  onSaveCv: () => void;
  isSaving: boolean;
}

export const WordToolbar: React.FC<WordToolbarProps> = ({
  onOpenImport,
  onOpenAi,
  onSaveCv,
  isSaving,
}) => {
  const {
    profession,
    docFont,
    docFontSize,
    docMargins,
    docLayout,
    docAlign,
    zoomLevel,
    showRuler,
    setProfession,
    setDocFont,
    setDocFontSize,
    setDocMargins,
    setDocLayout,
    setDocAlign,
    setZoomLevel,
    setShowRuler,
    addSection,
    resetToPreset,
  } = useGuestCvStore();

  const [isComponentMenuOpen, setIsComponentMenuOpen] = useState(false);
  const [isProfessionMenuOpen, setIsProfessionMenuOpen] = useState(false);

  const handleInsertComponent = (type: SectionType, title: string) => {
    let initialContent: Record<string, any> = { items: [] };

    if (type === 'EXPERIENCE') {
      initialContent = {
        items: [
          {
            id: `exp-${Date.now()}`,
            role: 'Chức danh mới',
            company: 'Tên công ty / Doanh nghiệp',
            duration: '2023 - Hiện tại',
            description: '• Đảm nhận và hoàn thành xuất sắc các mục tiêu chiến lược được giao.\n• Áp dụng quy trình chuẩn giúp tối ưu hóa hiệu suất làm việc 25%.',
          },
        ],
      };
    } else if (type === 'EDUCATION') {
      initialContent = {
        items: [
          {
            id: `edu-${Date.now()}`,
            degree: 'Tên bằng cấp / Chuyên ngành',
            institution: 'Trường Đại học / Học viện',
            year: '2019 - 2023',
            score: 'Tốt nghiệp loại Giỏi',
          },
        ],
      };
    } else if (type === 'SKILL') {
      initialContent = {
        items: [
          { id: `sk-${Date.now()}-1`, name: 'Kỹ năng chuyên môn 1', level: 'Advanced' },
          { id: `sk-${Date.now()}-2`, name: 'Kỹ năng chuyên môn 2', level: 'Intermediate' },
          { id: `sk-${Date.now()}-3`, name: 'Kỹ năng quản lý', level: 'Advanced' },
        ],
      };
    } else if (type === 'PROJECT') {
      initialContent = {
        items: [
          {
            id: `proj-${Date.now()}`,
            title: 'Tên dự án tiêu biểu',
            role: 'Vai trò đảm nhận chính',
            link: 'https://example.com',
            description: 'Mô tả ngắn về bài toán, giải pháp và công nghệ được ứng dụng trong dự án.',
          },
        ],
      };
    } else {
      initialContent = {
        items: [
          { id: `custom-${Date.now()}`, name: 'Nội dung chứng chỉ hoặc giải thưởng đạt được', year: '2023' },
        ],
      };
    }

    addSection(type, title, initialContent);
    setIsComponentMenuOpen(false);
  };

  const handleExportJsonResume = () => {
    const { personalInfo, targetPosition, sections } = useGuestCvStore.getState();
    const jsonResume = {
      $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
      basics: {
        name: personalInfo.fullName,
        label: targetPosition,
        email: personalInfo.email,
        phone: personalInfo.phone,
        summary: personalInfo.summary,
        location: { address: personalInfo.location },
      },
      work: sections
        .filter((s) => s.type === 'EXPERIENCE')
        .flatMap((s) => (s.content as any).items || []),
      skills: sections
        .filter((s) => s.type === 'SKILL')
        .flatMap((s) => (s.content as any).items || []),
    };

    const blob = new Blob([JSON.stringify(jsonResume, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CV_${personalInfo.fullName.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="word-toolbar bg-white border border-[#EAEAEA] rounded-xl shadow-soft-ambient sticky top-20 z-30 mb-4 select-none">
      {/* Top Menu Ribbon Bar */}
      <div className="flex flex-wrap items-center justify-between px-3 py-2 border-b border-[#EAEAEA] gap-2 text-xs">
        {/* Left section: Document style & presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Preset Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsProfessionMenuOpen(!isProfessionMenuOpen)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] hover:bg-[#EAEAEA] transition-colors font-medium text-[#111111]"
            >
              <span>Ngành: <strong>{PROFESSIONS[profession].title}</strong></span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>

            {isProfessionMenuOpen && (
              <div className="absolute left-0 mt-1.5 w-64 bg-white border border-[#EAEAEA] rounded-xl shadow-lg p-1.5 z-50">
                {(Object.keys(PROFESSIONS) as ProfessionType[]).map((pKey) => (
                  <button
                    key={pKey}
                    onClick={() => {
                      setProfession(pKey);
                      setIsProfessionMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex flex-col ${
                      profession === pKey ? 'bg-[#F7F6F3] font-semibold text-[#111111]' : 'hover:bg-[#FBFBFA] text-[#787774]'
                    }`}
                  >
                    <span className="font-medium text-[#111111]">{PROFESSIONS[pKey].title}</span>
                    <span className="text-[10px] text-[#787774] mt-0.5">{PROFESSIONS[pKey].badge}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="h-4 w-px bg-[#EAEAEA] mx-1" />

          {/* Add Component Menu */}
          <div className="relative">
            <button
              onClick={() => setIsComponentMenuOpen(!isComponentMenuOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111111] text-white hover:bg-[#2A2A2A] transition-colors font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Chèn Khối Nội Dung</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            {isComponentMenuOpen && (
              <div className="absolute left-0 mt-1.5 w-56 bg-white border border-[#EAEAEA] rounded-xl shadow-lg p-1.5 z-50 space-y-0.5 text-xs">
                <div className="px-2.5 py-1 text-[10px] uppercase font-bold text-[#787774] tracking-wider">
                  Chọn thành phần CV:
                </div>
                <button
                  onClick={() => handleInsertComponent('EXPERIENCE', 'Kinh nghiệm làm việc')}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F7F6F3] transition-colors text-[#111111]"
                >
                  + Khối Kinh nghiệm (Experience)
                </button>
                <button
                  onClick={() => handleInsertComponent('SKILL', 'Kỹ năng chuyên môn')}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F7F6F3] transition-colors text-[#111111]"
                >
                  + Khối Kỹ năng (Skills)
                </button>
                <button
                  onClick={() => handleInsertComponent('PROJECT', 'Dự án thực tế')}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F7F6F3] transition-colors text-[#111111]"
                >
                  + Khối Dự án (Projects)
                </button>
                <button
                  onClick={() => handleInsertComponent('EDUCATION', 'Học vấn & Bằng cấp')}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F7F6F3] transition-colors text-[#111111]"
                >
                  + Khối Học vấn (Education)
                </button>
                <button
                  onClick={() => handleInsertComponent('CERTIFICATION', 'Chứng chỉ chuyên môn')}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F7F6F3] transition-colors text-[#111111]"
                >
                  + Khối Chứng chỉ (Certifications)
                </button>
                <button
                  onClick={() => handleInsertComponent('CUSTOM', 'Công trình & Giải thưởng')}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F7F6F3] transition-colors text-[#111111]"
                >
                  + Khối Tùy chỉnh (Custom Block)
                </button>
              </div>
            )}
          </div>

          <button
            onClick={onOpenImport}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] hover:bg-[#F7F6F3] transition-colors text-[#111111]"
            title="Import từ GitHub, File CV cũ hoặc LinkedIn"
          >
            <UploadCloud className="w-3.5 h-3.5 text-[#111111]" />
            <span>Import</span>
          </button>

          <button
            onClick={onOpenAi}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] hover:bg-[#F7F6F3] transition-colors text-[#111111]"
            title="Trợ lý AI viết lại & so khớp JD"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#111111]" />
            <span>Trợ lý AI</span>
          </button>
        </div>

        {/* Right Section: Save & Export Actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={printCvDocument}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] hover:bg-[#F7F6F3] transition-colors text-[#111111]"
            title="In hoặc Lưu PDF (Ctrl+P)"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>In / PDF</span>
          </button>

          <button
            onClick={handleExportJsonResume}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] hover:bg-[#F7F6F3] transition-colors text-[#111111]"
            title="Tải tệp JSON Resume"
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>

          <button
            onClick={() => resetToPreset(profession)}
            className="p-1.5 text-[#787774] hover:text-[#111111] hover:bg-[#F7F6F3] rounded-lg transition-colors"
            title="Khôi phục mẫu gốc"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Strict Save Button */}
          <button
            onClick={onSaveCv}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#111111] text-white font-medium hover:bg-[#2C2C2C] transition-colors shadow-sm ml-1"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Đang lưu...' : 'Lưu vào Tài khoản'}</span>
          </button>
        </div>
      </div>

      {/* Formatting & Word Controls Bar (Second Ribbon) */}
      <div className="flex flex-wrap items-center justify-between px-3 py-1.5 gap-2 text-xs bg-[#FBFBFA]">
        {/* Font controls */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Font Family Selector */}
          <select
            value={docFont}
            onChange={(e) => setDocFont(e.target.value as WordFont)}
            className="h-7 px-2 border border-[#EAEAEA] rounded-md bg-white text-[#111111] text-xs font-medium focus:outline-none"
          >
            <option value="serif">Phông: Editorial Serif (Newsreader)</option>
            <option value="sans">Phông: Geometric Sans (Plus Jakarta)</option>
            <option value="mono">Phông: Technical Mono (JetBrains)</option>
          </select>

          {/* Font Size */}
          <select
            value={docFontSize}
            onChange={(e) => setDocFontSize(e.target.value as WordFontSize)}
            className="h-7 px-2 border border-[#EAEAEA] rounded-md bg-white text-[#111111] text-xs font-medium focus:outline-none"
          >
            <option value="10pt">Cỡ: 10pt (Nhỏ gọn)</option>
            <option value="11pt">Cỡ: 11pt (Chuẩn Word)</option>
            <option value="12pt">Cỡ: 12pt (Rộng rãi)</option>
          </select>

          <div className="h-4 w-px bg-[#EAEAEA] mx-1" />

          {/* Alignment */}
          <div className="flex items-center border border-[#EAEAEA] rounded-md overflow-hidden bg-white">
            <button
              onClick={() => setDocAlign('left')}
              className={`p-1.5 transition-colors ${docAlign === 'left' ? 'bg-[#EAEAEA] text-[#111111]' : 'text-[#787774] hover:bg-[#F7F6F3]'}`}
              title="Căn trái"
            >
              <AlignLeft className="w-3 h-3" />
            </button>
            <button
              onClick={() => setDocAlign('center')}
              className={`p-1.5 transition-colors ${docAlign === 'center' ? 'bg-[#EAEAEA] text-[#111111]' : 'text-[#787774] hover:bg-[#F7F6F3]'}`}
              title="Căn giữa"
            >
              <AlignCenter className="w-3 h-3" />
            </button>
            <button
              onClick={() => setDocAlign('justify')}
              className={`p-1.5 transition-colors ${docAlign === 'justify' ? 'bg-[#EAEAEA] text-[#111111]' : 'text-[#787774] hover:bg-[#F7F6F3]'}`}
              title="Căn đều 2 bên"
            >
              <AlignJustify className="w-3 h-3" />
            </button>
          </div>

          <div className="h-4 w-px bg-[#EAEAEA] mx-1" />

          {/* Layout Column Toggle */}
          <div className="flex items-center border border-[#EAEAEA] rounded-md overflow-hidden bg-white text-[11px]">
            <button
              onClick={() => setDocLayout('single')}
              className={`px-2 py-1 transition-colors ${docLayout === 'single' ? 'bg-[#111111] text-white font-semibold' : 'text-[#787774] hover:bg-[#F7F6F3]'}`}
            >
              1 Cột (ATS)
            </button>
            <button
              onClick={() => setDocLayout('two-column')}
              className={`px-2 py-1 transition-colors flex items-center gap-1 ${docLayout === 'two-column' ? 'bg-[#111111] text-white font-semibold' : 'text-[#787774] hover:bg-[#F7F6F3]'}`}
            >
              <Columns className="w-3 h-3" />
              <span>2 Cột Modern</span>
            </button>
          </div>

          {/* Margins */}
          <select
            value={docMargins}
            onChange={(e) => setDocMargins(e.target.value as WordMargins)}
            className="h-7 px-2 border border-[#EAEAEA] rounded-md bg-white text-[#111111] text-xs font-medium focus:outline-none"
          >
            <option value="normal">Lề: Chuẩn (2.0 cm)</option>
            <option value="narrow">Lề: Hẹp (1.2 cm)</option>
            <option value="wide">Lề: Rộng (2.5 cm)</option>
          </select>
        </div>

        {/* Ruler toggle & Zoom controls */}
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1 text-[11px] text-[#787774] cursor-pointer">
            <input
              type="checkbox"
              checked={showRuler}
              onChange={(e) => setShowRuler(e.target.checked)}
              className="rounded border-[#EAEAEA] text-[#111111] focus:ring-0"
            />
            <span>Thước kẻ</span>
          </label>

          <div className="flex items-center border border-[#EAEAEA] rounded-md overflow-hidden bg-white">
            <button
              onClick={() => setZoomLevel(Math.max(80, zoomLevel - 10))}
              className="p-1.5 text-[#787774] hover:bg-[#F7F6F3]"
              title="Thu nhỏ"
            >
              <ZoomOut className="w-3 h-3" />
            </button>
            <span className="px-1.5 text-[11px] font-mono text-[#111111]">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel(Math.min(130, zoomLevel + 10))}
              className="p-1.5 text-[#787774] hover:bg-[#F7F6F3]"
              title="Phóng to"
            >
              <ZoomIn className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
