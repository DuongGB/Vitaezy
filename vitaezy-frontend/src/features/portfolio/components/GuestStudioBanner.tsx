import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, UserCheck } from 'lucide-react';
import { Button } from '@/shared/ui/Button';

interface GuestStudioBannerProps {
  onImportClick?: () => void;
}

export const GuestStudioBanner: React.FC<GuestStudioBannerProps> = ({ onImportClick }) => {
  const navigate = useNavigate();

  const handleSaveToAccount = () => {
    sessionStorage.setItem('vitaezy_migrate_guest_portfolio', 'true');
    navigate('/login');
  };

  return (
    <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white px-4 py-2 sm:py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2 shadow-sm text-xs select-none shrink-0 z-20">
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
          <Sparkles className="w-3 h-3 text-amber-300" />
        </div>
        <p className="font-medium">
          <strong className="font-bold">Chế độ Khách vãng lai:</strong> Bản nháp đang được lưu tạm trên trình duyệt của bạn. Hãy lưu vào tài khoản để nhận đường link công khai vĩnh viễn!
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onImportClick && (
          <button
            type="button"
            onClick={onImportClick}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
          >
            Import CV khác
          </button>
        )}

        <Button
          size="sm"
          onClick={handleSaveToAccount}
          className="bg-white text-blue-700 hover:bg-blue-50 font-bold px-3 py-1 text-xs rounded-lg shadow-xs flex items-center gap-1.5 transition-all"
        >
          <UserCheck size={13} />
          <span>Lưu vào tài khoản</span>
          <ArrowRight size={12} />
        </Button>
      </div>
    </div>
  );
};
