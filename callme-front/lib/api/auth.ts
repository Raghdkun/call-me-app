import { api } from './client';
import { ENDPOINTS } from '../constants';
import type { ApiResponse } from '@/types/api';
import type { AuthTokens, User, LoginRequest, RegisterRequest, ForgotPasswordRequest, ResetPasswordRequest } from '@/types/user';

export const authApi = {
  login: (data: LoginRequest) =>
    api.post<ApiResponse<AuthTokens>>(ENDPOINTS.LOGIN, data),

  register: (data: RegisterRequest) =>
    api.post<ApiResponse<AuthTokens>>(ENDPOINTS.REGISTER, data),

  logout: () =>
    api.post(ENDPOINTS.LOGOUT),

  refresh: (refreshToken: string) =>
    api.post<ApiResponse<AuthTokens>>(ENDPOINTS.REFRESH, { refresh_token: refreshToken }),

  forgotPassword: (data: ForgotPasswordRequest) =>
    api.post<ApiResponse<{ message: string }>>(ENDPOINTS.FORGOT_PASSWORD, data),

  resetPassword: (data: ResetPasswordRequest) =>
    api.post<ApiResponse<{ message: string }>>(ENDPOINTS.RESET_PASSWORD, data),

  verifyEmail: (token: string) =>
    api.post<ApiResponse<{ message: string }>>(ENDPOINTS.VERIFY_EMAIL, { token }),

  me: () =>
    api.get<ApiResponse<User>>(ENDPOINTS.ME),
};
