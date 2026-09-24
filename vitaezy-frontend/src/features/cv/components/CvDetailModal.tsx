import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { getCvDetail } from '../api/cvApi';
import { Button } from '@/shared/ui/Button';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { cn } from '@/shared/lib/cn';
import { 
  X, 
  Edit2, 
  FileText, 
  Briefcase, 
  GraduationCap, 
  Wrench, 
  FolderGit2, 
  Award, 
  Globe, 
  Calendar, 
  Layers, 
  Eye, 
  EyeOff,
  ExternalLink
} from 'lucide-react';
import { SectionType } from '@/types';

interface CvDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  cvId: string | null;
  onEditCv: (cvId: string) => void;
  onOpenPortfolio?: (cvId: string) => void;
}

export const CvDetailModal: React.FC<CvDetailModalProps> = ({
  isOpen,
  onClose,
  cvId,
  onEditCv,
  onOpenPortfolio,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['cv', cvId],
    queryFn: () => (cvId ? getCvDetail(cvId) : Promise.reject(new Error('No CV ID provided'))),
    enabled: isOpen && !!cvId,
  });

  if (!isOpen) return null;

  const cv = data?.data;

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'PUBLISHED':
        return <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-emerald-100 text-emerald-800">Published</span>;
      case 'ARCHIVED':
        return <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-gray-100 text-gray-700">Archived</span>;
      case 'DRAFT':
      default:
        return <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-amber-100 text-amber-800">Draft</span>;
    }
  };

  const getSectionIcon = (type: SectionType) => {
    switch (type) {
      case 'EXPERIENCE':
        return <Briefcase className="w-4 h-4 text-blue-600" />;
      case 'EDUCATION':
        return <GraduationCap className="w-4 h-4 text-emerald-600" />;
      case 'SKILL':
        return <Wrench className="w-4 h-4 text-amber-600" />;
      case 'PROJECT':
        return <FolderGit2 className="w-4 h-4 text-purple-600" />;
      case 'CERTIFICATION':
        return <Award className="w-4 h-4 text-rose-600" />;
      default:
        return <FileText className="w-4 h-4 text-slate-600" />;
    }
  };

  const renderSectionContent = (type: SectionType, content: Record<string, unknown>) => {
    if (!content || Object.keys(content).length === 0) {
      return <p className="text-xs text-gray-400 italic">{t('cvDetail.noContent', 'Chưa có dữ liệu nội dung')}</p>;
    }

    const items = (content.items as any[]) || [];

    switch (type) {
      case 'EXPERIENCE':
        if (items.length === 0) return <p className="text-xs text-gray-400 italic">{t('cvDetail.noExperience', 'Chưa có mục kinh nghiệm')}</p>;
        return (
          <div className="space-y-3">
            {items.map((item: any, idx: number) => (
              <div key={item.id || idx} className="border-l-2 border-blue-200 pl-3 py-1">
                <div className="flex justify-between items-baseline">
                  <h5 className="text-sm font-semibold text-gray-900">{item.role || item.position || t('forms.roleLabel', 'Chức danh')}</h5>
                  <span className="text-xs text-gray-500 font-mono">{item.duration || item.startDate}</span>
                </div>
                <p className="text-xs font-medium text-blue-700">{item.company}</p>
                {item.description && (
                  <p className="text-xs text-gray-600 mt-1 whitespace-pre-line line-clamp-3">{item.description}</p>
                )}
              </div>
            ))}
          </div>
        );

      case 'EDUCATION':
        if (items.length === 0) return <p className="text-xs text-gray-400 italic">{t('cvDetail.noEducation', 'Chưa có mục học vấn')}</p>;
        return (
          <div className="space-y-3">
            {items.map((item: any, idx: number) => (
              <div key={item.id || idx} className="border-l-2 border-emerald-200 pl-3 py-1">
                <div className="flex justify-between items-baseline">
                  <h5 className="text-sm font-semibold text-gray-900">{item.institution || item.school || t('forms.schoolLabel', 'Trường học')}</h5>
                  <span className="text-xs text-gray-500 font-mono">{item.year || item.startDate}</span>
                </div>
                <p className="text-xs font-medium text-emerald-700">{item.degree || item.major}</p>
                {item.score && <p className="text-xs text-gray-500 mt-0.5">{t('forms.gradeLabel', 'GPA / Xếp loại')}: {item.score}</p>}
              </div>
            ))}
          </div>
        );

      case 'SKILL':
        if (items.length === 0) return <p className="text-xs text-gray-400 italic">{t('cvDetail.noSkills', 'Chưa có kỹ năng nào')}</p>;
        return (
          <div className="flex flex-wrap gap-2">
            {items.map((item: any, idx: number) => (
              <span
                key={item.id || idx}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-200 rounded-lg text-xs font-medium text-amber-900"
              >
                <span>{item.name || item.skill}</span>
                {item.level && <span className="text-[10px] text-amber-600 font-normal">({item.level})</span>}
              </span>
            ))}
          </div>
        );

      case 'PROJECT':
        if (items.length === 0) return <p className="text-xs text-gray-400 italic">{t('cvDetail.noProjects', 'Chưa có dự án nào')}</p>;
        return (
          <div className="space-y-3">
            {items.map((item: any, idx: number) => (
              <div key={item.id || idx} className="border-l-2 border-purple-200 pl-3 py-1">
                <div className="flex justify-between items-center">
                  <h5 className="text-sm font-semibold text-gray-900">{item.title || item.name}</h5>
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-purple-600 hover:text-purple-800 flex items-center gap-1"
                    >
                      <span>Link</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
                {item.role && <p className="text-xs font-medium text-purple-700">{item.role}</p>}
                {item.description && (
                  <p className="text-xs text-gray-600 mt-1 whitespace-pre-line line-clamp-3">{item.description}</p>
                )}
              </div>
            ))}
          </div>
        );

      case 'CERTIFICATION':
        if (items.length === 0) return <p className="text-xs text-gray-400 italic">{t('cvDetail.noCertifications', 'Chưa có chứng chỉ')}</p>;
        return (
          <div className="space-y-2">
            {items.map((item: any, idx: number) => (
              <div key={item.id || idx} className="flex justify-between items-center text-xs">
                <span className="font-semibold text-gray-800">{item.name || item.title}</span>
                <span className="text-gray-500 font-mono">{item.issuer || item.year}</span>
              </div>
            ))}
          </div>
        );

      default:
        return (
          <pre className="text-[11px] text-gray-600 bg-gray-50 p-2.5 rounded-lg overflow-x-auto max-h-32">
            {JSON.stringify(content, null, 2)}
          </pre>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-start justify-between bg-gradient-to-r from-slate-50 to-white">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-gray-900 line-clamp-1">
                    {isLoading ? t('common.loading', 'Đang tải thông tin...') : cv?.title || t('cvList.modalTitle', 'Chi tiết Hồ sơ CV')}
                  </h3>
                  {cv && getStatusBadge(cv.status)}
                </div>
                {cv?.targetPosition && (
                  <p className="text-xs text-gray-500 mt-0.5">
                    {t('cvList.targetPosition', 'Vị trí ứng tuyển: ')}
                    <span className="font-medium text-gray-800">{cv.targetPosition}</span>
                  </p>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Metadata bar */}
        {cv && (
          <div className="px-6 py-2.5 bg-slate-50/80 border-b border-gray-100 flex flex-wrap items-center justify-between text-xs text-gray-500 gap-3">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-blue-500" />
                <span>{t('cvList.sectionCount', { count: cv.sections?.length || 0, defaultValue: `${cv.sections?.length || 0} mục nội dung` })}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                <span>{t('cvList.lastUpdated', 'Cập nhật: ')}{new Date(cv.updatedAt).toLocaleDateString()}</span>
              </span>
            </div>
            <div className="text-[11px] text-gray-400 font-mono">
              ID: {cv.id.substring(0, 8)}...
            </div>
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-3">
              <LoadingSpinner size="lg" className="text-blue-600" />
              <p className="text-xs text-gray-500">{t('cvDetail.loadingDetails', 'Đang nạp chi tiết các phần của CV...')}</p>
            </div>
          ) : isError || !cv ? (
            <div className="text-center py-16 bg-red-50/50 rounded-xl p-6 border border-red-100">
              <p className="text-sm font-semibold text-red-700 mb-1">{t('cvDetail.loadError', 'Không thể tải thông tin CV này')}</p>
              <p className="text-xs text-red-500 mb-4">{t('cvDetail.loadErrorDesc', 'Vui lòng thử lại sau hoặc mở trực tiếp trình chỉnh sửa.')}</p>
              <Button size="sm" onClick={onClose} variant="outline">
                {t('common.close', 'Đóng')}
              </Button>
            </div>
          ) : cv.sections.length === 0 ? (
            <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-xl p-8">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h4 className="text-sm font-semibold text-gray-700 mb-1">
                {t('cvList.noSections', 'Chưa có mục nội dung nào trong CV này')}
              </h4>
              <p className="text-xs text-gray-500 mb-4 max-w-sm mx-auto">
                {t('cvDetail.emptySectionsHint', 'Bản CV đã được tạo thành công nhưng chưa có các khối nội dung. Hãy mở trình chỉnh sửa để thêm kinh nghiệm, kỹ năng và học vấn.')}
              </p>
              <Button
                onClick={() => {
                  onClose();
                  onEditCv(cv.id);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 flex items-center gap-1.5 mx-auto"
              >
                <Edit2 size={14} />
                <span>{t('cvList.btnEditNow', 'Mở trình chỉnh sửa CV')}</span>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs uppercase tracking-wider font-bold text-gray-500">
                  {t('cvList.sectionDetails', 'Danh sách các khối nội dung')} ({cv.sections.length})
                </h4>
              </div>

              <div className="space-y-3">
                {cv.sections
                  .sort((a, b) => a.orderIndex - b.orderIndex)
                  .map((section) => (
                    <div
                      key={section.id}
                      className={cn(
                        'bg-white border rounded-xl p-4 shadow-2xs transition-all hover:border-gray-300',
                        !section.visible && 'opacity-60 bg-gray-50/70'
                      )}
                    >
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                          <span className="p-1.5 rounded-md bg-gray-50 border border-gray-100">
                            {getSectionIcon(section.type)}
                          </span>
                          <span className="text-sm font-bold text-gray-900">{section.title}</span>
                          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                            {section.type}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-400">
                          {section.visible ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600">
                              <Eye size={13} /> {t('sectionBlock.show', 'Hiển thị')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] text-gray-400">
                              <EyeOff size={13} /> {t('sectionBlock.hide', 'Ẩn')}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Content Preview */}
                      <div className="pt-1">
                        {renderSectionContent(section.type, section.content)}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onOpenPortfolio && cvId && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose();
                  onOpenPortfolio(cvId);
                }}
                className="text-xs text-blue-600 border-blue-200 hover:bg-blue-50 flex items-center gap-1.5"
                title={t('editor.createPortfolioTooltip', 'Tạo trang Portfolio từ CV này')}
              >
                <Globe size={14} />
                <span>{t('cvList.btnCreatePortfolio', 'Tạo Portfolio')}</span>
              </Button>
            )}
            {cvId && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose();
                  navigate(`/cvs/${cvId}/edit?view=preview`);
                }}
                className="text-xs text-slate-700 hover:text-slate-900 flex items-center gap-1.5"
                title={t('editor.exportPdfTooltip', 'Xem trước định dạng trang in A4 chuẩn Microsoft Word')}
              >
                <FileText size={14} className="text-blue-600" />
                <span>{t('cvList.btnPreviewA4', 'Xem trước A4')}</span>
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
              {t('common.close', 'Đóng')}
            </Button>
            {cvId && (
              <Button
                size="sm"
                onClick={() => {
                  onClose();
                  onEditCv(cvId);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 flex items-center gap-2 shadow-xs font-semibold"
              >
                <Edit2 size={14} />
                <span>{t('cvList.btnEditNow', 'Chỉnh sửa CV')}</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
