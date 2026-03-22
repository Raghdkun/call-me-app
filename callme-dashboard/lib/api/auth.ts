import { authClient, ENDPOINTS } from './client';
import type { ApiResponse, AuthTokens, User, LoginRequest } from '@/types';

export const authApi = {
  login: (data: LoginRequest) =>
    authClient.post<ApiResponse<AuthTokens>>(ENDPOINTS.LOGIN, data).then((r) => r.data),

  me: () =>
    authClient.get<ApiResponse<User>>(ENDPOINTS.ME).then((r) => r.data),

  logout: () =>
    authClient.post(ENDPOINTS.LOGOUT).then((r) => r.data),

  refresh: (refreshToken: string) =>
    authClient.post<ApiResponse<AuthTokens>>(ENDPOINTS.REFRESH, { refresh_token: refreshToken }).then((r) => r.data),
};
