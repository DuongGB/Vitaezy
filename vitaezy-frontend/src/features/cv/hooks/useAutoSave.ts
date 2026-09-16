import { useState, useEffect, useRef } from 'react';

export const useAutoSave = <T>(
  value: T,
  onSave: (value: T) => void,
  delay: number = 1000
) => {
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const initialMount = useRef(true);

  useEffect(() => {
    if (initialMount.current) {
      initialMount.current = false;
      return;
    }

    setIsDirty(true);
    setIsSaving(false);
    
    const timeoutId = setTimeout(async () => {
      setIsSaving(true);
      await onSave(value);
      setIsSaving(false);
      setIsDirty(false);
      setLastSaved(new Date());
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [value, delay]); // Intentionally excluding onSave

  return { isDirty, isSaving, lastSaved };
};
