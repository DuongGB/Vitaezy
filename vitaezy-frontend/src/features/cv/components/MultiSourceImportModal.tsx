import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useGuestCvStore } from '../hooks/useGuestCvStore';
import { apiClient } from '../../../shared/api/apiClient';
import { ProfessionType, getProfessions } from '../utils/industryPresets';
import { 
  UploadCloud, 
  FileText, 
  Sparkles, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Bookmark
} from 'lucide-react';

import { notify } from '../../../shared/lib/notify';

interface MultiSourceImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'file' | 'github' | 'linkedin' | 'presets';

export const MultiSourceImportModal: React.FC<MultiSourceImportModalProps> = ({ isOpen, onClose }) => {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>('file');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form states
  const [githubUsername, setGithubUsername] = useState('');
  const [linkedinText, setLinkedinText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Preset language state (VI or EN)
  const [presetLang, setPresetLang] = useState<'vi' | 'en'>(
    (i18n.language?.startsWith('en') ? 'en' : 'vi') as 'vi' | 'en'
  );

  useEffect(() => {
    setPresetLang(i18n.language?.startsWith('en') ? 'en' : 'vi');
  }, [i18n.language]);

  const { importDraftSections, setProfession, resetToPreset, updatePersonalInfo } = useGuestCvStore();

  if (!isOpen) return null;

  const handleFileUpload = async () => {
    if (!selectedFile) {
      const msg = t('importModal.dropzoneDesc', 'Vui lòng chọn tệp CV (PDF hoặc DOCX)');
      setErrorMsg(msg);
      notify.warning(msg);
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    const toastId = notify.loading(t('importModal.parsingFile', 'Đang phân tích và trích xuất dữ liệu tệp CV...'));

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const res = await apiClient.post('/v1/cv-parser/parse-file', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const serverDrafts: any[] = res.data?.data || [];
      if (!serverDrafts || serverDrafts.length === 0) {
        throw new Error(t('importModal.emptyExtractResult', 'Không tìm thấy dữ liệu phù hợp để trích xuất từ tệp này'));
      }

      // 1. Trích xuất thông tin cá nhân (nếu có) để cập nhật phần Header CV
      const personalDraft = serverDrafts.find((d: any) =>
        (d.type === 'CUSTOM' && d.content?.fullName) || d.title === 'Personal Information'
      );
      if (personalDraft && personalDraft.content) {
        updatePersonalInfo({
          fullName: personalDraft.content.fullName || undefined,
          email: personalDraft.content.email || undefined,
          phone: personalDraft.content.phone || undefined,
          summary: personalDraft.content.summary || undefined,
        });
      }

      // 2. Lọc bỏ draft Thông tin cá nhân ra khỏi danh sách block sections
      const sectionDrafts = serverDrafts.filter((d: any) =>
        d !== personalDraft && !(d.type === 'CUSTOM' && d.title === 'Personal Information')
      );

      // 3. Chuẩn hóa cấu trúc content.items cho từng Section
      const normalizedSections = sectionDrafts.map((d: any, idx: number) => {
        let content = d.content || {};

        if (Array.isArray(content.items) && content.items.length > 0) {
          return {
            id: d.id || `imported-sec-${idx}-${Date.now()}`,
            type: d.type,
            title: d.title,
            orderIndex: idx,
            content,
          };
        }

        // Tương thích ngược nếu backend trả về cấu trúc phẳng cũ
        if (d.type === 'SKILL' && Array.isArray(content.skills)) {
          content = {
            items: [
              {
                id: `sk-${Date.now()}`,
                name: 'Kỹ năng chuyên môn',
                category: 'Kỹ năng chuyên môn',
                description: content.skills.join(', '),
                level: 'Advanced',
              },
            ],
          };
        } else if (d.type === 'EXPERIENCE' && (content.company || content.position || content.role)) {
          content = {
            items: [
              {
                id: `exp-${Date.now()}-${idx}`,
                company: content.company || '',
                role: content.position || content.role || '',
                duration: content.startDate && content.endDate ? `${content.startDate} - ${content.endDate}` : (content.duration || '2021 - 2024'),
                description: content.description || (Array.isArray(content.highlights) ? content.highlights.join('\n• ') : ''),
              },
            ],
          };
        } else if (d.type === 'EDUCATION' && (content.institution || content.degree || content.field)) {
          content = {
            items: [
              {
                id: `edu-${Date.now()}-${idx}`,
                institution: content.institution || '',
                degree: content.degree || content.field || '',
                year: content.startDate && content.endDate ? `${content.startDate} - ${content.endDate}` : (content.year || '2017 - 2021'),
                score: content.gpa || content.score || '',
              },
            ],
          };
        } else if (d.type === 'PROJECT' && (content.name || content.title)) {
          content = {
            items: [
              {
                id: `proj-${Date.now()}-${idx}`,
                title: content.name || content.title || '',
                role: content.role || 'Thành viên dự án',
                link: content.url || '',
                description: content.description || (Array.isArray(content.technologies) ? content.technologies.join(', ') : ''),
              },
            ],
          };
        } else if (d.type === 'CERTIFICATION' && content.name) {
          content = {
            items: [
              {
                id: `cert-${Date.now()}-${idx}`,
                name: content.name || '',
                issuer: content.issuer || '',
                year: content.date || '2024',
                url: content.url || '',
              },
            ],
          };
        }

        return {
          id: d.id || `imported-sec-${idx}-${Date.now()}`,
          type: d.type,
          title: d.title,
          orderIndex: idx,
          content,
        };
      });

      // 4. Nhóm các sections cùng loại lại với nhau (gộp mảng items)
      const mergedSectionsMap = new Map<string, any>();
      for (const sec of normalizedSections) {
        if (!mergedSectionsMap.has(sec.type)) {
          mergedSectionsMap.set(sec.type, { ...sec });
        } else {
          const existing = mergedSectionsMap.get(sec.type);
          const existingItems = Array.isArray(existing.content?.items) ? existing.content.items : [];
          const newItems = Array.isArray(sec.content?.items) ? sec.content.items : [];
          existing.content = {
            ...existing.content,
            items: [...existingItems, ...newItems],
          };
        }
      }
      const finalSections = Array.from(mergedSectionsMap.values()).map((sec) => {
        const col = ['SKILL', 'EDUCATION', 'CERTIFICATION'].includes(sec.type) ? 'left' : 'right';
        return {
          ...sec,
          column: sec.column || col,
          content: {
            ...sec.content,
            column: sec.content?.column || sec.column || col,
          },
        };
      });

      importDraftSections(finalSections, false);
      const successText = t('importModal.successMessage', 'Trích xuất và đồng bộ dữ liệu thành công!');
      setSuccessMsg(successText);
      notify.success(successText, { id: toastId });
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      console.error('File parsing error:', err);
      const responseData = err.response?.data;
      const errText =
        responseData?.detail ||
        responseData?.message ||
        responseData?.error ||
        err.message ||
        t('importModal.parseFileError', 'Lỗi khi trích xuất file CV');
      setErrorMsg(errText);
      notify.error(errText, { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGithubImport = async () => {
    if (!githubUsername.trim()) {
      const msg = t('importModal.githubInputPlaceholder', 'Vui lòng nhập GitHub username');
      setErrorMsg(msg);
      notify.warning(msg);
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    const toastId = notify.loading(t('importModal.githubLoading', 'Đang tải repositories và kỹ năng từ GitHub...'));

    try {
      const userRes = await fetch(`https://api.github.com/users/${githubUsername.trim()}`);
      if (!userRes.ok) throw new Error(t('importModal.githubUserNotFound', 'Không tìm thấy tài khoản GitHub này'));
      const userData = await userRes.json();

      updatePersonalInfo({
        fullName: userData.name || userData.login,
        summary: userData.bio || '',
        location: userData.location || '',
        github: userData.html_url || `https://github.com/${githubUsername}`,
      });

      const reposRes = await fetch(`https://api.github.com/users/${githubUsername.trim()}/repos?sort=stars&per_page=6`);
      const repos = await reposRes.json();

      const projectItems = Array.isArray(repos)
        ? repos.map((r: any) => ({
            id: `gh-proj-${r.id}`,
            title: r.name,
            role: 'Author / Contributor',
            link: r.html_url,
            description: `${r.description || 'GitHub open-source repository'} • ⭐ ${r.stargazers_count} stars • Language: ${r.language || 'Code'}`,
          }))
        : [];

      const languages = Array.from(new Set(Array.isArray(repos) ? repos.map((r: any) => r.language).filter(Boolean) : []));
      const skillItems = languages.map((lang, idx) => ({
        id: `gh-sk-${idx}`,
        name: lang,
        level: 'Advanced',
      }));

      const sectionsToImport = [
        {
          type: 'PROJECT',
          title: 'GitHub Repositories',
          column: 'right' as const,
          content: { items: projectItems, column: 'right' },
        },
        ...(skillItems.length > 0 ? [{
          type: 'SKILL',
          title: 'Tech Stack (GitHub)',
          column: 'left' as const,
          content: { items: skillItems, column: 'left' },
        }] : []),
      ];

      importDraftSections(sectionsToImport, false);
      const successText = t('importModal.successMessage', 'Đã import thành công dữ liệu từ GitHub!');
      setSuccessMsg(successText);
      notify.success(successText, { id: toastId });
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      const errText = err.response?.data?.detail || err.response?.data?.message || err.message || t('importModal.githubConnError', 'Lỗi khi kết nối với GitHub');
      setErrorMsg(errText);
      notify.error(errText, { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkedinImport = () => {
    if (!linkedinText.trim()) {
      const msg = t('importModal.linkedinPlaceholder', 'Vui lòng dán nội dung tóm tắt LinkedIn');
      setErrorMsg(msg);
      notify.warning(msg);
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const lines = linkedinText.split('\n').map(l => l.trim()).filter(Boolean);
      const experienceItems = [
        {
          id: 'li-exp-1',
          role: lines[0] || 'Senior Specialist',
          company: lines[1] || 'Global Corporation',
          duration: 'Present',
          description: linkedinText.length > 300 ? linkedinText.slice(0, 300) + '...' : linkedinText,
        },
      ];

      importDraftSections([
        {
          type: 'EXPERIENCE',
          title: 'LinkedIn Experience',
          column: 'right' as const,
          content: { items: experienceItems, column: 'right' },
        },
      ], false);

      const successText = t('importModal.successMessage', 'Đã nhập thành công nội dung LinkedIn vào CV!');
      setSuccessMsg(successText);
      notify.success(successText);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch {
      setErrorMsg(t('importModal.parseTextError', 'Không thể xử lý văn bản dán'));
      notify.error(t('importModal.parseTextError', 'Không thể xử lý văn bản dán'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPreset = (prof: ProfessionType) => {
    setProfession(prof, presetLang);
    resetToPreset(prof, presetLang);
    const successText = presetLang === 'en'
      ? 'Đã nạp thành công bộ mẫu tiếng Anh chuẩn ATS!'
      : t('importModal.successMessage', 'Đã nạp thành công bộ mẫu!');
    setSuccessMsg(successText);
    notify.success(successText);
    setTimeout(() => {
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full overflow-hidden border border-[#EAEAEA] flex flex-col max-h-[90vh] text-[#111111]">
        {/* Minimalist Header */}
        <div className="px-6 py-5 border-b border-[#EAEAEA] flex items-center justify-between bg-[#FBFBFA]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#111111] text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-serif font-bold text-[#111111]">{t('importModal.title', 'Import Dữ liệu Đa Nguồn')}</h3>
              <p className="text-xs text-[#787774]">{t('importModal.subtitle', 'Trích xuất nhanh chóng từ nhiều nguồn thông tin khác nhau')}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-[#787774] hover:text-[#111111] p-1.5 rounded-full hover:bg-[#F7F6F3] transition-colors"
            title={t('common.close', 'Đóng')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation (Flat Minimalist) */}
        <div className="grid grid-cols-4 border-b border-[#EAEAEA] text-xs font-medium bg-[#FBFBFA]">
          <button
            onClick={() => { setActiveTab('file'); setErrorMsg(null); setSuccessMsg(null); }}
            className={`py-3 px-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
              activeTab === 'file'
                ? 'border-[#111111] text-[#111111] bg-white font-semibold'
                : 'border-transparent text-[#787774] hover:text-[#111111]'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" /> {t('importModal.tabFile', 'Tệp CV (PDF/DOCX)')}
          </button>

          <button
            onClick={() => { setActiveTab('github'); setErrorMsg(null); setSuccessMsg(null); }}
            className={`py-3 px-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
              activeTab === 'github'
                ? 'border-[#111111] text-[#111111] bg-white font-semibold'
                : 'border-transparent text-[#787774] hover:text-[#111111]'
            }`}
          >
            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
            <span>{t('importModal.tabGithub', 'GitHub Sync')}</span>
          </button>

          <button
            onClick={() => { setActiveTab('linkedin'); setErrorMsg(null); setSuccessMsg(null); }}
            className={`py-3 px-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
              activeTab === 'linkedin'
                ? 'border-[#111111] text-[#111111] bg-white font-semibold'
                : 'border-transparent text-[#787774] hover:text-[#111111]'
            }`}
          >
            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
            <span>{t('importModal.tabLinkedin', 'LinkedIn')}</span>
          </button>

          <button
            onClick={() => { setActiveTab('presets'); setErrorMsg(null); setSuccessMsg(null); }}
            className={`py-3 px-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
              activeTab === 'presets'
                ? 'border-[#111111] text-[#111111] bg-white font-semibold'
                : 'border-transparent text-[#787774] hover:text-[#111111]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" /> {t('importModal.tabPresets', 'Ngành Nghề Mẫu')}
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-[#FDEBEC] border border-[#EAEAEA] rounded-xl text-[#9F2F2D] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-[#EDF3EC] border border-[#EAEAEA] rounded-xl text-[#346538] text-xs flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* TAB 1: File Upload */}
          {activeTab === 'file' && (
            <div className="space-y-4">
              <div 
                className={`border border-dashed rounded-2xl p-8 text-center transition-colors ${
                  selectedFile ? 'border-[#111111] bg-[#F7F6F3]' : 'border-[#CBD5E1] hover:border-[#111111]'
                }`}
              >
                <input
                  type="file"
                  id="cv-file-input"
                  accept=".pdf,.docx,.doc,.txt"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
                  }}
                />
                <label htmlFor="cv-file-input" className="cursor-pointer flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-[#F7F6F3] border border-[#EAEAEA] text-[#111111] flex items-center justify-center mb-3">
                    <FileText className="w-5 h-5" />
                  </div>
                  {selectedFile ? (
                    <div>
                      <p className="font-semibold text-[#111111] text-sm">{selectedFile.name}</p>
                      <p className="text-[11px] text-[#787774] mt-1">
                        {(selectedFile.size / 1024).toFixed(1)} KB • {t('importModal.clickToChangeFile', 'Bấm để chọn tệp khác')}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-semibold text-[#111111] text-sm">{t('importModal.dropzoneTitle', 'Kéo thả tệp CV hoặc nhấp để chọn')}</p>
                      <p className="text-[11px] text-[#787774] mt-1">{t('importModal.dropzoneDesc', 'Hỗ trợ định dạng PDF hoặc DOCX (Tối đa 10MB)')}</p>
                    </div>
                  )}
                </label>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleFileUpload} 
                  disabled={isLoading || !selectedFile}
                  className="w-full sm:w-auto px-5 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#2A2A2A] text-xs font-medium flex items-center justify-center gap-2"
                >
                  {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {t('importModal.btnParseFile', 'Phân tích và Trích xuất CV')}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: GitHub Import */}
          {activeTab === 'github' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#787774] mb-1">
                  GitHub Username
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 font-mono text-xs">
                    github.com/
                  </span>
                  <input
                    type="text"
                    placeholder={t('importModal.githubInputPlaceholder', 'Nhập GitHub username (Ví dụ: torvalds)')}
                    value={githubUsername}
                    onChange={(e) => setGithubUsername(e.target.value)}
                    className="pl-24 w-full border border-[#EAEAEA] rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleGithubImport} 
                  disabled={isLoading || !githubUsername.trim()}
                  className="w-full sm:w-auto px-5 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#2A2A2A] text-xs font-medium flex items-center justify-center gap-2"
                >
                  {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {t('importModal.btnSyncGithub', 'Đồng bộ từ GitHub')}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: LinkedIn */}
          {activeTab === 'linkedin' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#787774] mb-1">
                  {t('importModal.linkedinTitle', 'Dán nội dung từ LinkedIn Profile')}
                </label>
                <textarea
                  rows={6}
                  placeholder={t('importModal.linkedinPlaceholder', 'Dán nội dung hồ sơ LinkedIn tại đây...')}
                  value={linkedinText}
                  onChange={(e) => setLinkedinText(e.target.value)}
                  className="w-full border border-[#EAEAEA] rounded-xl p-3 text-xs focus:ring-1 focus:ring-[#111111] focus:outline-none leading-relaxed"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleLinkedinImport} 
                  disabled={isLoading || !linkedinText.trim()}
                  className="w-full sm:w-auto px-5 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#2A2A2A] text-xs font-medium flex items-center justify-center gap-2"
                >
                  {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {t('importModal.btnParseLinkedin', 'Trích xuất bằng AI')}
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: Presets */}
          {activeTab === 'presets' && (
            <div className="space-y-4">
              {/* Language Version Selector */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F7F6F3] p-3 rounded-xl border border-[#EAEAEA]">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-semibold text-[#111111]">
                    {presetLang === 'vi' ? 'Phiên bản ngôn ngữ của mẫu' : 'Preset Language Edition'}
                  </h4>
                  <p className="text-[11px] text-[#787774]">
                    {presetLang === 'vi' 
                      ? 'Chọn mẫu định dạng tiếng Việt hoặc tiếng Anh chuẩn ATS quốc tế'
                      : 'Choose between localized Vietnamese or international ATS-optimized English'}
                  </p>
                </div>
                <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-[#EAEAEA] shrink-0 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setPresetLang('vi')}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono transition-all flex items-center gap-1 ${
                      presetLang === 'vi'
                        ? 'bg-[#111111] text-white font-bold shadow-xs'
                        : 'text-[#787774] hover:text-[#111111]'
                    }`}
                  >
                    <span>🇻🇳</span>
                    <span>Tiếng Việt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPresetLang('en')}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono transition-all flex items-center gap-1 ${
                      presetLang === 'en'
                        ? 'bg-[#111111] text-white font-bold shadow-xs'
                        : 'text-[#787774] hover:text-[#111111]'
                    }`}
                  >
                    <span>🇬🇧</span>
                    <span>English</span>
                  </button>
                </div>
              </div>

              {/* Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(Object.keys(getProfessions(presetLang)) as ProfessionType[]).map((pKey) => {
                  const prof = getProfessions(presetLang)[pKey];
                  return (
                    <div
                      key={pKey}
                      onClick={() => handleSelectPreset(pKey)}
                      className="border border-[#EAEAEA] rounded-xl p-4 hover:border-[#111111] hover:bg-[#F7F6F3] cursor-pointer transition-all space-y-2 flex flex-col justify-between group"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="inline-block px-2 py-0.5 rounded text-[9px] font-mono uppercase border border-[#EAEAEA] bg-white">
                            {prof.badge}
                          </div>
                          <span className="text-[10px] font-mono font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded">
                            {presetLang === 'vi' ? 'Bản Tiếng Việt' : 'English Edition'}
                          </span>
                        </div>
                        <h4 className="font-semibold text-sm text-[#111111] group-hover:text-blue-600 transition-colors">
                          {prof.title}
                        </h4>
                        <p className="text-[11px] text-[#787774] font-medium mt-0.5 line-clamp-1">{prof.subtitle}</p>
                        <p className="text-xs text-[#787774] line-clamp-2 mt-1.5">{prof.description}</p>
                      </div>
                      <button
                        type="button"
                        className="text-xs font-semibold text-[#111111] group-hover:text-blue-600 pt-2 text-left flex items-center gap-1"
                      >
                        <span>{presetLang === 'vi' ? t('importModal.btnApplyPreset', 'Áp dụng mẫu này') : 'Apply English Preset'}</span>
                        <span>→</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
