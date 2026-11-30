import { AuthLayout } from '@/layouts/AuthLayout';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { LegacyInquiryRedirect, RegisterPage } from '@/pages/auth/RegisterPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { GuestRoute } from '@/routes/GuestRoute';
import { PATHS } from '@/routes/paths';
import { Navigate, type RouteObject } from 'react-router-dom';

export const authRoutes: RouteObject[] = [
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: PATHS.login, element: <LoginPage /> },
          { path: PATHS.forgotPassword, element: <ForgotPasswordPage /> },
          { path: '/auth', element: <Navigate to={PATHS.login} replace /> },
        ],
      },
    ],
  },
  { path: PATHS.register, element: <LegacyInquiryRedirect /> },
  { element: <AuthLayout wide />, children: [{ path: PATHS.inquiry, element: <RegisterPage /> }] },
  {
    element: <AuthLayout />,
    children: [
      { path: PATHS.resetPassword, element: <ResetPasswordPage /> },
      { path: PATHS.createPassword, element: <ResetPasswordPage setup /> },
    ],
  },
];
