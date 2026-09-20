import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useTemplates } from '../features/portfolio/hooks/useTemplates';
import { Template, TemplateCategory } from '@/types';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { Button } from '@/shared/ui/Button';
import { CreatePortfolioModal } from '../features/portfolio/components/CreatePortfolioModal';

export const TemplateGalleryPage: React.FC = () => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory | ''>('');
  const [selectedTemplateForCreate, setSelectedTemplateForCreate] = useState<string | null>(null);
  const { data: templates, isLoading } = useTemplates(selectedCategory || undefined);

  const categories: { label: string; value: TemplateCategory | '' }[] = [
    { label: t('templates.all', 'Tất cả'), value: '' },
    { label: t('templates.tech', 'Công nghệ'), value: 'TECH' },
    { label: t('templates.creative', 'Sáng tạo'), value: 'CREATIVE' },
    { label: t('templates.business', 'Kinh doanh'), value: 'BUSINESS' },
    { label: t('templates.academic', 'Học thuật'), value: 'ACADEMIC' },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold mb-2">{t('templates.title', 'Thư viện Mẫu CV & Portfolio')}</h1>
        <p className="text-gray-600">{t('templates.subtitle', 'Tuyển tập các phong cách thiết kế định hình theo 4 nhóm ngành nghề tiêu biểu')}</p>
      </div>

      <div className="flex justify-center mb-8 gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setSelectedCategory(cat.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === cat.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates?.map((template: Template) => (
            <div key={template.id} className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
              <div className="h-48 bg-gray-100 relative group">
                {template.thumbnailUrl ? (
                  <img src={template.thumbnailUrl} alt={template.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No Preview Available
                  </div>
                )}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-opacity flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <Button variant="secondary" className="mr-2">{t('templates.btnPreview', 'Xem trước')}</Button>
                </div>
              </div>
              <div className="p-4 flex-grow flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-gray-900">{template.name}</h3>
                  <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                    {template.category}
                  </span>
                </div>
                <p className="text-gray-600 text-sm flex-grow mb-4">{template.description}</p>
                <div className="pt-3 border-t border-gray-100 flex justify-end">
                  <Button 
                    size="sm" 
                    onClick={() => {
                      if (!isAuthenticated) {
                        navigate('/login');
                        return;
                      }
                      setSelectedTemplateForCreate(template.id);
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
                  >
                    Dùng mẫu này tạo Portfolio
                  </Button>
                </div>
              </div>
            </div>
          ))}
          {templates?.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-500">
              No templates found in this category.
            </div>
          )}
        </div>
      )}

      <CreatePortfolioModal
        isOpen={!!selectedTemplateForCreate}
        onClose={() => setSelectedTemplateForCreate(null)}
        defaultTemplateId={selectedTemplateForCreate || ''}
      />
    </div>
  );
};
