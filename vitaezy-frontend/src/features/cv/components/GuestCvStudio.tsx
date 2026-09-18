import React, { useState } from 'react';
import { useAuth } from '../../auth/hooks/useAuth';
import { useGuestCvStore } from '../hooks/useGuestCvStore';
import { ProfessionType, PROFESSIONS } from '../utils/industryPresets';
import { MultiSourceImportModal } from './MultiSourceImportModal';
import { GuestAiAssistant } from '../../ai/components/GuestAiAssistant';
import { AuthPromptModal } from './AuthPromptModal';
import { CvPreviewRenderer } from './CvPreviewRenderer';
import { Button } from '../../../shared/ui/Button';
import { createCv, addSection } from '../api/cvApi';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  UploadCloud, 
  Save, 
  Eye, 
  Edit3, 
  Trash2, 
  RotateCcw,
  CheckCircle2,
  Loader2,
  Layers
} from 'lucide-react';

export const GuestCvStudio: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const {
    profession,
    title,
    targetPosition,
    personalInfo,
    sections,
    setProfession,
    updateTitle,
    updateTargetPosition,
    updatePersonalInfo,
    updateSection,
    deleteSection,
    resetToPreset,
  } = useGuestCvStore();

  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSavingToBackend, setIsSavingToBackend] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const handleSaveCv = async () => {
    // STRICT AUTHENTICATION GUARD
    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
      return;
    }

    // Authenticated user -> Save to backend database
    setIsSavingToBackend(true);
    try {
      const cvRes = await createCv({
        title: title || 'Hồ sơ CV Mới',
        targetPosition: targetPosition || 'Chuyên viên',
      });

      const newCvId = cvRes.data.id;

      // Sync all guest sections into the created CV
      for (const sec of sections) {
        await addSection(newCvId, {
          type: sec.type,
          title: sec.title,
          content: sec.content,
        });
      }

      setSaveToast('Đã lưu CV vào tài khoản thành công!');
      setTimeout(() => {
        navigate(`/cvs/${newCvId}/edit`);
      }, 1000);
    } catch (err: any) {
      setSaveToast('Lỗi khi lưu vào máy chủ: ' + (err.message || 'Thử lại sau'));
    } finally {
      setIsSavingToBackend(false);
    }
  };

  return (
    <section id="cv-studio" className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Studio Header Toolbar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-5 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Profession Selector Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mr-1 hidden sm:inline">
              Ngành nghề:
            </span>
            {(Object.keys(PROFESSIONS) as ProfessionType[]).map((pKey) => {
              const meta = PROFESSIONS[pKey];
              const isSelected = profession === pKey;
              return (
                <button
                  key={pKey}
                  onClick={() => setProfession(pKey)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                    isSelected
                      ? `${meta.colorScheme.bgBadge} ring-2 ring-blue-500/20 shadow-sm font-bold scale-105`
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {meta.title}
                </button>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsImportModalOpen(true)}
              className="flex items-center gap-1.5 text-xs text-blue-600 border-blue-200 hover:bg-blue-50"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Import Dữ liệu</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAiModalOpen(true)}
              className="flex items-center gap-1.5 text-xs text-purple-600 border-purple-200 hover:bg-purple-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>Trợ lý AI</span>
            </Button>

            <button
              onClick={() => resetToPreset(profession)}
              title="Đặt lại về mẫu chuẩn của ngành"
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Strict Save Button */}
            <Button
              size="sm"
              onClick={handleSaveCv}
              disabled={isSavingToBackend}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 text-xs shadow-md shadow-blue-500/20 font-semibold"
            >
              {isSavingToBackend ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{isAuthenticated ? 'Lưu CV vào Tài khoản' : 'Lưu CV (Yêu cầu Đăng nhập)'}</span>
            </Button>
          </div>
        </div>

        {/* Mobile View Switcher */}
        <div className="flex lg:hidden mt-4 pt-3 border-t border-gray-100">
          <button
            onClick={() => setActiveTab('editor')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 ${
              activeTab === 'editor' ? 'bg-blue-50 text-blue-600' : 'text-gray-500'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" /> Biên soạn
          </button>
          <button
            onClick={() => setActiveTab('preview')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 ${
              activeTab === 'preview' ? 'bg-blue-50 text-blue-600' : 'text-gray-500'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Xem trước (Preview)
          </button>
        </div>
      </div>

      {saveToast && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 text-xs flex items-center gap-2 font-medium animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-600" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* Main Studio Grid: Left = Editor, Right = Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: EDITOR FORM */}
        <div className={`lg:col-span-6 space-y-6 ${activeTab === 'editor' ? 'block' : 'hidden lg:block'}`}>
          {/* Card 1: CV Title & Target Position */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-900 border-b pb-2">
              <Layers className="w-4 h-4 text-blue-600" /> Tiêu đề & Vị trí Ứng tuyển
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Tên phiên bản CV</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => updateTitle(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="Ví dụ: Senior Frontend - Shopee"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Vị trí mục tiêu (Chức danh)</label>
                <input
                  type="text"
                  value={targetPosition}
                  onChange={(e) => updateTargetPosition(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="Ví dụ: Senior Fullstack Engineer"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Personal Information */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 space-y-4">
            <div className="text-sm font-bold text-gray-900 border-b pb-2">
              Thông tin cá nhân & Liên hệ
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Họ và Tên</label>
                <input
                  type="text"
                  value={personalInfo.fullName}
                  onChange={(e) => updatePersonalInfo({ fullName: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={personalInfo.email}
                  onChange={(e) => updatePersonalInfo({ email: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Số điện thoại</label>
                <input
                  type="text"
                  value={personalInfo.phone}
                  onChange={(e) => updatePersonalInfo({ phone: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Địa điểm</label>
                <input
                  type="text"
                  value={personalInfo.location}
                  onChange={(e) => updatePersonalInfo({ location: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Tóm tắt chuyên môn (Summary)
              </label>
              <textarea
                rows={3}
                value={personalInfo.summary}
                onChange={(e) => updatePersonalInfo({ summary: e.target.value })}
                className="w-full border border-gray-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="Giới thiệu điểm mạnh và kinh nghiệm nổi bật..."
              />
            </div>
          </div>

          {/* Card 3: Dynamic Sections Editor */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">Các phần nội dung (Sections)</h3>
              <span className="text-xs text-gray-500">{sections.length} phần</span>
            </div>

            {sections.map((section, idx) => {
              const items = (section.content as any)?.items || [];

              return (
                <div key={idx} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 space-y-3">
                  <div className="flex items-center justify-between border-b pb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={section.title}
                        onChange={(e) => updateSection(idx, { title: e.target.value })}
                        className="font-bold text-sm text-gray-800 bg-transparent border-none p-0 focus:ring-0 focus:outline-none"
                      />
                    </div>
                    <button
                      onClick={() => deleteSection(idx)}
                      className="text-gray-400 hover:text-red-600 p-1 rounded hover:bg-gray-50 transition-colors"
                      title="Xóa phần này"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Section content quick edit */}
                  {section.type === 'EXPERIENCE' && (
                    <div className="space-y-3">
                      {items.map((item: any, itemIdx: number) => (
                        <div key={itemIdx} className="bg-gray-50/70 p-3 rounded-xl border border-gray-100 space-y-2 text-xs">
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={item.role}
                              onChange={(e) => {
                                const newItems = [...items];
                                newItems[itemIdx] = { ...item, role: e.target.value };
                                updateSection(idx, { content: { items: newItems } });
                              }}
                              placeholder="Chức danh / Vai trò"
                              className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1 text-xs"
                            />
                            <input
                              type="text"
                              value={item.company}
                              onChange={(e) => {
                                const newItems = [...items];
                                newItems[itemIdx] = { ...item, company: e.target.value };
                                updateSection(idx, { content: { items: newItems } });
                              }}
                              placeholder="Công ty"
                              className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1 text-xs"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={item.description}
                            onChange={(e) => {
                              const newItems = [...items];
                              newItems[itemIdx] = { ...item, description: e.target.value };
                              updateSection(idx, { content: { items: newItems } });
                            }}
                            placeholder="Mô tả thành tựu (STAR method)..."
                            className="w-full bg-white border border-gray-200 rounded-lg p-2 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {section.type === 'SKILL' && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {items.map((item: any, itemIdx: number) => (
                          <span key={itemIdx} className="inline-flex items-center gap-1 bg-gray-100 text-gray-800 text-xs px-2.5 py-1 rounded-md">
                            {item.name}
                            <button
                              onClick={() => {
                                const newItems = items.filter((_: any, i: number) => i !== itemIdx);
                                updateSection(idx, { content: { items: newItems } });
                              }}
                              className="text-gray-400 hover:text-red-500 ml-1"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {section.type !== 'EXPERIENCE' && section.type !== 'SKILL' && (
                    <div className="text-xs text-gray-500">
                      Chứa {items.length} mục dữ liệu. Bạn có thể xem và xuất ngay ở bảng Xem trước.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: LIVE REALTIME PREVIEW */}
        <div className={`lg:col-span-6 sticky top-6 ${activeTab === 'preview' ? 'block' : 'hidden lg:block'}`}>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
            <CvPreviewRenderer />
          </div>
        </div>
      </div>

      {/* Modals */}
      <MultiSourceImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />

      <GuestAiAssistant
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
      />

      <AuthPromptModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        cvTitle={title}
      />
    </section>
  );
};
