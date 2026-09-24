import { Outlet } from 'react-router-dom';

export const AuthLayout = () => {
  return (
    <main className="min-h-[100dvh] bg-[#FBFBFA] text-[#111111] antialiased selection:bg-[#111111] selection:text-white flex flex-col">
      <Outlet />
    </main>
  );
};

