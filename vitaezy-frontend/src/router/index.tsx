import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '../shared/layouts/RootLayout';
import { AuthLayout } from '../shared/layouts/AuthLayout';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { CallbackPage } from '../pages/CallbackPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { CvListPage } from '../pages/CvListPage';
import { CvEditorPage } from '../pages/CvEditorPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        element: <ProtectedRoute />,
        children: [
          {
            index: true,
            element: <HomePage />,
          },
          {
            path: 'cvs',
            element: <CvListPage />,
          },
          {
            path: 'cvs/:cvId/edit',
            element: <CvEditorPage />,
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
    path: '*',
    element: <NotFoundPage />,
  },
]);

export default router;
