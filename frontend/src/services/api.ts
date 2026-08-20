import type {
  GoodsReceipt,
  GoodsReceiptInput,
  InventoryItem,
  Product,
  Supplier,
  Warehouse,
} from "../types";

const API_BASE_URL = "http://localhost:3000/api";

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  const data = await response.json();
  if (!response.ok || data.success === false) {
    throw new Error(data.message || data.error || "Lỗi kết nối máy chủ");
  }

  return data.data !== undefined ? data.data : data;
}

export const api = {
  // Products
  getProducts: () => fetchJson<Product[]>("/products"),
  createProduct: (data: { code: string; name: string; unit: string }) =>
    fetchJson<Product>("/products", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Warehouses
  getWarehouses: () => fetchJson<Warehouse[]>("/warehouses"),
  createWarehouse: (data: { code: string; name: string; location?: string }) =>
    fetchJson<Warehouse>("/warehouses", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Suppliers
  getSuppliers: () => fetchJson<Supplier[]>("/suppliers"),
  createSupplier: (data: { name: string; phone?: string; address?: string }) =>
    fetchJson<Supplier>("/suppliers", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Goods Receipts
  getGoodsReceipts: (params?: {
    search?: string;
    warehouse_id?: number;
    supplier_id?: number;
    from_date?: string;
    to_date?: string;
  }) => {
    const query = new URLSearchParams();
    if (params?.search) query.append("search", params.search);
    if (params?.warehouse_id) query.append("warehouse_id", String(params.warehouse_id));
    if (params?.supplier_id) query.append("supplier_id", String(params.supplier_id));
    if (params?.from_date) query.append("from_date", params.from_date);
    if (params?.to_date) query.append("to_date", params.to_date);

    const queryString = query.toString() ? `?${query.toString()}` : "";
    return fetchJson<{ data: GoodsReceipt[]; pagination: any }>(
      `/goods-receipts${queryString}`,
    );
  },

  getGoodsReceiptById: (id: number) =>
    fetchJson<GoodsReceipt>(`/goods-receipts/${id}`),

  createGoodsReceipt: (data: GoodsReceiptInput) =>
    fetchJson<GoodsReceipt>("/goods-receipts", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Inventory
  getInventory: (params?: { warehouse_id?: number; product_id?: number }) => {
    const query = new URLSearchParams();
    if (params?.warehouse_id) query.append("warehouse_id", String(params.warehouse_id));
    if (params?.product_id) query.append("product_id", String(params.product_id));

    const queryString = query.toString() ? `?${query.toString()}` : "";
    return fetchJson<InventoryItem[]>(`/inventory${queryString}`);
  },
};
