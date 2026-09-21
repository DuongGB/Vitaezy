import React, { useState } from 'react';
import { useVersions } from '../hooks/useVersions';
import { Button } from '@/shared/ui/Button';
import { History, Save, RotateCcw, X } from 'lucide-react';

import { notify } from '@/shared/lib/notify';

interface VersionHistoryPanelProps {
  cvId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const VersionHistoryPanel: React.FC<VersionHistoryPanelProps> = ({ cvId, isOpen, onClose }) => {
  const { versions, isLoading, createVersion, isCreating, restoreVersion, isRestoring } = useVersions(cvId);
  const [newLabel, setNewLabel] = useState('');
  const [showSaveForm, setShowSaveForm] = useState(false);

  if (!isOpen) return null;

  const handleSave = async () => {
    const toastId = notify.loading('Đang lưu trữ phiên bản mới...');
    try {
      await createVersion(newLabel || undefined);
      setNewLabel('');
      setShowSaveForm(false);
      notify.success('Đã lưu thành công phiên bản mới vào lịch sử!', { id: toastId });
    } catch (err: any) {
      notify.error(err?.response?.data?.message || 'Lỗi khi lưu phiên bản!', { id: toastId });
    }
  };

  const handleRestore = (versionNumber: number) => {
    notify.confirm({
      title: 'Khôi phục phiên bản CV',
      description: `Bạn có chắc muốn khôi phục về phiên bản #${versionNumber}? Các thay đổi chưa lưu trên bản hiện tại sẽ bị ghi đè.`,
      confirmText: 'Khôi phục ngay',
      cancelText: 'Hủy',
      isDestructive: true,
      onConfirm: async () => {
        const toastId = notify.loading(`Đang khôi phục phiên bản #${versionNumber}...`);
        try {
          await restoreVersion(versionNumber);
          notify.success(`Đã khôi phục thành công phiên bản #${versionNumber}!`, { id: toastId });
          onClose();
        } catch (err: any) {
          notify.error(err?.response?.data?.message || 'Lỗi khi khôi phục phiên bản!', { id: toastId });
        }
      },
    });
  };

  return (
    <div className="fixed inset-y-0 right-0 w-80 bg-white shadow-xl border-l flex flex-col z-50">
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <History size={20} />
          Version History
        </h2>
        <button onClick={onClose} className="p-1 text-gray-500 hover:text-gray-900 rounded-md">
          <X size={20} />
        </button>
      </div>

      <div className="p-4 border-b bg-gray-50">
        {!showSaveForm ? (
          <Button onClick={() => setShowSaveForm(true)} className="w-full flex items-center justify-center gap-2">
            <Save size={16} /> Save Current Version
          </Button>
        ) : (
          <div className="space-y-3">
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Version label (optional)"
              className="w-full p-2 border rounded-md text-sm"
              autoFocus
            />
            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={isCreating} className="flex-1">
                Save
              </Button>
              <Button variant="outline" onClick={() => setShowSaveForm(false)} className="flex-1">
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="text-center py-4 text-gray-500">Loading versions...</div>
        ) : versions.length === 0 ? (
          <div className="text-center py-4 text-gray-500">No versions saved yet.</div>
        ) : (
          <div className="space-y-4">
            {versions.map((v) => (
              <div key={v.id} className="border rounded-lg p-3 bg-white shadow-sm hover:border-blue-300 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="font-semibold text-sm">Version {v.versionNumber}</span>
                    {v.label && (
                      <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                        {v.label}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-xs text-gray-500 mb-3">
                  {new Date(v.createdAt).toLocaleString()}
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full flex items-center justify-center gap-2 text-xs h-8"
                  onClick={() => handleRestore(v.versionNumber)}
                  disabled={isRestoring}
                >
                  <RotateCcw size={14} /> Restore
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
