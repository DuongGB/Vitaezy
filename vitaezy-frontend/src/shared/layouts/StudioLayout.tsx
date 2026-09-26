import React from 'react';
import { Outlet } from 'react-router-dom';
import { ErrorBoundary } from '../components/ErrorBoundary';

/**
 * Dedicated fullscreen layout for CV Studio and Portfolio Studio.
 * Completely isolates the editor from standard website navigation and footers,
 * guaranteeing zero layout overlap and full 100vh viewport control.
 */
export const StudioLayout: React.FC = () => {
  return (
    <main className="h-screen w-screen overflow-hidden flex flex-col bg-[#FBFBFA]">
      <ErrorBoundary fallbackTitle="Không thể tải Studio" fallbackMessage="Đã xảy ra lỗi khi khởi tạo không gian làm việc Studio. Vui lòng thử tải lại trang.">
        <Outlet />
      </ErrorBoundary>
    </main>
  );
};

