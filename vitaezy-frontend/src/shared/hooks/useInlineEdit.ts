import { useState, useRef, useEffect, useCallback, KeyboardEvent } from 'react';

export interface UseInlineEditOptions {
  initialValue: string;
  onSave: (newValue: string) => void;
  multiline?: boolean;
  validate?: (value: string) => boolean | string;
}

export interface UseInlineEditReturn {
  isEditing: boolean;
  value: string;
  tempValue: string;
  error: string | null;
  inputRef: React.RefObject<HTMLInputElement | HTMLTextAreaElement>;
  startEditing: () => void;
  cancelEditing: () => void;
  saveEditing: () => void;
  setTempValue: (val: string) => void;
  handleKeyDown: (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleBlur: () => void;
}

/**
 * Hook for inline editable text fields (headings, labels, summaries).
 * Supports keyboard navigation: Enter to commit, Escape to cancel, Shift+Enter for multiline.
 */
export function useInlineEdit({
  initialValue,
  onSave,
  multiline = false,
  validate,
}: UseInlineEditOptions): UseInlineEditReturn {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const [tempValue, setTempValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  // Synchronize when initialValue prop updates externally
  useEffect(() => {
    setValue(initialValue);
    setTempValue(initialValue);
  }, [initialValue]);

  // Focus and select text when entering edit mode
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const startEditing = useCallback(() => {
    setTempValue(value);
    setError(null);
    setIsEditing(true);
  }, [value]);

  const cancelEditing = useCallback(() => {
    setTempValue(value);
    setError(null);
    setIsEditing(false);
  }, [value]);

  const saveEditing = useCallback(() => {
    const trimmed = tempValue.trim();

    if (validate) {
      const validationResult = validate(trimmed);
      if (typeof validationResult === 'string') {
        setError(validationResult);
        return;
      }
      if (!validationResult) {
        setError('Giá trị nhập vào không hợp lệ');
        return;
      }
    }

    if (trimmed !== value) {
      setValue(trimmed);
      onSave(trimmed);
    }
    setError(null);
    setIsEditing(false);
  }, [tempValue, value, validate, onSave]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cancelEditing();
      } else if (e.key === 'Enter') {
        if (!multiline || (!e.shiftKey && !e.ctrlKey)) {
          e.preventDefault();
          saveEditing();
        }
      }
    },
    [cancelEditing, saveEditing, multiline]
  );

  const handleBlur = useCallback(() => {
    saveEditing();
  }, [saveEditing]);

  return {
    isEditing,
    value,
    tempValue,
    error,
    inputRef: inputRef as React.RefObject<HTMLInputElement | HTMLTextAreaElement>,
    startEditing,
    cancelEditing,
    saveEditing,
    setTempValue,
    handleKeyDown,
    handleBlur,
  };
}
