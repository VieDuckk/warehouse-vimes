export interface Product {
  id: number;
  code: string;
  name: string;
  unit: string;
  created_at?: string;
}

export interface Warehouse {
  id: number;
  code: string;
  name: string;
  location?: string | null;
  created_at?: string;
}

export interface Supplier {
  id: number;
  name: string;
  phone?: string | null;
  address?: string | null;
  created_at?: string;
}

export interface GoodsReceiptItemInput {
  product_id: number;
  quantity_document?: number;
  quantity_received: number;
  unit_price: number;
}

export interface GoodsReceiptItem {
  id?: number;
  receipt_id?: number;
  product_id: number;
  product_name?: string;
  product_code?: string;
  unit?: string;
  quantity_document: number;
  quantity_received: number;
  unit_price: number;
  amount: number;
}

export interface GoodsReceiptInput {
  receipt_no: string;
  receipt_date: string;
  supplier_id?: number | null;
  company_name?: string | null;
  department_name?: string | null;
  sender_name?: string | null;
  document_no?: string | null;
  document_date?: string | null;
  warehouse_id: number;
  location?: string | null;
  debit_account?: string | null;
  credit_account?: string | null;
  attached_document?: string | null;
  items: GoodsReceiptItemInput[];
}

export interface GoodsReceipt {
  id: number;
  receipt_no: string;
  receipt_date: string;
  supplier_id?: number | null;
  supplier_name?: string | null;
  company_name?: string | null;
  department_name?: string | null;
  sender_name?: string | null;
  document_no?: string | null;
  document_date?: string | null;
  warehouse_id: number;
  warehouse_name?: string | null;
  location?: string | null;
  debit_account?: string | null;
  credit_account?: string | null;
  total_amount: number;
  attached_document?: string | null;
  created_at: string;
  items?: GoodsReceiptItem[];
}

export interface InventoryItem {
  id: number;
  product_id: number;
  product_code: string;
  product_name: string;
  unit: string;
  warehouse_id: number;
  warehouse_name: string;
  quantity: number;
  updated_at: string;
}
