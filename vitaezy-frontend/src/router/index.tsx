import React, { Suspense, lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '../shared/layouts/RootLayout';
import { StudioLayout } from '../shared/layouts/StudioLayout';
import { AuthLayout } from '../shared/layouts/AuthLayout';
import { AdminLayout } from '../shared/layouts/AdminLayout';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute';
import { AdminRoute } from '../features/admin/components/AdminRoute';
import { LoadingSpinner } from '../shared/ui/LoadingSpinner';

const PageLoader: React.FC = () => (
  <div className="h-full w-full min-h-[50vh] flex flex-col items-center justify-center py-16 gap-3">
    <LoadingSpinner size="lg" className="text-gray-900" />
  </div>
);

// Route-based Code Splitting with React.lazy
const HomePage = lazy(() => import('../pages/HomePage').then(m => ({ default: m.HomePage })));
const DashboardPage = lazy(() => import('../pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const LoginPage = lazy(() => import('../pages/LoginPage').then(m => ({ default: m.LoginPage })));
const CallbackPage = lazy(() => import('../pages/CallbackPage').then(m => ({ default: m.CallbackPage })));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));
const CvListPage = lazy(() => import('../pages/CvListPage').then(m => ({ default: m.CvListPage })));
const CvEditorPage = lazy(() => import('../pages/CvEditorPage').then(m => ({ default: m.CvEditorPage })));
const TemplateGalleryPage = lazy(() => import('../pages/TemplateGalleryPage').then(m => ({ default: m.TemplateGalleryPage })));
const PortfolioManagerPage = lazy(() => import('../pages/PortfolioManagerPage').then(m => ({ default: m.PortfolioManagerPage })));
const PortfolioEditorPage = lazy(() => import('../pages/PortfolioEditorPage').then(m => ({ default: m.PortfolioEditorPage })));
const PublicPortfolioPage = lazy(() => import('../pages/PublicPortfolioPage').then(m => ({ default: m.PublicPortfolioPage })));
const ExportHistoryPage = lazy(() => import('../pages/ExportHistoryPage').then(m => ({ default: m.ExportHistoryPage })));
const AdminUsersPage = lazy(() => import('../pages/AdminUsersPage').then(m => ({ default: m.AdminUsersPage })));

const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

const router = createBrowserRouter([
  // 1. Standard Web Application Pages (RootLayout with Floating Island Header & Footer)
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: withSuspense(HomePage),
      },
      {
        path: 'editor',
        element: withSuspense(HomePage),
      },
      {
        path: 'templates',
        element: withSuspense(TemplateGalleryPage),
      },
      {
        path: 'portfolios',
        element: withSuspense(PortfolioManagerPage),
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: 'dashboard',
            element: withSuspense(DashboardPage),
          },
          {
            path: 'cvs',
            element: withSuspense(CvListPage),
          },
          {
            path: 'exports',
            element: withSuspense(ExportHistoryPage),
          },
        ],
      },
    ],
  },
  // 2. Admin Governance Console (AdminLayout - dedicated to user & account management)
  {
    path: '/admin',
    element: <AdminRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: withSuspense(AdminUsersPage),
          },
          {
            path: 'users',
            element: withSuspense(AdminUsersPage),
          },
        ],
      },
    ],
  },
  // 2. Fullscreen Studio Editors (StudioLayout with zero website header/footer collisions)
  {
    element: <StudioLayout />,
    children: [
      {
        path: 'portfolios/studio',
        element: withSuspense(PortfolioEditorPage),
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: 'cvs/:cvId',
            element: withSuspense(CvEditorPage),
          },
          {
            path: 'cvs/:cvId/edit',
            element: withSuspense(CvEditorPage),
          },
          {
            path: 'portfolios/:portfolioId/edit',
            element: withSuspense(PortfolioEditorPage),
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
        element: withSuspense(LoginPage),
      },
    ],
  },
  {
    path: '/auth/callback',
    element: withSuspense(CallbackPage),
  },
  {
    path: '/p/:slug',
    element: withSuspense(PublicPortfolioPage),
  },
  {
    path: '*',
    element: withSuspense(NotFoundPage),
  },
]);

export default router;
