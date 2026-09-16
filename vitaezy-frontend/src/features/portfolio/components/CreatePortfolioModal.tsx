import React, { useState } from 'react';
import { Button } from '@/shared/ui/Button';
import { Template } from '@/types';
import { useTemplates } from '../hooks/useTemplates';
import { useCreatePortfolio } from '../hooks/usePortfolio';
// Mock useCvs hook for selecting cvId
// In a real app, import this from the CV feature
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/apiClient';

interface CreatePortfolioModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreatePortfolioModal: React.FC<CreatePortfolioModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const [selectedCvId, setSelectedCvId] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [slug, setSlug] = useState('');

  // Fetch CVs (mock hook implementation for this component context)
  const { data: cvs = [] } = useQuery({
    queryKey: ['cvs'],
    queryFn: async () => {
      const res = await apiClient.get('/api/v1/cvs');
      return res.data.data;
    },
  });

  const { data: templates = [], isLoading: templatesLoading } = useTemplates();
  const createPortfolio = useCreatePortfolio();

  if (!isOpen) return null;

  const handleNext = () => {
    if (step === 1 && !selectedCvId) return;
    if (step === 2 && !selectedTemplateId) return;
    setStep(prev => prev + 1);
  };

  const handleCreate = async () => {
    try {
      await createPortfolio.mutateAsync({
        cvId: selectedCvId,
        templateId: selectedTemplateId,
        slug: slug || undefined,
      });
      onClose();
    } catch (error) {
      console.error('Failed to create portfolio', error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-xl font-bold">Create New Portfolio</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">&times;</button>
        </div>

        <div className="p-6 overflow-y-auto flex-grow">
          {/* Step 1: Select CV */}
          {step === 1 && (
            <div>
              <h3 className="text-lg font-medium mb-4">Step 1: Select a CV</h3>
              {cvs.length === 0 ? (
                <p className="text-gray-500">No CVs found. Please create a CV first.</p>
              ) : (
                <div className="space-y-2">
                  {cvs.map((cv: any) => (
                    <label key={cv.id} className="flex items-center p-4 border rounded cursor-pointer hover:bg-gray-50">
                      <input 
                        type="radio" 
                        name="cvId" 
                        value={cv.id} 
                        checked={selectedCvId === cv.id}
                        onChange={() => setSelectedCvId(cv.id)}
                        className="mr-3"
                      />
                      <div>
                        <div className="font-medium">{cv.title}</div>
                        <div className="text-sm text-gray-500">Target: {cv.targetPosition || 'N/A'}</div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Select Template */}
          {step === 2 && (
            <div>
              <h3 className="text-lg font-medium mb-4">Step 2: Select a Template</h3>
              {templatesLoading ? (
                <p>Loading templates...</p>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {templates.map((template: Template) => (
                    <label 
                      key={template.id} 
                      className={`border rounded p-4 cursor-pointer hover:border-blue-500 ${selectedTemplateId === template.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
                    >
                      <input 
                        type="radio" 
                        name="templateId" 
                        value={template.id} 
                        checked={selectedTemplateId === template.id}
                        onChange={() => setSelectedTemplateId(template.id)}
                        className="sr-only"
                      />
                      <div className="h-32 bg-gray-100 rounded mb-2 flex items-center justify-center overflow-hidden">
                        {template.thumbnailUrl ? (
                          <img src={template.thumbnailUrl} alt={template.name} className="object-cover w-full h-full" />
                        ) : (
                          <span className="text-gray-400">No preview</span>
                        )}
                      </div>
                      <div className="font-medium">{template.name}</div>
                      <div className="text-xs text-gray-500">{template.category}</div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Customize Slug */}
          {step === 3 && (
            <div>
              <h3 className="text-lg font-medium mb-4">Step 3: Customize URL (Optional)</h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Portfolio URL Slug</label>
                <div className="flex rounded-md shadow-sm">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm">
                    vitaezy.com/p/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="my-awesome-portfolio"
                    className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-r-md border border-gray-300 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <p className="mt-2 text-sm text-gray-500">Leave blank to auto-generate.</p>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-between">
          {step > 1 ? (
            <Button variant="outline" onClick={() => setStep(prev => prev - 1)}>Back</Button>
          ) : (
            <div></div> // Placeholder to keep Next button on the right
          )}
          
          {step < 3 ? (
            <Button 
              onClick={handleNext} 
              disabled={(step === 1 && !selectedCvId) || (step === 2 && !selectedTemplateId)}
            >
              Next
            </Button>
          ) : (
            <Button 
              onClick={handleCreate}
              isLoading={createPortfolio.isPending}
            >
              Create Portfolio
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
