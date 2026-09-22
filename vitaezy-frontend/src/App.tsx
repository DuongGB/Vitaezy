import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'sonner';
import router from './router';
import { queryClient } from './shared/api/queryClient';
import { restoreAuthSession } from './features/auth/hooks/useAuth';

// Restore session from HttpOnly cookie on app load (except when OAuth code exchange is pending)
if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/auth/callback')) {
  restoreAuthSession();
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors closeButton expand={false} duration={3500} />
    </QueryClientProvider>
  );
}

export default App;
