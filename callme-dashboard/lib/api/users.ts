import apiClient, { ENDPOINTS } from './client';
import type { ApiResponse, PaginatedResponse, ApiListParams, User, Role, PermissionGroup } from '@/types';

export const userApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<User>>(ENDPOINTS.USERS, { params }).then((r) => r.data),

  getById: (id: number) =>
    apiClient.get<ApiResponse<User>>(`${ENDPOINTS.USERS}/${id}`).then((r) => r.data),

  create: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<User>>(ENDPOINTS.USERS, data).then((r) => r.data),

  update: (id: number, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<User>>(`${ENDPOINTS.USERS}/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.USERS}/${id}`).then((r) => r.data),
};

export const roleApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<Role>>(ENDPOINTS.ROLES, { params }).then((r) => r.data),

  getById: (id: number) =>
    apiClient.get<ApiResponse<Role>>(`${ENDPOINTS.ROLES}/${id}`).then((r) => r.data),

  create: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Role>>(ENDPOINTS.ROLES, data).then((r) => r.data),

  update: (id: number, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<Role>>(`${ENDPOINTS.ROLES}/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.ROLES}/${id}`).then((r) => r.data),
};

export const permissionApi = {
  groups: () =>
    apiClient.get<ApiResponse<PermissionGroup[]>>(ENDPOINTS.PERMISSIONS).then((r) => r.data),
};
