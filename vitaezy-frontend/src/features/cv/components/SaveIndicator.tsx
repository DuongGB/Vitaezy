import React from 'react';
import { Check, Loader2, AlertCircle } from 'lucide-react';


interface SaveIndicatorProps {
  isSaving: boolean;
  isDirty: boolean;
  lastSaved: Date | null;
}

export const SaveIndicator: React.FC<SaveIndicatorProps> = ({ isSaving, isDirty, lastSaved }) => {
  if (isSaving) {
    return (
      <div className="flex items-center text-yellow-600 text-sm font-medium">
        <Loader2 size={14} className="animate-spin mr-1.5" />
        Saving...
      </div>
    );
  }

  if (isDirty) {
    return (
      <div className="flex items-center text-gray-500 text-sm font-medium">
        <AlertCircle size={14} className="mr-1.5" />
        Unsaved changes
      </div>
    );
  }

  if (lastSaved) {
    return (
      <div className="flex items-center text-green-600 text-sm font-medium">
        <Check size={14} className="mr-1.5" />
        All changes saved
      </div>
    );
  }

  return null;
};
