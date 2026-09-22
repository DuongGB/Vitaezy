import { useState, useEffect, useRef } from 'react';

export const useAutoSave = <T>(
  value: T,
  onSave: (value: T) => void | Promise<void>,
  delay: number = 1000
) => {
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const initialMount = useRef(true);

  // Keep latest onSave callback in ref to prevent stale closures while keeping timer intact
  const savedCallback = useRef(onSave);
  useEffect(() => {
    savedCallback.current = onSave;
  }, [onSave]);

  useEffect(() => {
    if (initialMount.current) {
      initialMount.current = false;
      return;
    }

    setIsDirty(true);
    setIsSaving(false);
    
    const timeoutId = setTimeout(async () => {
      setIsSaving(true);
      try {
        await savedCallback.current(value);
        setIsDirty(false);
        setLastSaved(new Date());
      } catch (err) {
        console.error('AutoSave failed:', err);
      } finally {
        setIsSaving(false);
      }
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [value, delay]);

  return { isDirty, isSaving, lastSaved };
};
