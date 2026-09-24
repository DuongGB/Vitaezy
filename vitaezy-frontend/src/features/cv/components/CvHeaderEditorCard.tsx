import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGuestCvStore } from '../hooks/useGuestCvStore';
import { Camera, Trash2, User, ChevronDown, ChevronUp, Globe, Phone, Mail, MapPin, Code2, FileText } from 'lucide-react';
import { notify } from '../../../shared/lib/notify';

interface CvHeaderEditorCardProps {
  onTargetPositionChange?: (newTarget: string) => void;
}

export const CvHeaderEditorCard: React.FC<CvHeaderEditorCardProps> = ({ onTargetPositionChange }) => {
  const { t } = useTranslation();
  const {
    personalInfo,
    targetPosition,
    updatePersonalInfo,
    updateTargetPosition,
  } = useGuestCvStore();

  const [isExpanded, setIsExpanded] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      notify.error(t('cvHeader.photoSizeError', 'Dung lượng ảnh vượt quá 5MB! Vui lòng chọn ảnh nhỏ hơn.'));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      updatePersonalInfo({ avatarUrl: base64 });
      notify.success(t('cvHeader.photoUploadSuccess', 'Đã tải ảnh đại diện lên thành công!'));
    };
    reader.onerror = () => {
      notify.error(t('cvHeader.photoReadError', 'Không thể đọc tệp ảnh. Vui lòng thử lại!'));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleTargetChange = (val: string) => {
    updateTargetPosition(val);
    if (onTargetPositionChange) {
      onTargetPositionChange(val);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden transition-all mb-6">
      {/* Header bar */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-gray-50 border-b border-gray-100 cursor-pointer select-none hover:bg-gray-100/70 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
            <User size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-gray-900">
                {t('cvHeader.title', 'Thông tin cá nhân & Ảnh chân dung (Header)')}
              </h3>
              <span className="text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">
                {t('cvHeader.badge', 'Bố cục chuẩn ảnh thẻ & Summary')}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {t('cvHeader.desc', 'Ảnh đại diện, Họ tên, Vị trí chuyên môn, Liên hệ xếp dọc và Tóm tắt năng lực')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="p-1.5 text-gray-400 hover:text-gray-700 rounded-md transition-colors"
            title={isExpanded ? t('cvHeader.collapse', 'Thu gọn') : t('cvHeader.expand', 'Mở rộng')}
          >
            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>
      </div>

      {/* Expanded form body */}
      {isExpanded && (
        <div className="p-4 sm:p-6 space-y-6">
          {/* Top Section: Avatar Uploader + Personal Info Fields */}
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            {/* 1. Avatar Uploader */}
            <div className="flex flex-col items-center gap-2 shrink-0 self-center sm:self-start">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />

              <div className="relative group/avatar">
                {personalInfo.avatarUrl ? (
                  <div className="w-28 h-36 bg-slate-100 rounded-lg border border-slate-300 shadow-md overflow-hidden relative">
                    <img
                      src={personalInfo.avatarUrl}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-1 bg-white text-slate-800 hover:bg-blue-50 text-xs font-semibold rounded shadow-sm flex items-center justify-center gap-1 transition-colors"
                      >
                        <Camera size={13} className="text-blue-600" />
                        <span>{t('cvHeader.changePhoto', 'Đổi ảnh')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updatePersonalInfo({ avatarUrl: '' });
                          notify.info(t('cvHeader.photoRemoved', 'Đã gỡ ảnh đại diện'));
                        }}
                        className="w-full py-0.5 bg-rose-600 text-white hover:bg-rose-700 text-[11px] font-medium rounded shadow-sm flex items-center justify-center gap-1 transition-colors"
                      >
                        <Trash2 size={12} />
                        <span>{t('cvHeader.removePhoto', 'Xóa')}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="w-28 h-36 border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50/50 rounded-lg flex flex-col items-center justify-center p-3 text-center cursor-pointer transition-all group/box"
                    title={t('cvHeader.uploadPhoto', '+ Tải ảnh lên')}
                  >
                    <div className="w-10 h-10 rounded-full bg-slate-200 group-hover/box:bg-blue-100 text-slate-500 group-hover/box:text-blue-600 flex items-center justify-center mb-2 transition-colors">
                      <Camera size={18} />
                    </div>
                    <span className="text-xs font-semibold text-slate-700 group-hover/box:text-blue-600 leading-tight">
                      {t('cvHeader.uploadPhoto', '+ Tải ảnh lên')}
                    </span>
                    <span className="text-[10px] text-slate-400 mt-1">{t('cvHeader.photoStandard', 'Chuẩn 3x4 / 4x6')}</span>
                  </div>
                )}
              </div>

              <span className="text-[11px] text-slate-500 font-medium">{t('cvHeader.photoLabel', 'Ảnh thẻ / chân dung')}</span>
            </div>

            {/* 2. Core Identity & Contact Inputs */}
            <div className="flex-1 w-full space-y-4">
              {/* Row 1: Full Name & Target Position */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    {t('cvHeader.fullName', 'Họ và tên')} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={personalInfo.fullName}
                    onChange={(e) => updatePersonalInfo({ fullName: e.target.value })}
                    placeholder={t('cvHeader.fullNamePlaceholder', 'VD: NGUYEN TAN THAI DUONG')}
                    className="w-full px-3 py-2 text-sm font-bold uppercase rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:normal-case placeholder:font-normal"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    {t('cvHeader.targetPosition', 'Vị trí / Chuyên ngành mục tiêu')} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={targetPosition}
                    onChange={(e) => handleTargetChange(e.target.value)}
                    placeholder={t('cvHeader.targetPositionPlaceholder', 'VD: SOFTWARE ENGINEERING')}
                    className="w-full px-3 py-2 text-sm font-semibold uppercase rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:normal-case placeholder:font-normal"
                  />
                </div>
              </div>

              {/* Row 2: Portfolio & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1 text-xs font-semibold text-gray-700 mb-1">
                    <Globe size={13} className="text-blue-600" />
                    <span>{t('cvHeader.website', 'Portfolio Website')}</span>
                  </label>
                  <input
                    type="text"
                    value={personalInfo.website || ''}
                    onChange={(e) => updatePersonalInfo({ website: e.target.value })}
                    placeholder="https://devduong.vercel.app"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1 text-xs font-semibold text-gray-700 mb-1">
                    <Phone size={13} className="text-emerald-600" />
                    <span>{t('cvHeader.phone', 'Số điện thoại')}</span>
                  </label>
                  <input
                    type="text"
                    value={personalInfo.phone}
                    onChange={(e) => updatePersonalInfo({ phone: e.target.value })}
                    placeholder="0356309561"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Row 3: GitHub & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1 text-xs font-semibold text-gray-700 mb-1">
                    <Code2 size={13} className="text-slate-800" />
                    <span>GitHub URL</span>
                  </label>
                  <input
                    type="text"
                    value={personalInfo.github || ''}
                    onChange={(e) => updatePersonalInfo({ github: e.target.value })}
                    placeholder="https://github.com/DuongGB"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1 text-xs font-semibold text-gray-700 mb-1">
                    <Mail size={13} className="text-amber-600" />
                    <span>{t('cvHeader.email', 'Email liên hệ')}</span>
                  </label>
                  <input
                    type="email"
                    value={personalInfo.email}
                    onChange={(e) => updatePersonalInfo({ email: e.target.value })}
                    placeholder="devduong@example.com"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Row 4: Address / Location */}
              <div>
                <label className="flex items-center gap-1 text-xs font-semibold text-gray-700 mb-1">
                  <MapPin size={13} className="text-rose-600" />
                  <span>{t('cvHeader.location', 'Địa chỉ sinh sống / Làm việc')}</span>
                </label>
                <input
                  type="text"
                  value={personalInfo.location}
                  onChange={(e) => updatePersonalInfo({ location: e.target.value })}
                  placeholder="Street No. 20, Go Vap District, Ho Chi Minh City"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Bottom Section: SUMMARY Section */}
          <div className="pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <label className="flex items-center gap-1.5 text-xs font-bold text-gray-900 uppercase tracking-wider">
                <FileText size={14} className="text-blue-600" />
                <span>{t('cvHeader.summaryTitle', 'SUMMARY (Tóm tắt năng lực & Mục tiêu nghề nghiệp)')}</span>
              </label>
              <span className="text-[11px] text-gray-400">
                {t('cvHeader.summaryHint', 'Hiển thị ngay dưới đường kẻ ngăn cách tiêu đề CV')}
              </span>
            </div>

            <textarea
              rows={4}
              value={personalInfo.summary || ''}
              onChange={(e) => updatePersonalInfo({ summary: e.target.value })}
              placeholder="VD: Recent Software Engineering graduate with nearly one year of practical experience specializing in Java and Spring Boot backend development. Experienced in building RESTful APIs, authentication, database integration, event-driven systems..."
              className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all leading-relaxed placeholder:text-gray-400 resize-y"
            />
          </div>
        </div>
      )}
    </div>
  );
};
