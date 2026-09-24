import { Section, SectionType } from '@/types';
import { useGuestCvStore } from '../hooks/useGuestCvStore';
import { INDUSTRY_PRESETS, PresetSection } from './industryPresets';

/**
 * Trích xuất và chuẩn hóa danh sách `items` từ `section.content`.
 * Nếu dữ liệu đang bị trống (do khởi tạo mới hoặc chưa sync), tự động lấy từ guest store
 * hoặc preset ngành nghề chuẩn để giao diện soạn thảo luôn hiển thị đầy đủ thông tin.
 */
export const normalizeSectionItems = (section: Section): any[] => {
  const content = (section.content || {}) as Record<string, any>;

  // 1. Nếu đã có mảng items và có phần tử
  if (Array.isArray(content.items) && content.items.length > 0) {
    return content.items;
  }

  // 2. Nếu có dữ liệu phẳng kiểu cũ (flat structure), chuyển thành 1 item chuẩn
  if (section.type === 'EXPERIENCE' && (content.company || content.position || content.role || content.description)) {
    return [{
      id: `exp-${Date.now()}`,
      company: content.company || '',
      role: content.role || content.position || '',
      duration: content.duration || (content.startDate ? `${content.startDate} - ${content.endDate || 'Hiện tại'}` : '2022 - Hiện tại'),
      description: content.description || '',
    }];
  }

  if (section.type === 'SKILL' && Array.isArray(content.skills) && content.skills.length > 0) {
    return [{
      id: `sk-${Date.now()}`,
      name: 'Kỹ năng chuyên môn',
      category: 'Kỹ năng chuyên môn',
      description: content.skills.join(', '),
      level: 'Advanced',
    }];
  }

  if (section.type === 'EDUCATION' && (content.institution || content.degree || content.field)) {
    return [{
      id: `edu-${Date.now()}`,
      institution: content.institution || '',
      degree: content.degree || content.field || '',
      year: content.year || (content.startDate ? `${content.startDate} - ${content.endDate || ''}` : '2020 - 2024'),
      score: content.score || content.gpa || '',
    }];
  }

  if (section.type === 'PROJECT' && (content.name || content.title || content.description)) {
    return [{
      id: `proj-${Date.now()}`,
      title: content.title || content.name || '',
      role: content.role || 'Thành viên chính',
      link: content.url || content.link || '',
      description: content.description || content.technologies || '',
    }];
  }

  if (section.type === 'CERTIFICATION' && (content.name || content.title)) {
    return [{
      id: `cert-${Date.now()}`,
      name: content.name || content.title || '',
      year: content.year || content.date || '2024',
      issuer: content.issuer || '',
      url: content.url || '',
    }];
  }

  // 3. Fallback: Lấy từ useGuestCvStore nếu có khối cùng loại
  try {
    const guestStore = useGuestCvStore.getState();
    const matchedGuestSec = guestStore.sections.find((s: PresetSection) => s.type === section.type);
    if (matchedGuestSec && Array.isArray((matchedGuestSec.content as any)?.items) && (matchedGuestSec.content as any).items.length > 0) {
      return (matchedGuestSec.content as any).items;
    }
  } catch {
    // Ignore store access error if any
  }

  // 4. Fallback: Lấy dữ liệu mẫu từ INDUSTRY_PRESETS (TECH)
  try {
    const presetSec = INDUSTRY_PRESETS.TECH.sections.find((s) => s.type === section.type);
    if (presetSec && Array.isArray((presetSec.content as any)?.items) && (presetSec.content as any).items.length > 0) {
      return (presetSec.content as any).items;
    }
  } catch {
    // Ignore preset access error
  }

  // 5. Giá trị mặc định nếu hoàn toàn không có dữ liệu
  return createDefaultItemForType(section.type);
};

/**
 * Tạo một item mẫu mặc định theo từng loại section
 */
export const createDefaultItemForType = (type: SectionType): any[] => {
  switch (type) {
    case 'EXPERIENCE':
      return [{
        id: `exp-${Date.now()}`,
        company: 'Tên công ty / Doanh nghiệp',
        role: 'Chức danh / Vị trí đảm nhiệm',
        duration: '2022 - Hiện tại',
        description: '• Đảm nhận vai trò then chốt và hoàn thành xuất sắc các mục tiêu.\n• Tối ưu hóa quy trình và hiệu năng hệ thống.',
      }];
    case 'SKILL':
      return [{
        id: `sk-${Date.now()}`,
        name: 'Kỹ năng chuyên môn',
        category: 'Kỹ năng chuyên môn',
        description: 'Java 21, Spring Boot 3, PostgreSQL, React, Docker, RESTful API',
        level: 'Advanced',
      }];
    case 'EDUCATION':
      return [{
        id: `edu-${Date.now()}`,
        institution: 'Tên trường Đại học / Học viện',
        degree: 'Bằng cấp / Ngành học',
        year: '2020 - 2024',
        score: 'GPA 3.6 / Giỏi',
      }];
    case 'PROJECT':
      return [{
        id: `proj-${Date.now()}`,
        title: 'Tên dự án tiêu biểu',
        role: 'Trưởng nhóm / Kỹ sư chính',
        link: 'https://github.com',
        description: 'Phát triển kiến trúc hệ thống, tích hợp các module tự động hóa và nâng cao trải nghiệm người dùng.',
      }];
    case 'CERTIFICATION':
      return [{
        id: `cert-${Date.now()}`,
        name: 'Tên chứng chỉ / Giải thưởng chuyên môn',
        year: '2024',
        issuer: 'Tổ chức cấp',
        url: '',
      }];
    case 'CUSTOM':
    default:
      return [{
        id: `custom-${Date.now()}`,
        name: 'Tiêu đề mục tùy chỉnh',
        title: 'Tiêu đề mục tùy chỉnh',
        year: '2024',
        description: 'Nội dung chi tiết cho mục này...',
      }];
  }
};

/**
 * Đồng bộ nội dung đã chỉnh sửa với useGuestCvStore để Bản in A4 luôn cập nhật ngay lập tức
 */
export const syncSectionWithGuestStore = (sectionType: SectionType, items: any[]) => {
  try {
    const store = useGuestCvStore.getState();
    const idx = store.sections.findIndex((s) => s.type === sectionType);
    if (idx !== -1) {
      store.updateSection(idx, { content: { items } });
    }
  } catch {
    // Ignore store sync error
  }
};
