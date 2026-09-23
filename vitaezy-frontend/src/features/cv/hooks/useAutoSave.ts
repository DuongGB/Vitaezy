import { useState, useEffect, useRef } from 'react';

export const useAutoSave = <T>(
  value: T,
  onSave: (value: T) => void | Promise<void>,
  delay: number = 1000
) => {
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  
  // Track last saved stringified content to completely prevent false-positive dirty triggers
  const lastSerializedValue = useRef<string>(JSON.stringify(value));
  const isFirstMount = useRef(true);

  // Keep latest onSave callback in ref to prevent stale closures while keeping timer intact
  const savedCallback = useRef(onSave);
  useEffect(() => {
    savedCallback.current = onSave;
  }, [onSave]);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      lastSerializedValue.current = JSON.stringify(value);
      return;
    }

    const currentSerialized = JSON.stringify(value);
    
    // Deep comparison: If content is identical to last saved state, DO NOTHING!
    if (currentSerialized === lastSerializedValue.current) {
      setIsDirty(false);
      return;
    }

    setIsDirty(true);

    const timeoutId = setTimeout(async () => {
      setIsSaving(true);
      try {
        await savedCallback.current(value);
        lastSerializedValue.current = currentSerialized;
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
