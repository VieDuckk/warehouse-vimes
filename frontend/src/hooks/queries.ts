import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../services/api";
import type { GoodsReceiptInput } from "../types";

// Query Keys
export const QUERY_KEYS = {
  products: ["products"],
  warehouses: ["warehouses"],
  suppliers: ["suppliers"],
  goodsReceipts: (params?: any) => ["goods-receipts", params],
  goodsReceiptDetail: (id: number) => ["goods-receipt", id],
  inventory: (params?: any) => ["inventory", params],
};

// Master Data Hooks
export const useProducts = () => {
  return useQuery({
    queryKey: QUERY_KEYS.products,
    queryFn: api.getProducts,
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.products });
    },
  });
};

export const useWarehouses = () => {
  return useQuery({
    queryKey: QUERY_KEYS.warehouses,
    queryFn: api.getWarehouses,
  });
};

export const useCreateWarehouse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createWarehouse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.warehouses });
    },
  });
};

export const useSuppliers = () => {
  return useQuery({
    queryKey: QUERY_KEYS.suppliers,
    queryFn: api.getSuppliers,
  });
};

export const useCreateSupplier = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createSupplier,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.suppliers });
    },
  });
};

// Goods Receipt Hooks
export const useGoodsReceipts = (params?: {
  search?: string;
  warehouse_id?: number;
  supplier_id?: number;
  from_date?: string;
  to_date?: string;
}) => {
  return useQuery({
    queryKey: QUERY_KEYS.goodsReceipts(params),
    queryFn: () => api.getGoodsReceipts(params),
  });
};

export const useGoodsReceiptDetail = (id: number) => {
  return useQuery({
    queryKey: QUERY_KEYS.goodsReceiptDetail(id),
    queryFn: () => api.getGoodsReceiptById(id),
    enabled: !!id && id > 0,
  });
};

export const useCreateGoodsReceipt = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: GoodsReceiptInput) => api.createGoodsReceipt(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goods-receipts"] });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
    },
  });
};

// Inventory Hooks
export const useInventory = (params?: { warehouse_id?: number; product_id?: number }) => {
  return useQuery({
    queryKey: QUERY_KEYS.inventory(params),
    queryFn: () => api.getInventory(params),
  });
};
