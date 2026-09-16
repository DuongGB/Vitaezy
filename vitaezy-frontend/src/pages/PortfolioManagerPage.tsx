import React, { useState } from 'react';
import { usePortfolios, useUpdatePortfolio, useDeletePortfolio } from '../features/portfolio/hooks/usePortfolio';
import { Button } from '@/shared/ui/Button';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { Portfolio } from '@/types';
import { CreatePortfolioModal } from '../features/portfolio/components/CreatePortfolioModal';
import { ThemeCustomizer } from '../features/portfolio/components/ThemeCustomizer';

export const PortfolioManagerPage: React.FC = () => {
  const { data: portfolios, isLoading } = usePortfolios();
  const updatePortfolio = useUpdatePortfolio();
  const deletePortfolio = useDeletePortfolio();
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingPortfolioId, setEditingPortfolioId] = useState<string | null>(null);

  const handleTogglePublic = (portfolio: Portfolio) => {
    updatePortfolio.mutate({
      id: portfolio.id,
      data: { isPublic: !portfolio.isPublic }
    });
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this portfolio?')) {
      deletePortfolio.mutate(id);
    }
  };

  const handleCopyLink = (slug: string) => {
    const url = `${window.location.origin}/p/${slug}`;
    navigator.clipboard.writeText(url);
    alert('Link copied to clipboard!');
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Portfolios</h1>
          <p className="text-gray-600">Manage your published portfolios</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          Create Portfolio
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="space-y-6">
          {portfolios?.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
              <p className="text-gray-500 mb-4">You don't have any portfolios yet.</p>
              <Button onClick={() => setIsCreateModalOpen(true)} variant="outline">
                Create your first portfolio
              </Button>
            </div>
          ) : (
            portfolios?.map((portfolio: Portfolio) => (
              <div key={portfolio.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-1">
                      {portfolio.cvTitle} <span className="text-gray-400 font-normal text-sm">({portfolio.templateName})</span>
                    </h2>
                    <div className="flex items-center gap-3 text-sm">
                      <a 
                        href={`/p/${portfolio.slug}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline flex items-center gap-1"
                      >
                        vitaezy.com/p/{portfolio.slug}
                      </a>
                      <span className="text-gray-300">|</span>
                      <span className="text-gray-500">{portfolio.viewCount} views</span>
                      <span className="text-gray-300">|</span>
                      <span className="text-gray-500">Created: {new Date(portfolio.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleTogglePublic(portfolio)}
                      className={`px-3 py-1 text-xs font-medium rounded-full ${portfolio.isPublic ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}
                    >
                      {portfolio.isPublic ? 'Public' : 'Private'}
                    </button>
                    <Button variant="outline" size="sm" onClick={() => handleCopyLink(portfolio.slug)}>
                      Copy Link
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setEditingPortfolioId(editingPortfolioId === portfolio.id ? null : portfolio.id)}
                    >
                      {editingPortfolioId === portfolio.id ? 'Close Theme' : 'Edit Theme'}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(portfolio.id)} className="text-red-600 border-red-200 hover:bg-red-50">
                      Delete
                    </Button>
                  </div>
                </div>

                {editingPortfolioId === portfolio.id && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <ThemeCustomizer 
                      themeConfig={portfolio.themeConfig}
                      onChange={(newConfig) => {
                        updatePortfolio.mutate({
                          id: portfolio.id,
                          data: { themeConfig: newConfig }
                        });
                      }}
                    />
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      <CreatePortfolioModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
      />
    </div>
  );
};
