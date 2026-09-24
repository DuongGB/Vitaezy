import React, { useState, useEffect } from 'react';
import { useExports, useExportStatus } from '../hooks/useExports';
import { ExportFormat } from '@/types';
import { Button } from '@/shared/ui/Button';
import { FileText, FileJson, FileCode, X, Download, AlertCircle } from 'lucide-react';

interface ExportDialogProps {
  cvId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const ExportDialog: React.FC<ExportDialogProps> = ({ cvId, isOpen, onClose }) => {
  const { createExport, isCreating } = useExports();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('PDF');
  const [activeExportId, setActiveExportId] = useState<string | null>(null);

  // Get current status from the hook without trying to reference itself
  const { data: exportStatus } = useExportStatus(activeExportId);

  const activeExportStatus = exportStatus?.status;

  // Reset state when opened
  useEffect(() => {
    if (isOpen) {
      setActiveExportId(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleExport = async () => {
    try {
      const result = await createExport({ cvId, format: selectedFormat });
      setActiveExportId(result.id);
    } catch (error) {
      console.error('Export failed', error);
    }
  };

  const formats: { id: ExportFormat; title: string; desc: string; icon: React.ReactNode }[] = [
    { id: 'PDF', title: 'Download as PDF', desc: 'Best for printing and sharing directly', icon: <FileText className="w-6 h-6 text-red-500" /> },
    { id: 'JSON', title: 'JSON Resume', desc: 'Standard JSON Resume format', icon: <FileJson className="w-6 h-6 text-yellow-500" /> },
    { id: 'HTML', title: 'Static HTML', desc: 'Self-contained HTML file', icon: <FileCode className="w-6 h-6 text-blue-500" /> },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Export CV</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        {!activeExportId ? (
          <>
            <div className="space-y-3 mb-6">
              {formats.map((f) => (
                <div 
                  key={f.id}
                  onClick={() => setSelectedFormat(f.id)}
                  className={`flex items-start gap-4 p-4 border rounded-lg cursor-pointer transition-all ${
                    selectedFormat === f.id ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="mt-1">{f.icon}</div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{f.title}</h3>
                    <p className="text-sm text-gray-500">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button onClick={handleExport} disabled={isCreating}>
                {isCreating ? 'Preparing...' : 'Export'}
              </Button>
            </div>
          </>
        ) : (
          <div className="text-center py-8">
            {(activeExportStatus === 'PENDING' || activeExportStatus === 'PROCESSING') && (
              <div className="space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 font-medium animate-pulse">Generating your {selectedFormat}...</p>
                <p className="text-sm text-gray-500">This might take a few seconds.</p>
              </div>
            )}
            
            {activeExportStatus === 'COMPLETED' && exportStatus?.fileUrl && (
              <div className="space-y-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
                  <Download size={32} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Export Ready!</h3>
                <a 
                  href={exportStatus.fileUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 w-full"
                >
                  Download {selectedFormat}
                </a>
              </div>
            )}
            
            {activeExportStatus === 'FAILED' && (
              <div className="space-y-4">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600">
                  <AlertCircle size={32} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Export Failed</h3>
                <p className="text-sm text-gray-500">Something went wrong while generating your file.</p>
                <Button onClick={() => setActiveExportId(null)} className="w-full">Try Again</Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
