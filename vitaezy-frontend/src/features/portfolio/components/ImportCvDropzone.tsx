import React, { useState, useRef } from 'react';
import { UploadCloud, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { usePortfolioImport, ParseResult } from '../hooks/usePortfolioImport';
import { notify } from '@/shared/lib/notify';

interface ImportCvDropzoneProps {
  onParsed: (result: ParseResult, fileName: string) => void;
  className?: string;
}

export const ImportCvDropzone: React.FC<ImportCvDropzoneProps> = ({ onParsed, className = '' }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { parseCvFile, isParsing, parseError } = usePortfolioImport();

  const handleFile = async (file: File) => {
    // Validate format
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isDocx = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
                   file.name.toLowerCase().endsWith('.docx');

    if (!isPdf && !isDocx) {
      notify.error('Vui lòng chọn tệp định dạng PDF hoặc Word (.docx)');
      return;
    }

    // Validate size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      notify.error('Kích thước tệp tối đa cho phép là 10MB');
      return;
    }

    setSelectedFile(file);
    const result = await parseCvFile(file);
    if (result) {
      notify.success(`Đã trích xuất thông tin CV từ tệp "${file.name}"!`);
      onParsed(result, file.name);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file) {
        handleFile(file);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file) {
        handleFile(file);
      }
    }
  };

  return (
    <div className={`w-full ${className}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={handleChange}
        className="hidden"
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !isParsing && fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-3 min-h-[310px] ${
          isDragOver
            ? 'border-blue-500 bg-blue-50/50 scale-[1.01]'
            : isParsing
            ? 'border-blue-300 bg-blue-50/20 cursor-wait'
            : 'border-gray-200 hover:border-blue-400 bg-gray-50/50 hover:bg-white'
        }`}
      >
        {isParsing ? (
          <div className="flex flex-col items-center gap-3 py-4">
            <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 animate-pulse">
              <Loader2 className="w-7 h-7 animate-spin" />
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-gray-900 text-sm flex items-center justify-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-600" />
                AI đang trích xuất dữ liệu CV...
              </h4>
              <p className="text-xs text-gray-500 max-w-sm">
                Đang nhận diện kinh nghiệm làm việc, dự án, kỹ năng và học vấn từ tệp <strong>{selectedFile?.name}</strong>
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 transition-transform group-hover:scale-110">
              <UploadCloud className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h4 className="font-semibold text-gray-900 text-sm">
                Kéo thả tệp CV hoặc <span className="text-blue-600 underline underline-offset-2">bấm để chọn</span>
              </h4>
              <p className="text-xs text-gray-500">
                Hỗ trợ định dạng PDF hoặc Word (.docx) • Tối đa 10MB
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-white border border-gray-200 text-gray-600 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Tự động điền đầy đủ các components trên Portfolio
            </div>
          </>
        )}

        {parseError && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-red-600 bg-red-50 px-3 py-1.5 rounded-lg border border-red-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{parseError}</span>
          </div>
        )}
      </div>
    </div>
  );
};
