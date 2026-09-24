import { PresetSection } from './industryPresets';
import { PersonalInfo } from '../hooks/useGuestCvStore';

export interface CvTranslationEntry {
  vi: string;
  en: string;
}

// COMPREHENSIVE BI-DIRECTIONAL TRANSLATION DICTIONARY FOR CV CONTENT
export const CV_CONTENT_TRANSLATIONS: CvTranslationEntry[] = [
  // --- TITLES & HEADERS ---
  { vi: 'Kỹ năng chuyên môn', en: 'Technical Skills' },
  { vi: 'Kinh nghiệm làm việc', en: 'Work Experience' },
  { vi: 'Học vấn & Bằng cấp', en: 'Education' },
  { vi: 'Dự án tiêu biểu', en: 'Featured Projects' },
  { vi: 'Chứng chỉ chuyên môn', en: 'Certifications & Honors' },
  { vi: 'Chứng chỉ & Giải thưởng', en: 'Certifications & Awards' },
  { vi: 'Khối tùy chỉnh', en: 'Custom Section' },
  { vi: 'Mục tùy chỉnh', en: 'Custom Section' },
  { vi: 'Mục tùy chỉnh mới', en: 'New Custom Item' },
  { vi: 'Công trình & Giải thưởng', en: 'Publications & Honors' },
  { vi: 'Năng lực cốt lõi', en: 'Core Competencies' },
  { vi: 'Kỹ năng thiết kế & Công cụ', en: 'Design Skills & Tools' },
  { vi: 'Thông tin bổ sung', en: 'Additional Information' },
  { vi: 'Kinh nghiệm quản lý & Tác động kinh doanh', en: 'Management Experience & Business Impact' },
  { vi: 'Kinh nghiệm giảng dạy & Nghiên cứu', en: 'Teaching & Research Experience' },
  { vi: 'Giải thưởng & Học bổng danh giá', en: 'Honors & Prestigious Awards' },
  { vi: 'Portfolio & Case Studies', en: 'Portfolio & Case Studies' },

  // --- TARGET POSITIONS ---
  {
    vi: 'Senior Full-Stack Engineer / Technical Lead',
    en: 'Senior Full-Stack Engineer / Technical Lead'
  },
  {
    vi: 'Kỹ sư Full-Stack Cao cấp / Trưởng nhóm Kỹ thuật',
    en: 'Senior Full-Stack Engineer / Technical Lead'
  },
  {
    vi: 'Lead Product Designer / UX Architect',
    en: 'Lead Product Designer / UX Architect'
  },
  {
    vi: 'Trưởng nhóm Thiết kế Sản phẩm / Kiến trúc sư UX',
    en: 'Lead Product Designer / UX Architect'
  },
  {
    vi: 'Principal Product Manager / Head of Product',
    en: 'Principal Product Manager / Head of Product'
  },
  {
    vi: 'Giám đốc Sản phẩm Cao cấp / Trưởng bộ phận Sản phẩm',
    en: 'Principal Product Manager / Head of Product'
  },
  {
    vi: 'Ph.D. Senior AI Research Scientist / University Lecturer',
    en: 'Ph.D. Senior AI Research Scientist / University Lecturer'
  },
  {
    vi: 'Tiến sĩ - Nhà nghiên cứu AI Cao cấp / Giảng viên Đại học',
    en: 'Ph.D. Senior AI Research Scientist / University Lecturer'
  },

  // --- LOCATIONS ---
  {
    vi: 'Hà Nội, Việt Nam (Open to Remote)',
    en: 'Hanoi, Vietnam (Open to Remote)'
  },
  {
    vi: 'Hà Nội, Việt Nam (Làm việc từ xa / Remote)',
    en: 'Hanoi, Vietnam (Open to Remote)'
  },
  {
    vi: 'TP. Hồ Chí Minh, Việt Nam (Hybrid / Onsite)',
    en: 'Ho Chi Minh City, Vietnam (Hybrid / Onsite)'
  },
  {
    vi: 'Hà Nội, Việt Nam & Tokyo, Japan',
    en: 'Hanoi, Vietnam & Tokyo, Japan'
  },

  // --- TIME & DURATIONS ---
  { vi: '2022 - Hiện tại', en: '2022 - Present' },
  { vi: '2023 - Hiện tại', en: '2023 - Present' },
  { vi: '2021 - Hiện tại', en: '2021 - Present' },
  { vi: '2020 - Hiện tại', en: '2020 - Present' },
  { vi: 'Hiện tại', en: 'Present' },

  // --- SUMMARIES ---
  {
    vi: 'Kỹ sư phần mềm 6+ năm kinh nghiệm thiết kế kiến trúc Modular Monolith và Microservices quy mô lớn. Thành thạo Java Spring Boot 3, React TypeScript, PostgreSQL JSONB, tối ưu hóa hiệu năng hệ thống chịu tải 50,000+ RPS.',
    en: 'Software Engineer with 6+ years of experience architecting large-scale Modular Monolith and Microservices. Proficient in Java Spring Boot 3, React TypeScript, PostgreSQL JSONB, optimizing system performance for 50,000+ RPS.'
  },
  {
    vi: 'Product Designer với 5+ năm kiến tạo trải nghiệm người dùng số cho hơn 10 triệu người dùng FinTech & E-commerce. Chuyên sâu về Data-informed Design, Design System đa nền tảng và tối ưu hóa tỷ lệ chuyển đổi (CRO).',
    en: 'Product Designer with 5+ years crafting digital experiences for 10M+ users across FinTech & E-commerce. Specializing in Data-informed Design, cross-platform Design Systems, and Conversion Rate Optimization (CRO).'
  },
  {
    vi: 'Chuyên gia Quản lý Sản phẩm với 7+ năm kinh nghiệm dẫn dắt các sản phẩm B2B SaaS và FinTech từ giai đoạn 0-to-1 đến giai đoạn tăng trưởng quy mô (scale-up). Đã tạo ra hơn 15 triệu USD doanh thu tích lũy ARR.',
    en: 'Product Management Professional with 7+ years of experience leading B2B SaaS and FinTech products from 0-to-1 to scale-up stages. Delivered over $15M cumulative ARR revenue.'
  },
  {
    vi: 'Tiến sĩ Khoa học Máy tính từ Đại học Tokyo với 15+ công trình công bố trên các hội nghị top-tier (NeurIPS, ICML, CVPR, KDD). Chuyên gia về Học sâu biểu diễn (Graph Deep Learning) và AI trong y tế.',
    en: 'Ph.D. in Computer Science from The University of Tokyo with 15+ publications in top-tier venues (NeurIPS, ICML, CVPR, KDD). Specialist in Graph Deep Learning and Biomedical AI.'
  },

  // --- SKILL CATEGORIES & ITEMS (MATCHING USER IMAGE PRECISELY) ---
  { vi: 'Backend', en: 'Backend' },
  { vi: 'Frontend', en: 'Frontend' },
  { vi: 'Trí tuệ nhân tạo (AI & ML)', en: 'AI & Machine Learning' },
  { vi: 'AI & Machine Learning', en: 'AI & Machine Learning' },
  { vi: 'Cơ sở dữ liệu', en: 'Database' },
  { vi: 'Database', en: 'Database' },
  { vi: 'Hệ thống & Tích hợp', en: 'System & Integration' },
  { vi: 'System & Integration', en: 'System & Integration' },
  { vi: 'Điện toán đám mây & DevOps', en: 'Cloud & DevOps' },
  { vi: 'Cloud & DevOps', en: 'Cloud & DevOps' },
  { vi: 'Giám sát & Công cụ', en: 'Monitoring & Tools' },
  { vi: 'Monitoring & Tools', en: 'Monitoring & Tools' },
  { vi: 'Backend & Kiến trúc hệ thống', en: 'Backend & Architecture' },
  { vi: 'Frontend & UI Engineering', en: 'Frontend & UI Engineering' },
  { vi: 'UI/UX Design & Design Systems', en: 'UI/UX Design & Design Systems' },
  { vi: 'User Research & Testing', en: 'User Research & Testing' },
  { vi: 'Visual & Motion Tools', en: 'Visual & Motion Tools' },
  { vi: 'Chiến lược Sản phẩm & Tăng trưởng', en: 'Product Strategy & Growth' },
  { vi: 'Phân tích Dữ liệu & Ra quyết định', en: 'Data Analytics & Decisions' },
  { vi: 'Vận hành Agile & Lãnh đạo', en: 'Agile Operations & Leadership' },

  // --- SKILL DESCRIPTIONS ---
  {
    vi: 'Tích hợp AI API, Gemini AI, Phân tích dữ liệu tự động, Hệ thống gợi ý',
    en: 'AI API Integration, Gemini AI, AI-powered Analysis, Recommendation Systems'
  },
  {
    vi: 'AI API Integration, Gemini AI, AI-powered Analysis, Recommendation Systems',
    en: 'AI API Integration, Gemini AI, AI-powered Analysis, Recommendation Systems'
  },
  {
    vi: 'Java, Spring Boot, Spring MVC, Spring Data JPA, Spring Security, RESTful APIs, OAuth2',
    en: 'Java, Spring Boot, Spring MVC, Spring Data JPA, Spring Security, RESTful APIs, OAuth2'
  },
  {
    vi: 'ReactJS, JavaScript, HTML, CSS, i18n, Chart.js',
    en: 'ReactJS, JavaScript, HTML, CSS, i18n, Chart.js'
  },
  {
    vi: 'MySQL/MariaDB, PostgreSQL, MongoDB, SQL Server',
    en: 'MySQL/MariaDB, PostgreSQL, MongoDB, SQL Server'
  },
  {
    vi: 'Redis, WebSocket, RabbitMQ, Apache Kafka',
    en: 'Redis, WebSocket, RabbitMQ, Apache Kafka'
  },
  {
    vi: 'AWS S3, EC2, AWS CloudWatch, Docker, Git, GitHub/GitLab',
    en: 'AWS S3, EC2, AWS CloudWatch, Docker, Git, GitHub/GitLab'
  },
  {
    vi: 'Prometheus, Grafana, Postman, DBeaver, MySQL Workbench, MongoDB Compass, IntelliJ IDEA, Antigravity',
    en: 'Prometheus, Grafana, Postman, DBeaver, MySQL Workbench, MongoDB Compass, IntelliJ IDEA, Antigravity'
  },

  // --- EXPERIENCE ROLES & DESCRIPTIONS ---
  { vi: 'Lead Backend Engineer', en: 'Lead Backend Engineer' },
  { vi: 'Trưởng nhóm Kỹ sư Backend', en: 'Lead Backend Engineer' },
  { vi: 'Senior Software Engineer', en: 'Senior Software Engineer' },
  { vi: 'Kỹ sư Phần mềm Cao cấp', en: 'Senior Software Engineer' },
  { vi: 'Lead Product Designer', en: 'Lead Product Designer' },
  { vi: 'Trưởng nhóm Thiết kế Sản phẩm', en: 'Lead Product Designer' },
  { vi: 'Senior UI/UX Designer', en: 'Senior UI/UX Designer' },
  { vi: 'Chuyên viên Thiết kế UI/UX Cao cấp', en: 'Senior UI/UX Designer' },
  { vi: 'Senior Product Manager', en: 'Senior Product Manager' },
  { vi: 'Giám đốc Sản phẩm Cao cấp', en: 'Senior Product Manager' },
  { vi: 'Growth Product Manager', en: 'Growth Product Manager' },
  { vi: 'Quản lý Sản phẩm Tăng trưởng', en: 'Growth Product Manager' },
  {
    vi: 'Chỉ đạo kỹ thuật kiến trúc cổng thanh toán Core Gateway xử lý hơn 5 triệu giao dịch/ngày.\n• Tái cấu trúc monolith sang event-driven architecture với Kafka, giảm 45% p99 latency.\n• Thiết lập CI/CD pipeline tự động với Kubernetes và Docker, đẩy nhanh chu kỳ phát hành gấp 3 lần.',
    en: 'Directed core payment gateway architecture processing 5M+ daily transactions.\n• Refactored monolith to event-driven architecture with Kafka, reducing p99 latency by 45%.\n• Built automated CI/CD pipeline with Kubernetes and Docker, accelerating release cycle 3x.'
  },
  {
    vi: 'Phát triển nền tảng SaaS E-Commerce phục vụ khách hàng thị trường Nhật Bản.\n• Tối ưu hóa truy vấn PostgreSQL và chiến lược Redis caching, cải thiện 60% thời gian phản hồi API.\n• Mentor 8 junior/mid-level engineers tuân thủ Clean Architecture và TDD.',
    en: 'Developed SaaS E-Commerce platform serving Japanese enterprise clients.\n• Optimized PostgreSQL queries and Redis caching, improving API response time by 60%.\n• Mentored 8 junior/mid engineers adhering to Clean Architecture and TDD.'
  },

  // --- EDUCATION ---
  { vi: 'Kỹ sư Khoa học Máy tính', en: 'B.S. in Computer Science' },
  { vi: 'B.S. in Computer Science', en: 'B.S. in Computer Science' },
  { vi: 'Đại học Bách Khoa Hà Nội', en: 'Hanoi University of Science and Technology (HUST)' },
  { vi: 'Hanoi University of Science and Technology (HUST)', en: 'Hanoi University of Science and Technology (HUST)' },
  { vi: 'Tốt nghiệp loại Giỏi (GPA: 3.65/4.0)', en: 'Graduated with Honors (GPA: 3.65/4.0)' },
  { vi: 'Graduated with Honors (GPA: 3.65/4.0)', en: 'Graduated with Honors (GPA: 3.65/4.0)' },
  { vi: 'Cử nhân Thiết kế Đồ họa & Tương tác', en: 'B.A. in Graphic & Interactive Design' },
  { vi: 'Đại học Mỹ thuật Công nghiệp Hà Nội', en: 'Hanoi University of Industrial Fine Arts' },
  { vi: 'Thạc sĩ Quản trị Kinh doanh (MBA)', en: 'Master of Business Administration (MBA)' },
  { vi: 'Đại học Kinh tế Quốc dân (NEU)', en: 'National Economics University (NEU)' },
  { vi: 'Cử nhân Tài chính Doanh nghiệp', en: 'B.A. in Corporate Finance' },
  { vi: 'Đại học Ngoại Thương Hà Nội (FTU)', en: 'Foreign Trade University (FTU)' },
  { vi: 'Học bổng Xuất sắc toàn khóa', en: 'Full Academic Excellence Scholarship' },
  { vi: 'Tiến sĩ Khoa học Máy tính (Chuyên ngành AI y sinh)', en: 'Ph.D. in Computer Science (Biomedical AI)' },
  { vi: 'Đại học Tokyo (UTokyo, Nhật Bản)', en: 'The University of Tokyo (UTokyo, Japan)' },

  // --- PROJECTS ---
  { vi: 'Vitaezy CV & Portfolio Engine', en: 'Vitaezy CV & Portfolio Engine' },
  { vi: 'Hệ thống Công cụ CV & Portfolio Vitaezy', en: 'Vitaezy CV & Portfolio Engine' },
  { vi: 'Creator & Lead Architect', en: 'Creator & Lead Architect' },
  { vi: 'Tác giả & Kiến trúc sư trưởng', en: 'Creator & Lead Architect' },
  {
    vi: 'Phát triển nền tảng tạo CV & Portfolio chuẩn ATS. Ứng dụng Spring AI trích xuất dữ liệu tự động và kiến trúc tối ưu hiệu năng xuất PDF.',
    en: 'Architected an ATS-friendly CV & Portfolio builder. Integrated Spring AI for resume parsing and high-performance PDF rendering engine.'
  },
  {
    vi: 'Xây dựng kiến trúc Modular Monolith trên Spring Boot 3 & React TypeScript. Đạt hiệu năng render PDF dưới 800ms, hỗ trợ hơn 10,000 người dùng hoạt động hàng tháng.',
    en: 'Built Modular Monolith on Spring Boot 3 & React TypeScript. Achieved sub-800ms PDF rendering, serving 10,000+ monthly active users.'
  },

  // --- CERTIFICATIONS ---
  {
    vi: 'Chứng chỉ Kiến trúc sư giải pháp AWS (AWS Certified Solutions Architect - Associate)',
    en: 'AWS Certified Solutions Architect - Associate'
  },
  {
    vi: 'AWS Certified Solutions Architect - Associate',
    en: 'AWS Certified Solutions Architect - Associate'
  },
  {
    vi: 'Chuyên gia Lập trình viên Oracle Java (OCP Java SE 17 Developer)',
    en: 'Oracle Certified Professional: Java SE 17 Developer'
  },
  {
    vi: 'Oracle Certified Professional: Java SE 17 Developer',
    en: 'Oracle Certified Professional: Java SE 17 Developer'
  }
];

// Helper to translate any individual text string between 'vi' and 'en'
export function translateText(text: string | undefined, targetLang: 'vi' | 'en'): string {
  if (!text || typeof text !== 'string') return text || '';
  const trimmed = text.trim();
  if (!trimmed) return text;

  // Direct match in translation table
  const match = CV_CONTENT_TRANSLATIONS.find((entry) => 
    entry.vi.trim().toLowerCase() === trimmed.toLowerCase() || 
    entry.en.trim().toLowerCase() === trimmed.toLowerCase()
  );

  if (match) {
    return match[targetLang];
  }

  return text;
}

// Function to translate the entire CV content state seamlessly
export function translateCvData(
  targetPosition: string,
  personalInfo: PersonalInfo,
  sections: PresetSection[],
  targetLang: 'vi' | 'en'
): {
  targetPosition: string;
  personalInfo: PersonalInfo;
  sections: PresetSection[];
} {
  // 1. Translate Target Position
  const translatedTarget = translateText(targetPosition, targetLang);

  // 2. Translate Personal Info
  const translatedPersonalInfo: PersonalInfo = {
    ...personalInfo,
    summary: translateText(personalInfo.summary, targetLang),
    location: translateText(personalInfo.location, targetLang),
  };

  // 3. Translate All Sections & Internal Items
  const translatedSections: PresetSection[] = sections.map((sec) => {
    const translatedTitle = translateText(sec.title, targetLang);
    const rawItems = (sec.content as any)?.items;

    if (Array.isArray(rawItems)) {
      const translatedItems = rawItems.map((item: any) => {
        const newItem = { ...item };

        if (newItem.role) newItem.role = translateText(newItem.role, targetLang);
        if (newItem.company) newItem.company = translateText(newItem.company, targetLang);
        if (newItem.duration) newItem.duration = translateText(newItem.duration, targetLang);
        if (newItem.description) newItem.description = translateText(newItem.description, targetLang);
        if (newItem.category) newItem.category = translateText(newItem.category, targetLang);
        if (newItem.name) newItem.name = translateText(newItem.name, targetLang);
        if (newItem.degree) newItem.degree = translateText(newItem.degree, targetLang);
        if (newItem.institution) newItem.institution = translateText(newItem.institution, targetLang);
        if (newItem.score) newItem.score = translateText(newItem.score, targetLang);
        if (newItem.title) newItem.title = translateText(newItem.title, targetLang);

        return newItem;
      });

      return {
        ...sec,
        title: translatedTitle,
        content: {
          ...sec.content,
          items: translatedItems,
        },
      };
    }

    return {
      ...sec,
      title: translatedTitle,
    };
  });

  return {
    targetPosition: translatedTarget,
    personalInfo: translatedPersonalInfo,
    sections: translatedSections,
  };
}
