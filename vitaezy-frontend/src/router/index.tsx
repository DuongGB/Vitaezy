import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '../shared/layouts/RootLayout';
import { AuthLayout } from '../shared/layouts/AuthLayout';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute';
import { HomePage } from '../pages/HomePage';
import { DashboardPage } from '../pages/DashboardPage';
import { LoginPage } from '../pages/LoginPage';
import { CallbackPage } from '../pages/CallbackPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { CvListPage } from '../pages/CvListPage';
import { CvEditorPage } from '../pages/CvEditorPage';
import { TemplateGalleryPage } from '../pages/TemplateGalleryPage';
import { PortfolioManagerPage } from '../pages/PortfolioManagerPage';
import { PortfolioEditorPage } from '../pages/PortfolioEditorPage';
import { PublicPortfolioPage } from '../pages/PublicPortfolioPage';
import { ExportHistoryPage } from '../pages/ExportHistoryPage';
import { AdminRoute } from '../features/admin/components/AdminRoute';
import { AdminUsersPage } from '../pages/AdminUsersPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <HomePage />, // Công khai không cần login
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: 'dashboard',
            element: <DashboardPage />,
          },
          {
            path: 'cvs',
            element: <CvListPage />,
          },
          {
            path: 'cvs/:cvId/edit',
            element: <CvEditorPage />,
          },
          {
            path: 'templates',
            element: <TemplateGalleryPage />,
          },
          {
            path: 'portfolios',
            element: <PortfolioManagerPage />,
          },
          {
            path: 'portfolios/:portfolioId/edit',
            element: <PortfolioEditorPage />,
          },
          {
            path: 'exports',
            element: <ExportHistoryPage />,
          },
        ],
      },
      {
        element: <AdminRoute />,
        children: [
          {
            path: 'admin',
            element: <AdminUsersPage />,
          },
          {
            path: 'admin/users',
            element: <AdminUsersPage />,
          },
        ],
      },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
    ],
  },
  {
    path: '/auth/callback',
    element: <CallbackPage />,
  },
  {
    path: '/p/:slug',
    element: <PublicPortfolioPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

export default router;
