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
      <div className="flex items-center text-yellow-600 text-xs font-medium">
        <Loader2 size={13} className="animate-spin mr-1" />
        Saving...
      </div>
    );
  }

  if (isDirty) {
    return (
      <div className="flex items-center text-amber-600 text-xs font-medium">
        <AlertCircle size={13} className="mr-1" />
        Unsaved changes
      </div>
    );
  }

  if (lastSaved) {
    return (
      <div className="flex items-center text-emerald-600 text-xs font-medium">
        <Check size={13} className="mr-1" />
        All changes saved
      </div>
    );
  }

  return null;
};
