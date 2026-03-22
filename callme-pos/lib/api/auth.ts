import apiClient from './client';
import type {
  ApiResponse,
  AuthResponse,
  LoginCredentials,
  PinLoginCredentials,
  POSUser,
} from '@/types';

export async function login(credentials: LoginCredentials) {
  const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', credentials);
  return response.data;
}

export async function pinLogin(credentials: PinLoginCredentials) {
  const response = await apiClient.post<ApiResponse<AuthResponse>>(
    '/auth/pos-login',
    credentials,
  );
  return response.data;
}

export async function logout() {
  const response = await apiClient.post<ApiResponse<null>>('/auth/logout');
  return response.data;
}

export async function getMe() {
  const { data } = await apiClient.get<ApiResponse<POSUser>>('/auth/me');
  return data;
}
