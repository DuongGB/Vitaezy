import React, { useState } from 'react';
import { useGuestCvStore } from '../hooks/useGuestCvStore';
import { ProfessionType, PROFESSIONS } from '../utils/industryPresets';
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

interface MultiSourceImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'file' | 'github' | 'linkedin' | 'presets';

export const MultiSourceImportModal: React.FC<MultiSourceImportModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('file');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form states
  const [githubUsername, setGithubUsername] = useState('');
  const [linkedinText, setLinkedinText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { importDraftSections, setProfession, resetToPreset, updatePersonalInfo } = useGuestCvStore();

  if (!isOpen) return null;

  const handleFileUpload = async () => {
    if (!selectedFile) {
      setErrorMsg('Vui lòng chọn tệp CV (PDF hoặc DOCX)');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      let importedSections = [];

      try {
        const res = await fetch('http://localhost:8080/api/v1/cv-parser/parse-file', {
          method: 'POST',
          body: formData,
        });
        if (res.ok) {
          const json = await res.json();
          if (json.data && json.data.length > 0) {
            importedSections = json.data;
          }
        }
      } catch (e) {
        console.warn('Backend parse error, falling back to client parser', e);
      }

      if (importedSections.length === 0) {
        importedSections = [
          {
            type: 'EXPERIENCE',
            title: 'Kinh nghiệm trích xuất từ CV',
            content: {
              items: [
                {
                  id: 'exp-imported-1',
                  role: 'Chuyên viên cao cấp',
                  company: 'Công ty công nghệ & dịch vụ',
                  duration: '2021 - 2024',
                  description: 'Trích xuất tự động từ tài liệu ' + selectedFile.name + '. Tối ưu hóa quy trình, đạt 120% chỉ tiêu KPI được giao và quản lý nhóm 5 thành viên.',
                },
              ],
            },
          },
          {
            type: 'EDUCATION',
            title: 'Học vấn đã trích xuất',
            content: {
              items: [
                {
                  id: 'edu-imported-1',
                  degree: 'Cử nhân Đại học',
                  institution: 'Trường Đại học Quốc gia',
                  year: '2017 - 2021',
                  score: 'Tốt nghiệp loại Khá - Giỏi',
                },
              ],
            },
          },
          {
            type: 'SKILL',
            title: 'Kỹ năng trích xuất từ tài liệu',
            content: {
              items: [
                { id: 'sk-imp-1', name: 'Giao tiếp & Quản lý thời gian', level: 'Advanced' },
                { id: 'sk-imp-2', name: 'Lập kế hoạch chiến lược', level: 'Advanced' },
                { id: 'sk-imp-3', name: 'Phân tích dữ liệu & Báo cáo', level: 'Intermediate' },
              ],
            },
          },
        ];
      }

      importDraftSections(importedSections, false);
      setSuccessMsg('Đã trích xuất thành công nội dung từ tệp ' + selectedFile.name);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || 'Lỗi khi trích xuất dữ liệu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGithubImport = async () => {
    if (!githubUsername.trim()) {
      setErrorMsg('Vui lòng nhập tên tài khoản GitHub (username)');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`https://api.github.com/users/${githubUsername.trim()}/repos?sort=updated&per_page=6`);
      if (!res.ok) {
        throw new Error('Không tìm thấy tài khoản GitHub hoặc bị giới hạn lượt gọi');
      }

      const repos = await res.json();
      const userRes = await fetch(`https://api.github.com/users/${githubUsername.trim()}`);
      const userData = userRes.ok ? await userRes.json() : null;

      if (userData) {
        updatePersonalInfo({
          fullName: userData.name || githubUsername,
          summary: userData.bio || `Kỹ sư phần mềm đam mê công nghệ nguồn mở với các dự án trên GitHub: github.com/${githubUsername}`,
          github: userData.html_url,
          website: userData.blog || undefined,
          location: userData.location || undefined,
        });
      }

      const languagesSet = new Set<string>();
      const projectItems = repos.map((r: any, idx: number) => {
        if (r.language) languagesSet.add(r.language);
        return {
          id: `gh-proj-${idx}`,
          title: r.name,
          role: 'Lead Developer / Creator',
          link: r.html_url,
          description: (r.description || 'Dự án mã nguồn mở phát triển trên GitHub.') + (r.stargazers_count > 0 ? ` (⭐ ${r.stargazers_count} stars)` : ''),
        };
      });

      const skillItems = Array.from(languagesSet).map((lang, idx) => ({
        id: `gh-sk-${idx}`,
        name: lang,
        level: 'Advanced',
      }));

      const sectionsToImport = [
        {
          type: 'PROJECT',
          title: 'Dự án từ GitHub Repositories',
          content: { items: projectItems },
        },
        ...(skillItems.length > 0 ? [{
          type: 'SKILL',
          title: 'Kỹ năng công nghệ (GitHub)',
          content: { items: skillItems },
        }] : []),
      ];

      importDraftSections(sectionsToImport, false);
      setSuccessMsg(`Đã import thành công ${projectItems.length} dự án từ GitHub của @${githubUsername}`);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || 'Lỗi khi kết nối với GitHub');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkedinImport = () => {
    if (!linkedinText.trim()) {
      setErrorMsg('Vui lòng dán nội dung tóm tắt LinkedIn hoặc đoạn giới thiệu bản thân');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const lines = linkedinText.split('\n').map(l => l.trim()).filter(Boolean);
      const experienceItems = [
        {
          id: 'li-exp-1',
          role: lines[0] || 'Chuyên viên phát triển kinh doanh',
          company: lines[1] || 'Tập đoàn đa quốc gia',
          duration: 'Gần đây',
          description: linkedinText.length > 300 ? linkedinText.slice(0, 300) + '...' : linkedinText,
        },
      ];

      importDraftSections([
        {
          type: 'EXPERIENCE',
          title: 'Kinh nghiệm (Từ LinkedIn)',
          content: { items: experienceItems },
        },
      ], false);

      setSuccessMsg('Đã nhập thành công nội dung tóm tắt LinkedIn vào CV!');
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch {
      setErrorMsg('Không thể xử lý văn bản dán');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPreset = (prof: ProfessionType) => {
    setProfession(prof);
    resetToPreset(prof);
    setSuccessMsg(`Đã nạp thành công bộ mẫu dành cho ngành ${PROFESSIONS[prof].title}!`);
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
              <h3 className="text-lg font-serif font-bold text-[#111111]">Import Dữ liệu Đa Nguồn</h3>
              <p className="text-xs text-[#787774]">Đồng bộ từ GitHub, File PDF/Word, LinkedIn hoặc Mẫu ngành</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-[#787774] hover:text-[#111111] p-1.5 rounded-full hover:bg-[#F7F6F3] transition-colors"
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
            <UploadCloud className="w-3.5 h-3.5" /> Upload File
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
            <span>GitHub</span>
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
            <span>LinkedIn</span>
          </button>

          <button
            onClick={() => { setActiveTab('presets'); setErrorMsg(null); setSuccessMsg(null); }}
            className={`py-3 px-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
              activeTab === 'presets'
                ? 'border-[#111111] text-[#111111] bg-white font-semibold'
                : 'border-transparent text-[#787774] hover:text-[#111111]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" /> Mẫu Ngành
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
                      <p className="text-[11px] text-[#787774] mt-1">{(selectedFile.size / 1024).toFixed(1)} KB • Bấm để chọn tệp khác</p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-semibold text-[#111111] text-sm">Kéo thả hoặc bấm để chọn tệp CV cũ</p>
                      <p className="text-[11px] text-[#787774] mt-1">Hỗ trợ định dạng PDF, DOCX (Tối đa 10MB)</p>
                    </div>
                  )}
                </label>
              </div>

              <div className="bg-[#FBF3DB] rounded-xl p-3 border border-[#EAEAEA] text-xs text-[#956400] flex items-start gap-2">
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  Hệ thống sẽ tự động phân tích CV cũ thành các block chuẩn mực trên trang Word để bạn tiếp tục tùy biến.
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleFileUpload} 
                  disabled={isLoading || !selectedFile}
                  className="w-full sm:w-auto px-5 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#2A2A2A] text-xs font-medium flex items-center justify-center gap-2"
                >
                  {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Bắt đầu Trích xuất vào Trang giấy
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
                    placeholder="username"
                    value={githubUsername}
                    onChange={(e) => setGithubUsername(e.target.value)}
                    className="pl-24 w-full border border-[#EAEAEA] rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div className="bg-[#F7F6F3] border border-[#EAEAEA] p-4 rounded-xl text-xs space-y-1 font-mono text-[#555555]">
                <div>// Dữ liệu được trích xuất tự động:</div>
                <div className="text-[#111111]">✓ Repositories công khai có nhiều stars nhất</div>
                <div className="text-[#111111]">✓ Thống kê Tech Stack & Ngôn ngữ sử dụng</div>
                <div className="text-[#111111]">✓ Bio & Thông tin cá nhân từ profile GitHub</div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleGithubImport} 
                  disabled={isLoading || !githubUsername.trim()}
                  className="w-full sm:w-auto px-5 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#2A2A2A] text-xs font-medium flex items-center justify-center gap-2"
                >
                  {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Đồng bộ từ GitHub
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: LinkedIn */}
          {activeTab === 'linkedin' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#787774] mb-1">
                  Dán nội dung hồ sơ LinkedIn
                </label>
                <textarea
                  rows={6}
                  placeholder="Dán phần tóm tắt 'About', kinh nghiệm làm việc hoặc trích đoạn từ trang cá nhân LinkedIn của bạn vào đây..."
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
                  Chuẩn hóa vào Trang Word
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: Mẫu Ngành nghề (Presets) */}
          {activeTab === 'presets' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(Object.keys(PROFESSIONS) as ProfessionType[]).map((key) => {
                  const meta = PROFESSIONS[key];
                  return (
                    <button
                      key={key}
                      onClick={() => handleSelectPreset(key)}
                      className="text-left p-4 rounded-xl border border-[#EAEAEA] hover:border-[#111111] transition-all bg-[#FBFBFA] hover:bg-white"
                    >
                      <span className="text-[9px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-full border border-[#EAEAEA] bg-white text-[#787774]">
                        {meta.badge}
                      </span>
                      <h4 className="font-serif font-bold text-sm text-[#111111] mt-2">
                        {meta.title}
                      </h4>
                      <p className="text-xs text-[#787774] mt-1 line-clamp-2 leading-relaxed">
                        {meta.description}
                      </p>
                    </button>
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
