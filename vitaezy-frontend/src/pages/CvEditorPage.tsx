import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCvEditor } from '../features/cv/hooks/useCvEditor';
import { useAutoSave } from '../features/cv/hooks/useAutoSave';
import { SortableSectionList } from '../features/cv/components/SortableSectionList';
import { AddSectionModal } from '../features/cv/components/AddSectionModal';
import { SaveIndicator } from '../features/cv/components/SaveIndicator';
import { Button } from '../shared/ui/Button';
import { ArrowLeft, Plus } from 'lucide-react';
import { SectionType } from '../types';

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
      </main>

      <AddSectionModal 
        isOpen={isAddSectionOpen} 
        onClose={() => setIsAddSectionOpen(false)} 
        onSelect={handleAddSection} 
      />
    </div>
  );
};
