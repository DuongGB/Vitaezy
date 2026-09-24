import React from 'react';
import { useTranslation } from 'react-i18next';
import { useExports } from '../features/export/hooks/useExports';
import { Download, FileText, FileCode, FileJson, Clock } from 'lucide-react';
import { ExportFormat } from '@/types';

export const ExportHistoryPage: React.FC = () => {
  const { t } = useTranslation();
  const { exports, isLoading } = useExports();

  const getFormatIcon = (format: ExportFormat) => {
    switch (format) {
      case 'PDF': return <FileText className="text-red-500 w-5 h-5" />;
      case 'HTML': return <FileCode className="text-blue-500 w-5 h-5" />;
      case 'JSON': return <FileJson className="text-yellow-500 w-5 h-5" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">{t('exportHistory.statusCompleted', 'Completed')}</span>;
      case 'FAILED':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">{t('exportHistory.statusFailed', 'Failed')}</span>;
      case 'PROCESSING':
      case 'PENDING':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 flex items-center gap-1">
            <Clock size={12} className="animate-spin" /> {t('exportHistory.statusProcessing', 'Processing...')}
          </span>
        );
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">{status}</span>;
    }
  };

  const formatSize = (bytes: number | null) => {
    if (!bytes) return '-';
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(2)} MB`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('exportHistory.title', 'Export History')}</h1>
          <p className="mt-1 text-sm text-gray-500">{t('exportHistory.subtitle', 'View and download your previously exported CVs.')}</p>
        </div>
      </div>

      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('exportHistory.colFormat', 'Format')}</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('exportHistory.colStatus', 'Status')}</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('exportHistory.colDate', 'Date')}</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('exportHistory.colSize', 'Size')}</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">{t('exportHistory.colActions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">{t('common.loading', 'Loading...')}</td>
                </tr>
              ) : exports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">{t('exportHistory.empty', 'No exports found.')}</td>
                </tr>
              ) : (
                exports.map((exp) => (
                  <tr key={exp.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {getFormatIcon(exp.format)}
                        <span className="font-medium text-gray-900">{exp.format}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(exp.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(exp.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatSize(exp.fileSizeBytes)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {exp.status === 'COMPLETED' && exp.fileUrl && (
                        <a
                          href={exp.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-900 bg-blue-50 px-3 py-1.5 rounded-md hover:bg-blue-100 transition-colors"
                        >
                          <Download size={16} /> {t('exportHistory.btnDownload', 'Download')}
                        </a>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
