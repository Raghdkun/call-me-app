import apiClient, { ENDPOINTS } from './client';
import type { ApiResponse, PaginatedResponse, ApiListParams, InventoryItem, StockMovement } from '@/types';

export const inventoryApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<InventoryItem>>(ENDPOINTS.INVENTORY, { params }).then((r) => r.data),

  adjust: (id: number, data: { adjustment: number; reason: string; notes?: string }) =>
    apiClient.post(`${ENDPOINTS.INVENTORY}/${id}/adjust`, data).then((r) => r.data),

  movements: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<StockMovement>>(ENDPOINTS.INVENTORY_MOVEMENTS, { params }).then((r) => r.data),
};
