import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCvEditor } from '../features/cv/hooks/useCvEditor';
import { useAutoSave } from '../features/cv/hooks/useAutoSave';
import { SortableSectionList } from '../features/cv/components/SortableSectionList';
import { AddSectionModal } from '../features/cv/components/AddSectionModal';
import { SaveIndicator } from '../features/cv/components/SaveIndicator';
import { Button } from '../shared/ui/Button';
import { ArrowLeft, Plus, History, Download, Globe, LayoutList, FileText, Sparkles, Brain } from 'lucide-react';
import { SectionType } from '../types';
import { VersionHistoryPanel } from '../features/export/components/VersionHistoryPanel';
import { ExportDialog } from '../features/export/components/ExportDialog';
import { JdMatchPanel } from '../features/ai/components/JdMatchPanel';
import { SkillSuggestModal } from '../features/ai/components/SkillSuggestModal';
import { CvPreviewRenderer } from '../features/cv/components/CvPreviewRenderer';
import { useGuestCvStore } from '../features/cv/hooks/useGuestCvStore';

export const CvEditorPage: React.FC = () => {
  const { cvId } = useParams<{ cvId: string }>();
  const navigate = useNavigate();
  
  const { 
    cv, 
    isLoading, 
    updateCv, 
    addSection, 
    updateSection, 
    deleteSection, 
    reorderSections 
  } = useCvEditor(cvId!);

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
    addSection({ 
      type, 
      title: type.charAt(0) + type.slice(1).toLowerCase(), 
      content: {} 
    });
  };

  const handleReorder = (newSections: any[]) => {
    const items = newSections.map(s => ({ sectionId: s.id, orderIndex: s.orderIndex }));
    reorderSections(items);
  };

  const [viewMode, setViewMode] = useState<'editor' | 'preview'>('editor');

  const handleSwitchToPreview = () => {
    if (cv) {
      useGuestCvStore.getState().updateTitle(localTitle || cv.title);
      if (localTarget || cv.targetPosition) {
        useGuestCvStore.getState().updateTargetPosition(localTarget || cv.targetPosition || '');
      }
      if (cv.sections && cv.sections.length > 0) {
        useGuestCvStore.getState().importDraftSections(cv.sections, true);
      }
    }
    setViewMode('preview');
  };

  if (isLoading || !cv) {
    return <div className="flex justify-center items-center h-screen">Loading Editor...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Topbar */}
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-4 flex-1">
          <button 
            onClick={() => navigate('/cvs')}
            className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          
          <div className="flex-1 max-w-xl flex flex-col gap-1">
            <input
              type="text"
              value={localTitle}
              onChange={(e) => setLocalTitle(e.target.value)}
              className="text-xl font-bold text-gray-900 bg-transparent border-none p-1 focus:bg-gray-100 rounded outline-none w-full"
              placeholder="CV Title"
            />
            <input
              type="text"
              value={localTarget}
              onChange={(e) => setLocalTarget(e.target.value)}
              className="text-sm text-gray-600 bg-transparent border-none p-1 focus:bg-gray-100 rounded outline-none w-full"
              placeholder="Target Position (e.g. Senior Developer)"
            />
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="relative">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setAiMenuOpen(!aiMenuOpen)} 
              className="flex items-center gap-2 text-purple-600 border-purple-200 hover:bg-purple-50"
            >
              <Sparkles size={16} /> AI Tools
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
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate('/portfolios')} 
            className="flex items-center gap-2 text-blue-600 border-blue-200 hover:bg-blue-50"
            title="Xem hoặc thiết kế portfolio từ CV này"
          >
            <Globe size={16} /> Portfolio
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIsVersionPanelOpen(true)} className="flex items-center gap-2">
            <History size={16} /> History
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIsExportDialogOpen(true)} className="flex items-center gap-2">
            <Download size={16} /> Export
          </Button>

          {/* View Mode Toggle: Form vs A4 Paginated Preview */}
          <div className="flex items-center bg-gray-100 p-1 rounded-lg border border-gray-200">
            <button
              onClick={() => setViewMode('editor')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1.5 ${
                viewMode === 'editor' 
                  ? 'bg-white text-gray-900 shadow-xs font-semibold' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <LayoutList size={14} />
              <span>Soạn thảo (Form)</span>
            </button>
            <button
              onClick={handleSwitchToPreview}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1.5 ${
                viewMode === 'preview' 
                  ? 'bg-white text-blue-600 shadow-xs font-semibold' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileText size={14} />
              <span>Xem trước A4 (Phân trang)</span>
            </button>
          </div>

          <SaveIndicator isSaving={isSaving} isDirty={isDirty} lastSaved={lastSaved} />
          
          <select 
            value={localStatus}
            onChange={(e) => setLocalStatus(e.target.value)}
            className="border-gray-300 rounded-md text-sm shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto py-8 px-4">
        {viewMode === 'preview' ? (
          <div className="max-w-5xl mx-auto">
            <CvPreviewRenderer />
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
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
