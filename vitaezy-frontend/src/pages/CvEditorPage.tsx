import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useCvEditor } from '../features/cv/hooks/useCvEditor';
import { useAutoSave } from '../features/cv/hooks/useAutoSave';
import { SortableSectionList } from '../features/cv/components/SortableSectionList';
import { AddSectionModal } from '../features/cv/components/AddSectionModal';
import { SaveIndicator } from '../features/cv/components/SaveIndicator';
import { Button } from '../shared/ui/Button';
import { ArrowLeft, Plus, History, Download, Globe, LayoutList, FileText, Sparkles, Brain, Printer } from 'lucide-react';
import { SectionType } from '../types';
import { VersionHistoryPanel } from '../features/export/components/VersionHistoryPanel';
import { ExportDialog } from '../features/export/components/ExportDialog';
import { JdMatchPanel } from '../features/ai/components/JdMatchPanel';
import { SkillSuggestModal } from '../features/ai/components/SkillSuggestModal';
import { WordDocumentCanvas } from '../features/cv/components/WordDocumentCanvas';
import { CvHeaderEditorCard } from '../features/cv/components/CvHeaderEditorCard';
import { printCvDocument } from '../features/cv/utils/printCv';
import { useGuestCvStore } from '../features/cv/hooks/useGuestCvStore';
import { createDefaultItemForType } from '../features/cv/utils/sectionDataHelper';
import { notify } from '../shared/lib/notify';

export const CvEditorPage: React.FC = () => {
  const { cvId } = useParams<{ cvId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const { 
    cv, 
    isLoading, 
    updateCv, 
    addSection, 
    updateSection, 
    deleteSection, 
    reorderSections 
  } = useCvEditor(cvId!);

  const initialView = searchParams.get('view') === 'preview' ? 'preview' : 'editor';
  const [viewMode, setViewMode] = useState<'editor' | 'preview'>(initialView);

  const [localTitle, setLocalTitle] = useState('');
  const [localTarget, setLocalTarget] = useState('');
  const [localStatus, setLocalStatus] = useState('');
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false);
  const [isVersionPanelOpen, setIsVersionPanelOpen] = useState(false);
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [isJdMatchOpen, setIsJdMatchOpen] = useState(false);
  const [isSkillSuggestOpen, setIsSkillSuggestOpen] = useState(false);
  const [aiMenuOpen, setAiMenuOpen] = useState(false);

  useEffect(() => {
    if (cv) {
      setLocalTitle(cv.title);
      setLocalTarget(cv.targetPosition || '');
      setLocalStatus(cv.status);

      // Auto-sync into Word Canvas store so A4 preview renders the exact CV data immediately
      const store = useGuestCvStore.getState();
      store.updateTitle(cv.title);
      if (cv.targetPosition) {
        store.updateTargetPosition(cv.targetPosition);
      }
      if (cv.sections && cv.sections.length > 0) {
        // Tự động bù đắp dữ liệu nếu khối nội dung trong cơ sở dữ liệu bị trống
        cv.sections.forEach((sec) => {
          const content = (sec.content || {}) as Record<string, any>;
          const hasData = (Array.isArray(content.items) && content.items.length > 0) ||
            content.company || content.skills || content.institution || content.name || content.title;
          
          if (!hasData) {
            const guestSec = store.sections.find((s) => s.type === sec.type);
            const fallbackItems = (guestSec?.content as any)?.items || createDefaultItemForType(sec.type);
            updateSection({ sectionId: sec.id, data: { content: { items: fallbackItems } } });
          }
        });
        store.importDraftSections(cv.sections, true);
      }
    }
  }, [cv]);

  const { isSaving, isDirty, lastSaved } = useAutoSave(
    { title: localTitle, targetPosition: localTarget, status: localStatus },
    (data) => {
      if (cv && (data.title !== cv.title || data.targetPosition !== cv.targetPosition || data.status !== cv.status)) {
        updateCv(data);
      }
    },
    1000
  );

  const handleAddSection = (type: SectionType) => {
    const starterItems = createDefaultItemForType(type);
    addSection(
      { 
        type, 
        title: type.charAt(0) + type.slice(1).toLowerCase(), 
        content: { items: starterItems } 
      },
      {
        onSuccess: () => {
          notify.success('Đã thêm khối nội dung mới vào CV!');
        },
        onError: () => {
          notify.error('Không thể thêm khối nội dung. Vui lòng thử lại!');
        },
      }
    );
  };

  const handleReorder = (newSections: any[]) => {
    const items = newSections.map(s => ({ sectionId: s.id, orderIndex: s.orderIndex }));
    reorderSections(items);
  };

  const syncToWordCanvas = () => {
    if (cv) {
      const store = useGuestCvStore.getState();
      store.updateTitle(localTitle || cv.title);
      if (localTarget || cv.targetPosition) {
        store.updateTargetPosition(localTarget || cv.targetPosition || '');
      }
      if (cv.sections && cv.sections.length > 0) {
        store.importDraftSections(cv.sections, true);
      }
    }
  };

  const handleSwitchToPreview = () => {
    syncToWordCanvas();
    setViewMode('preview');
    setSearchParams({ view: 'preview' });
  };

  const handleSwitchToEditor = () => {
    // Đồng bộ lại dữ liệu từ Word Canvas về backend nếu có chỉnh sửa trên canvas
    if (cv && cv.sections) {
      const store = useGuestCvStore.getState();
      cv.sections.forEach((sec) => {
        const guestSec = store.sections.find((s) => s.type === sec.type);
        if (guestSec && (guestSec.content as any)?.items) {
          updateSection({ sectionId: sec.id, data: { content: guestSec.content } });
        }
      });
    }
    setViewMode('editor');
    setSearchParams({});
  };

  const handleExportPdfA4 = () => {
    notify.info('Đang mở hộp thoại in / xuất PDF khổ A4 chuẩn Word...');
    syncToWordCanvas();
    if (viewMode !== 'preview') {
      setViewMode('preview');
      setTimeout(() => {
        printCvDocument();
      }, 300);
    } else {
      printCvDocument();
    }
  };

  if (isLoading || !cv) {
    return <div className="flex justify-center items-center h-screen">Loading Editor...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col print:min-h-0 print:bg-white print:p-0 print:m-0 print:block">
      {/* Topbar */}
      <header className="bg-white border-b px-4 sm:px-6 py-2.5 sticky top-0 z-20 shadow-2xs no-print">
        <div className="flex items-center justify-between gap-3 lg:gap-6">
          {/* Left: Back button & Editable Title / Target Position */}
          <div className="flex items-center gap-2.5 min-w-[240px] sm:min-w-[320px] max-w-xl flex-1">
            <button 
              onClick={() => navigate('/cvs')}
              className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors shrink-0"
              title="Quay lại danh sách CV"
            >
              <ArrowLeft size={18} />
            </button>
            
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <input
                type="text"
                value={localTitle}
                onChange={(e) => setLocalTitle(e.target.value)}
                className="text-base sm:text-lg font-bold text-gray-900 bg-transparent hover:bg-gray-100/80 focus:bg-white focus:ring-1 focus:ring-blue-300 rounded px-1.5 py-0.5 outline-none w-full transition-all tracking-tight"
                placeholder="Tiêu đề CV (VD: CV Senior Full-Stack Developer)"
              />
              <div className="flex items-center gap-2 text-xs text-gray-500 px-1.5 min-w-0">
                <input
                  type="text"
                  value={localTarget}
                  onChange={(e) => setLocalTarget(e.target.value)}
                  className="text-xs text-gray-500 hover:text-gray-800 bg-transparent hover:bg-gray-100/80 focus:bg-white focus:ring-1 focus:ring-blue-300 rounded outline-none transition-all flex-1 min-w-[100px] truncate"
                  placeholder="Vị trí mục tiêu (VD: Senior Full-Stack Engineer)"
                />
                <span className="text-gray-300 shrink-0">•</span>
                <div className="shrink-0 flex items-center">
                  <SaveIndicator isSaving={isSaving} isDirty={isDirty} lastSaved={lastSaved} />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Actions Toolbar */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* AI Tools */}
            <div className="relative">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setAiMenuOpen(!aiMenuOpen)} 
                className="flex items-center gap-1.5 text-xs text-purple-700 border-purple-200 hover:bg-purple-50 h-8 px-2.5"
              >
                <Sparkles size={14} className="text-purple-600" />
                <span className="hidden md:inline">AI Tools</span>
              </Button>
              
              {aiMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg border border-gray-100 py-1 z-50">
                  <button 
                    onClick={() => { setIsJdMatchOpen(true); setAiMenuOpen(false); }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-purple-50 flex items-center gap-2"
                  >
                    <Brain size={16} className="text-purple-500" /> Match Job Description
                  </button>
                  <button 
                    onClick={() => { setIsSkillSuggestOpen(true); setAiMenuOpen(false); }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-purple-50 flex items-center gap-2"
                  >
                    <Sparkles size={16} className="text-purple-500" /> Suggest Skills
                  </button>
                </div>
              )}
            </div>

            {/* Portfolio */}
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate('/portfolios')} 
              className="flex items-center gap-1.5 text-xs text-blue-600 border-blue-200 hover:bg-blue-50 h-8 px-2.5"
              title="Xem hoặc thiết kế portfolio từ CV này"
            >
              <Globe size={14} />
              <span className="hidden xl:inline">Portfolio</span>
            </Button>

            {/* History */}
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setIsVersionPanelOpen(true)} 
              className="flex items-center gap-1.5 text-xs text-gray-700 hover:bg-gray-100 h-8 px-2.5"
              title="Lịch sử phiên bản"
            >
              <History size={14} />
              <span className="hidden xl:inline">History</span>
            </Button>

            {/* Print / Export A4 */}
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleExportPdfA4} 
              className="flex items-center gap-1.5 text-xs text-slate-800 hover:text-blue-700 border-slate-300 hover:border-blue-300 hover:bg-blue-50/50 shadow-2xs h-8 px-2.5 font-medium"
              title="In hoặc Lưu dạng PDF khổ A4 chuẩn Word (Ctrl+P)"
            >
              <Printer size={14} className="text-blue-600" />
              <span className="hidden sm:inline">Xuất PDF</span>
            </Button>

            {/* Export JSON / More */}
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setIsExportDialogOpen(true)} 
              className="flex items-center gap-1.5 text-xs text-gray-700 hover:bg-gray-100 h-8 px-2.5"
              title="Xuất file JSON Resume hoặc định dạng khác"
            >
              <Download size={14} />
              <span className="hidden xl:inline">Export</span>
            </Button>

            {/* View Mode Toggle: Form vs A4 Paginated Preview */}
            <div className="flex items-center bg-gray-100 p-0.5 rounded-lg border border-gray-200 ml-1">
              <button
                onClick={handleSwitchToEditor}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all flex items-center gap-1.5 ${
                  viewMode === 'editor' 
                    ? 'bg-white text-gray-900 shadow-2xs font-semibold' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                title="Chế độ soạn thảo theo từng khối"
              >
                <LayoutList size={13} />
                <span className="hidden sm:inline">Soạn thảo</span>
              </button>
              <button
                onClick={handleSwitchToPreview}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all flex items-center gap-1.5 ${
                  viewMode === 'preview' 
                    ? 'bg-white text-blue-600 shadow-2xs font-semibold' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                title="Xem trước khổ A4 chuẩn Microsoft Word"
              >
                <FileText size={13} />
                <span className="hidden sm:inline">Bản in A4</span>
              </button>
            </div>

            {/* Status Select */}
            <select 
              value={localStatus}
              onChange={(e) => setLocalStatus(e.target.value)}
              className="border-gray-200 bg-gray-50 text-gray-700 rounded-md text-xs font-medium h-8 px-2 focus:border-blue-400 focus:bg-white focus:ring focus:ring-blue-100 outline-none"
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto py-8 px-4 print:p-0 print:m-0 print:overflow-visible print:bg-white print:block">
        {viewMode === 'preview' ? (
          <div className="max-w-5xl mx-auto flex flex-col items-center print:max-w-none print:w-full print:p-0 print:m-0 print:block">
            {/* Action Bar for A4 Preview */}
            <div className="w-full max-w-[794px] flex items-center justify-between pb-3 mb-4 border-b border-gray-200 no-print">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <FileText className="w-4 h-4 text-blue-600" />
                <span>Khổ giấy A4 chuẩn Microsoft Word (WYSIWYG 1:1)</span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleSwitchToEditor}
                  className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-blue-600 h-8"
                  title="Chuyển về giao diện soạn thảo theo khối"
                >
                  <LayoutList size={14} />
                  <span>Soạn thảo chi tiết</span>
                </Button>
                <Button
                  size="sm"
                  onClick={handleExportPdfA4}
                  className="flex items-center gap-1.5 bg-[#111111] text-white hover:bg-slate-800 text-xs shadow-xs h-8"
                  title="In hoặc Lưu file PDF chuẩn khổ A4"
                >
                  <Printer size={14} />
                  <span>In / Tải PDF (Ctrl+P)</span>
                </Button>
              </div>
            </div>

            <WordDocumentCanvas />
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-4">
            {/* Header Profile, Avatar & Summary Editor */}
            <CvHeaderEditorCard onTargetPositionChange={(newTarget) => setLocalTarget(newTarget)} />

            {cv.sections.length === 0 ? (
              <div className="text-center py-20 bg-white border border-dashed rounded-xl shadow-sm">
                <h3 className="text-lg font-medium text-gray-900 mb-2">No sections yet</h3>
                <p className="text-gray-500 mb-6">Start building your CV by adding a section</p>
                <Button onClick={() => setIsAddSectionOpen(true)} className="flex items-center mx-auto">
                  <Plus size={18} className="mr-2" /> Add Section
                </Button>
              </div>
            ) : (
              <>
                <SortableSectionList 
                  sections={cv.sections.sort((a, b) => a.orderIndex - b.orderIndex)} 
                  onReorder={handleReorder}
                  onUpdate={(id, data) => updateSection({ sectionId: id, data })}
                  onDelete={deleteSection}
                />
                
                <div className="mt-8 flex justify-center">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsAddSectionOpen(true)}
                    className="flex items-center border-dashed border-2 text-gray-600 hover:border-blue-500 hover:text-blue-500"
                  >
                    <Plus size={18} className="mr-2" /> Add Section
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </main>

      <AddSectionModal 
        isOpen={isAddSectionOpen} 
        onClose={() => setIsAddSectionOpen(false)} 
        onSelect={handleAddSection} 
      />

      <VersionHistoryPanel
        cvId={cvId!}
        isOpen={isVersionPanelOpen}
        onClose={() => setIsVersionPanelOpen(false)}
      />

      <ExportDialog
        cvId={cvId!}
        isOpen={isExportDialogOpen}
        onClose={() => setIsExportDialogOpen(false)}
      />

      {isJdMatchOpen && (
        <JdMatchPanel
          cvId={cvId!}
          onClose={() => setIsJdMatchOpen(false)}
        />
      )}

      {isSkillSuggestOpen && (
        <SkillSuggestModal
          existingSkills={cv.sections.filter(s => s.type === 'SKILL').flatMap(s => (s.content as any).items?.map((i: any) => i.name) || [])}
          onAddSkill={(skill) => {
            // Very simple addition logic to find first SKILL section and append
            const skillSection = cv.sections.find(s => s.type === 'SKILL');
            if (skillSection) {
              const currentItems = (skillSection.content as any).items || [];
              updateSection({
                sectionId: skillSection.id,
                data: {
                  content: {
                    ...skillSection.content,
                    items: [...currentItems, { id: crypto.randomUUID(), name: skill, level: 'Beginner' }]
                  }
                }
              });
            } else {
              addSection({
                type: 'SKILL',
                title: 'Skills',
                content: { items: [{ id: crypto.randomUUID(), name: skill, level: 'Beginner' }] }
              });
            }
            setIsSkillSuggestOpen(false);
          }}
          onClose={() => setIsSkillSuggestOpen(false)}
        />
      )}
    </div>
  );
};
