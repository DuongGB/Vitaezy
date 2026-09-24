import { SectionType } from '../../../types';

export type ProfessionType = 'TECH' | 'CREATIVE' | 'BUSINESS' | 'ACADEMIC';

export interface ProfessionMeta {
  id: ProfessionType;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
    bgBadge: string;
    borderAccent: string;
  };
}

export const PROFESSIONS: Record<ProfessionType, ProfessionMeta> = {
  TECH: {
    id: 'TECH',
    title: 'Công nghệ & Kỹ thuật',
    subtitle: 'Developers, Cloud Architects, AI Engineers & Data Scientists',
    description: 'Tập trung vào Tech Stack, Dự án GitHub, Kiến trúc hệ thống và Kỹ năng giải quyết bài toán phức tạp.',
    badge: 'Code & Architecture Focus',
    colorScheme: {
      primary: '#2563eb', // Blue-600
      secondary: '#1e293b', // Slate-800
      accent: '#06b6d4', // Cyan-500
      bgBadge: 'bg-blue-50 text-blue-700 border-blue-200',
      borderAccent: 'border-blue-500',
    },
  },
  CREATIVE: {
    id: 'CREATIVE',
    title: 'Thiết kế & Sáng tạo',
    subtitle: 'UI/UX Designers, Art Directors, Content & Visual Creators',
    description: 'Bố cục đậm chất thẩm mỹ, visual-heavy, trình bày Portfolio hình ảnh, case study và triết lý thiết kế.',
    badge: 'Visual Showcase & Typography',
    colorScheme: {
      primary: '#db2777', // Pink-600
      secondary: '#4c1d95', // Violet-900
      accent: '#f59e0b', // Amber-500
      bgBadge: 'bg-pink-50 text-pink-700 border-pink-200',
      borderAccent: 'border-pink-500',
    },
  },
  BUSINESS: {
    id: 'BUSINESS',
    title: 'Kinh doanh & Quản lý',
    subtitle: 'Product Managers, Financial Analysts, Marketing & HR Leaders',
    description: 'Chuẩn ATS doanh nghiệp, nhấn mạnh chỉ số tăng trưởng định lượng (STAR), KPIs và tác động chiến lược.',
    badge: 'ATS-Friendly & Impact Metrics',
    colorScheme: {
      primary: '#0f766e', // Teal-700
      secondary: '#0f172a', // Slate-900
      accent: '#0284c7', // Sky-600
      bgBadge: 'bg-teal-50 text-teal-700 border-teal-200',
      borderAccent: 'border-teal-600',
    },
  },
  ACADEMIC: {
    id: 'ACADEMIC',
    title: 'Học thuật & Nghiên cứu',
    subtitle: 'Professors, Postdoc Researchers, Lecturers & Scientists',
    description: 'Cấu trúc hàn lâm trang trọng, danh sách công trình xuất bản (Publications), học vị, hội thảo và đề tài khoa học.',
    badge: 'Research & Publications',
    colorScheme: {
      primary: '#4338ca', // Indigo-700
      secondary: '#1e1b4b', // Indigo-950
      accent: '#b45309', // Amber-700
      bgBadge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      borderAccent: 'border-indigo-600',
    },
  },
};

export interface PresetSection {
  id?: string;
  type: SectionType;
  title: string;
  orderIndex: number;
  content: Record<string, any>;
  column?: 'left' | 'right';
  isUserPinned?: boolean;
}

export interface IndustryPresetData {
  title: string;
  targetPosition: string;
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    summary: string;
    website?: string;
    github?: string;
    linkedin?: string;
  };
  sections: PresetSection[];
}

export const INDUSTRY_PRESETS: Record<ProfessionType, IndustryPresetData> = {
  TECH: {
    title: 'Senior Full-Stack Engineer CV',
    targetPosition: 'Senior Full-Stack Engineer / Technical Lead',
    personalInfo: {
      fullName: 'Nguyễn Văn Toàn',
      email: 'toan.nguyen.dev@vitaezy.io',
      phone: '+84 987 654 321',
      location: 'Hà Nội, Việt Nam (Open to Remote)',
      summary: 'Kỹ sư phần mềm 6+ năm kinh nghiệm thiết kế kiến trúc Modular Monolith và Microservices quy mô lớn. Thành thạo Java Spring Boot 3, React TypeScript, PostgreSQL JSONB, tối ưu hóa hiệu năng hệ thống chịu tải 50,000+ RPS.',
      website: 'https://toannguyen.dev',
      github: 'https://github.com/toannguyen-tech',
      linkedin: 'https://linkedin.com/in/toan-nguyen-se',
    },
    sections: [
      {
        type: 'EXPERIENCE',
        title: 'Kinh nghiệm làm việc',
        orderIndex: 0,
        content: {
          items: [
            {
              id: 'exp-tech-1',
              role: 'Lead Backend Engineer',
              company: 'VNPAY Financial Technology',
              duration: '2022 - Hiện tại',
              description: 'Chỉ đạo kỹ thuật kiến trúc cổng thanh toán Core Gateway xử lý hơn 5 triệu giao dịch/ngày.\n• Tái cấu trúc monolith sang event-driven architecture với Kafka, giảm 45% p99 latency.\n• Thiết lập CI/CD pipeline tự động với Kubernetes và Docker, đẩy nhanh chu kỳ phát hành gấp 3 lần.',
            },
            {
              id: 'exp-tech-2',
              role: 'Senior Software Engineer',
              company: 'FPT Software Global',
              duration: '2019 - 2022',
              description: 'Phát triển nền tảng SaaS E-Commerce phục vụ khách hàng thị trường Nhật Bản.\n• Tối ưu hóa truy vấn PostgreSQL và chiến lược Redis caching, cải thiện 60% thời gian phản hồi API.\n• Mentor 8 junior/mid-level engineers tuân thủ Clean Architecture và TDD.',
            },
          ],
        },
      },
      {
        type: 'SKILL',
        title: 'Kỹ năng chuyên môn',
        orderIndex: 1,
        content: {
          items: [
            {
              id: 'sk-1',
              name: 'Backend',
              category: 'Backend',
              description: 'Java, Spring Boot, Spring MVC, Spring Data JPA, Spring Security, RESTful APIs, OAuth2',
              level: 'Expert',
            },
            {
              id: 'sk-2',
              name: 'Frontend',
              category: 'Frontend',
              description: 'ReactJS, JavaScript, HTML, CSS, i18n, Chart.js',
              level: 'Advanced',
            },
            {
              id: 'sk-3',
              name: 'AI & Machine Learning',
              category: 'AI & Machine Learning',
              description: 'AI API Integration, Gemini AI, AI-powered Analysis, Recommendation Systems',
              level: 'Advanced',
            },
            {
              id: 'sk-4',
              name: 'Database',
              category: 'Database',
              description: 'MySQL/MariaDB, PostgreSQL, MongoDB, SQL Server',
              level: 'Expert',
            },
            {
              id: 'sk-5',
              name: 'System & Integration',
              category: 'System & Integration',
              description: 'Redis, WebSocket, RabbitMQ, Apache Kafka',
              level: 'Advanced',
            },
            {
              id: 'sk-6',
              name: 'Cloud & DevOps',
              category: 'Cloud & DevOps',
              description: 'AWS S3, EC2, AWS CloudWatch, Docker, Git, GitHub/GitLab',
              level: 'Advanced',
            },
            {
              id: 'sk-7',
              name: 'Monitoring & Tools',
              category: 'Monitoring & Tools',
              description: 'Prometheus, Grafana, Postman, DBeaver, MySQL Workbench, MongoDB Compass, IntelliJ IDEA, Antigravity',
              level: 'Advanced',
            },
          ],
        },
      },
      {
        type: 'PROJECT',
        title: 'Dự án tiêu biểu',
        orderIndex: 2,
        content: {
          items: [
            {
              id: 'proj-tech-1',
              title: 'Vitaezy CV & Portfolio Engine',
              role: 'Creator & Lead Architect',
              link: 'https://github.com/vitaezy/core-engine',
              description: 'Nền tảng sinh CV và Portfolio đa ngành nghề với Spring Boot 3, Spring AI và Playwright PDF renderer. Đạt 1,200+ GitHub stars.',
            },
            {
              id: 'proj-tech-2',
              title: 'High-Throughput Rate Limiter SDK',
              role: 'Open-source Contributor',
              link: 'https://github.com/vitaezy/rate-limiter-redis',
              description: 'Thư viện sliding window token bucket thuật toán phân tán dựa trên Redis Lua scripts, zero race-conditions.',
            },
          ],
        },
      },
      {
        type: 'EDUCATION',
        title: 'Học vấn',
        orderIndex: 3,
        content: {
          items: [
            {
              id: 'edu-tech-1',
              degree: 'Cử nhân Khoa học Máy tính',
              institution: 'Đại học Bách Khoa Hà Nội',
              year: '2015 - 2019',
              score: 'GPA: 3.6/4.0 - Tốt nghiệp Loại Giỏi',
            },
          ],
        },
      },
    ],
  },

  CREATIVE: {
    title: 'Lead UI/UX & Product Designer Portfolio CV',
    targetPosition: 'Senior UI/UX Designer / Product Design Lead',
    personalInfo: {
      fullName: 'Trần Minh Hằng',
      email: 'hang.tran.design@vitaezy.io',
      phone: '+84 912 345 678',
      location: 'TP. Hồ Chí Minh, Việt Nam',
      summary: 'Product Designer 5+ năm kinh nghiệm kiến tạo trải nghiệm người dùng tinh tế cho các sản phẩm Fintech, Edtech và Web3. Đam mê thiết kế hệ thống Design System hoàn chỉnh, micro-interactions và tối ưu chỉ số chuyển đổi (CRO).',
      website: 'https://hangtran.design',
      linkedin: 'https://linkedin.com/in/hang-tran-design',
    },
    sections: [
      {
        type: 'EXPERIENCE',
        title: 'Kinh nghiệm làm việc',
        orderIndex: 0,
        content: {
          items: [
            {
              id: 'exp-cr-1',
              role: 'Lead Product Designer',
              company: 'MoMo Payment Experience',
              duration: '2022 - Hiện tại',
              description: 'Chủ trì thiết kế luồng chuyển tiền và thanh toán hóa đơn với hơn 10 triệu active users hàng tháng.\n• Tái thiết kế onboarding flow giúp tăng tỷ lệ hoàn thành hồ sơ từ 68% lên 89%.\n• Xây dựng Design System quy chuẩn 250+ components trên Figma, đồng bộ mã nguồn với đội Front-end.',
            },
            {
              id: 'exp-cr-2',
              role: 'Senior UI/UX Designer',
              company: 'Garena Studio',
              duration: '2020 - 2022',
              description: 'Thiết kế giao diện sự kiện và cổng nạp thẻ người chơi toàn khu vực Đông Nam Á.\n• Thực hiện các bài kiểm tra A/B testing nâng cao chỉ số gắn kết của người dùng thêm 22%.',
            },
          ],
        },
      },
      {
        type: 'PROJECT',
        title: 'Portfolio & Case Studies',
        orderIndex: 1,
        content: {
          items: [
            {
              id: 'proj-cr-1',
              title: 'FinSavvy - Quản lý tài chính cá nhân thế hệ GenZ',
              role: 'End-to-End Product Designer',
              link: 'https://behance.net/hangtran/finsavvy',
              description: 'Nghiên cứu hành vi người dùng, wireframing, interactive prototyping và kiểm thử usability với 40 testers. Được vinh danh trên Behance UI Interaction Curated Gallery.',
            },
            {
              id: 'proj-cr-2',
              title: 'EcoMarket - Nền tảng Nông sản Xanh Trực tuyến',
              role: 'Brand & Visual Designer',
              link: 'https://dribbble.com/shots/ecomarket',
              description: 'Xây dựng bộ nhận diện thương hiệu hoàn chỉnh, phong cách minh họa visual ấm áp và thiết kế app di động đạt giải Red Dot Design Concept.',
            },
          ],
        },
      },
      {
        type: 'SKILL',
        title: 'Kỹ năng thiết kế & Công cụ',
        orderIndex: 2,
        content: {
          items: [
            {
              id: 'sk-cr-1',
              name: 'UI/UX Design & Design Systems',
              category: 'UI/UX Design & Design Systems',
              description: '• Figma, Tokens Studio, Component Libraries, Interactive Prototyping\n• Wireframing, User Flow, Information Architecture, Accessibility (WCAG 2.1)',
              level: 'Expert',
            },
            {
              id: 'sk-cr-2',
              name: 'User Research & Testing',
              category: 'User Research & Testing',
              description: '• Phỏng vấn người dùng, Usability Testing, A/B Testing, Heuristic Evaluation\n• Phân tích chỉ số trải nghiệm người dùng (SUS, CES, Task Completion Rate)',
              level: 'Advanced',
            },
            {
              id: 'sk-cr-3',
              name: 'Visual & Motion Tools',
              category: 'Visual & Motion Tools',
              description: '• Adobe Illustrator, Photoshop, After Effects, Framer, Principle\n• Hiểu biết nền tảng HTML5/CSS3 và Tailwind CSS hỗ trợ phối hợp cùng Frontend',
              level: 'Advanced',
            },
          ],
        },
      },
      {
        type: 'EDUCATION',
        title: 'Học vấn & Chứng chỉ',
        orderIndex: 3,
        content: {
          items: [
            {
              id: 'edu-cr-1',
              degree: 'Cử nhân Thiết kế Đồ họa & Tương tác',
              institution: 'Đại học Kiến Trúc TP.HCM',
              year: '2016 - 2020',
              score: 'Thủ khoa đồ án tốt nghiệp ngành Thiết kế Đồ họa',
            },
          ],
        },
      },
    ],
  },

  BUSINESS: {
    title: 'Senior Product Manager & Business Strategist CV',
    targetPosition: 'Senior Product Manager / Head of Product',
    personalInfo: {
      fullName: 'Lê Hoàng Dũng',
      email: 'dung.le.pm@vitaezy.io',
      phone: '+84 903 112 233',
      location: 'Hà Nội, Việt Nam',
      summary: 'Product Manager 7+ năm kinh nghiệm tăng trưởng sản phẩm công nghệ B2B & B2C. Khả năng kết nối chặt chẽ giữa mục tiêu kinh doanh, trải nghiệm khách hàng và năng lực công nghệ. Từng dẫn dắt các sản phẩm mang lại doanh thu ARR > 4.5M USD.',
      website: 'https://dungproduct.substack.com',
      linkedin: 'https://linkedin.com/in/dung-le-product',
    },
    sections: [
      {
        type: 'EXPERIENCE',
        title: 'Kinh nghiệm quản lý & Tác động kinh doanh',
        orderIndex: 0,
        content: {
          items: [
            {
              id: 'exp-bus-1',
              role: 'Senior Product Manager',
              company: 'Base.vn Enterprise Solutions',
              duration: '2021 - Hiện tại',
              description: 'Quản lý roadmap dòng sản phẩm quản trị nhân sự và OKRs phục vụ hơn 8,000 doanh nghiệp vừa và lớn.\n• Tăng chỉ số Retention Rate tháng từ 82% lên 94% thông qua tính năng tự động hóa báo cáo AI.\n• Đạt mức tăng trưởng 135% ARR chỉ sau 18 tháng triển khai chiến lược PLG (Product-Led Growth).',
            },
            {
              id: 'exp-bus-2',
              role: 'Growth Product Manager',
              company: 'Tiki Corporation',
              duration: '2018 - 2021',
              description: 'Tối ưu hóa phễu thanh toán (Checkout Funnel) và trải nghiệm tìm kiếm đề xuất sản phẩm.\n• Giảm tỷ lệ bỏ rơi giỏ hàng 18.5%, tăng doanh thu GMV thêm xấp xỉ 2.2 triệu USD trong chiến dịch Q4.',
            },
          ],
        },
      },
      {
        type: 'SKILL',
        title: 'Năng lực cốt lõi',
        orderIndex: 1,
        content: {
          items: [
            {
              id: 'sk-b-1',
              name: 'Chiến lược Sản phẩm & Tăng trưởng',
              category: 'Chiến lược Sản phẩm & Tăng trưởng',
              description: '• Product-Led Growth (PLG), Unit Economics, Go-To-Market (GTM) Strategy\n• Phân tích thị trường, định vị giá trị sản phẩm (Value Proposition), Định giá chiến lược',
              level: 'Expert',
            },
            {
              id: 'sk-b-2',
              name: 'Phân tích Dữ liệu & Ra quyết định',
              category: 'Phân tích Dữ liệu & Ra quyết định',
              description: '• SQL dữ liệu phức tạp, Mixpanel, Amplitude, Google Analytics 4, Tableau\n• Thiết kế và phân tích thử nghiệm A/B Testing, Cohort Analysis, Funnel Optimization',
              level: 'Advanced',
            },
            {
              id: 'sk-b-3',
              name: 'Vận hành Agile & Lãnh đạo',
              category: 'Vận hành Agile & Lãnh đạo',
              description: '• Quản trị Agile/Scrum, Jira, Confluence, Roadmapping đa chức năng\n• Thúc đẩy phối hợp liên phòng ban (Engineering, Design, Marketing, Sales, C-Level)',
              level: 'Expert',
            },
          ],
        },
      },
      {
        type: 'EDUCATION',
        title: 'Học vấn & Bằng cấp',
        orderIndex: 2,
        content: {
          items: [
            {
              id: 'edu-b-1',
              degree: 'Thạc sĩ Quản trị Kinh doanh (MBA)',
              institution: 'Đại học Kinh tế Quốc dân (NEU)',
              year: '2019 - 2021',
              score: 'Học bổng Xuất sắc toàn khóa',
            },
            {
              id: 'edu-b-2',
              degree: 'Cử nhân Tài chính Doanh nghiệp',
              institution: 'Đại học Ngoại Thương Hà Nội (FTU)',
              year: '2014 - 2018',
              score: 'GPA: 3.75/4.0',
            },
          ],
        },
      },
      {
        type: 'CERTIFICATION',
        title: 'Chứng chỉ chuyên nghiệp',
        orderIndex: 3,
        content: {
          items: [
            { id: 'cert-1', name: 'Certified Scrum Product Owner (CSPO) - Scrum Alliance', year: '2022' },
            { id: 'cert-2', name: 'Reforge Advanced Product Strategy', year: '2023' },
          ],
        },
      },
    ],
  },

  ACADEMIC: {
    title: 'Postdoctoral Research Fellow & Lecturer Curriculum Vitae',
    targetPosition: 'Assistant Professor / Postdoctoral Research Fellow in AI & Bioengineering',
    personalInfo: {
      fullName: 'TS. Phạm Quang Huy',
      email: 'huy.pham@vinuni.edu.vn',
      phone: '+84 945 678 901',
      location: 'Hà Nội, Việt Nam',
      summary: 'Tiến sĩ Khoa học Máy tính chuyên sâu về Deep Learning ứng dụng trong Y sinh học và Xử lý Ngôn ngữ Tự nhiên. Tác giả của hơn 15 bài báo ISI/Scopus (Q1/Q2) với hơn 680 trích dẫn (h-index: 12). Giảng viên và cố vấn hướng dẫn 10+ đồ án nghiên cứu khoa học sinh viên.',
      website: 'https://scholar.google.com/citations?user=huypham',
      linkedin: 'https://linkedin.com/in/dr-quang-huy-pham',
    },
    sections: [
      {
        type: 'EDUCATION',
        title: 'Học vị & Học hàm',
        orderIndex: 0,
        content: {
          items: [
            {
              id: 'edu-ac-1',
              degree: 'Tiến sĩ Khoa học Máy tính (Ph.D. in Computer Science)',
              institution: 'National University of Singapore (NUS)',
              year: '2017 - 2021',
              score: 'Luận án Xuất sắc: "Graph Neural Networks for Drug Discovery and Bio-molecular Representation"',
            },
            {
              id: 'edu-ac-2',
              degree: 'Cử nhân Kỹ thuật Phần mềm (Danh dự)',
              institution: 'Đại học Quốc Gia Hà Nội (VNU-UET)',
              year: '2013 - 2017',
              score: 'Thủ khoa tốt nghiệp toàn khóa (Valedictorian)',
            },
          ],
        },
      },
      {
        type: 'CUSTOM',
        title: 'Công trình khoa học xuất bản (Selected Publications)',
        orderIndex: 1,
        content: {
          items: [
            {
              id: 'pub-1',
              title: 'Huy Q. Pham, et al. "Self-Supervised Contrastive Learning on Molecular Graphs." IEEE Transactions on Pattern Analysis and Machine Intelligence (TPAMI, Q1, IF: 24.3), 2023.',
            },
            {
              id: 'pub-2',
              title: 'Huy Q. Pham, et al. "Large Language Models in Clinical Decision Support: A Comprehensive Benchmark." Nature Digital Medicine, 2022.',
            },
            {
              id: 'pub-3',
              title: 'Huy Q. Pham and T. Tanaka. "Attention-driven Multi-modal fusion for Early Alzheimer Detection." NeurIPS 2021 Spotlight Presentation.',
            },
          ],
        },
      },
      {
        type: 'EXPERIENCE',
        title: 'Kinh nghiệm giảng dạy & Nghiên cứu',
        orderIndex: 2,
        content: {
          items: [
            {
              id: 'exp-ac-1',
              role: 'Giảng viên & Trưởng nhóm Nghiên cứu AI y tế',
              company: 'Viện Khoa học Máy tính - VinUniversity',
              duration: '2022 - Hiện tại',
              description: 'Giảng dạy các học phần "Học sâu nâng cao" và "Cấu trúc dữ liệu & Giải thuật". Chủ trì đề tài nghiên cứu cấp Nhà nước tài trợ 2.5 tỷ VNĐ về AI chẩn đoán hình ảnh.',
            },
            {
              id: 'exp-ac-2',
              role: 'Postdoctoral Research Associate',
              company: 'A*STAR Institute for Infocomm Research (Singapore)',
              duration: '2021 - 2022',
              description: 'Hợp tác phát triển thuật toán trích xuất thực thể y sinh từ bệnh án điện tử với Bệnh viện Đa khoa Singapore.',
            },
          ],
        },
      },
      {
        type: 'CERTIFICATION',
        title: 'Giải thưởng & Học bổng danh giá',
        orderIndex: 3,
        content: {
          items: [
            { id: 'aw-1', name: 'Giải thưởng Quả Cầu Vàng Khoa học Công nghệ Việt Nam 2023' },
            { id: 'aw-2', name: 'NUS President Graduate Fellowship (Học bổng toàn phần Tiến sĩ) 2017 - 2021' },
          ],
        },
      },
    ],
  },
};
