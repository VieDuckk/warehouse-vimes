import React, { useState } from "react";
import { Search, Eye, FileText, Plus } from "lucide-react";
import { useGoodsReceipts, useWarehouses, useSuppliers } from "../hooks/queries";
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  Panel,
  SectionHeader,
  Spinner,
  inputCls,
  selectCls,
} from "./ui";

interface GoodsReceiptListProps {
  onSelectReceipt: (id: number) => void;
  onCreateNew: () => void;
}

export function GoodsReceiptList({ onSelectReceipt, onCreateNew }: GoodsReceiptListProps) {
  const [search, setSearch] = useState("");
  const [warehouseId, setWarehouseId] = useState<number | "">("");
  const [supplierId, setSupplierId] = useState<number | "">("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Applied filters (submitted)
  const [appliedFilters, setAppliedFilters] = useState<{
    search?: string;
    warehouse_id?: number;
    supplier_id?: number;
    from_date?: string;
    to_date?: string;
  }>({});

  const { data: warehouses = [] } = useWarehouses();
  const { data: suppliers = [] } = useSuppliers();
  const { data: receiptsData, isLoading, error } = useGoodsReceipts(appliedFilters);

  const receipts = receiptsData?.data || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedFilters({
      search: search || undefined,
      warehouse_id: warehouseId ? Number(warehouseId) : undefined,
      supplier_id: supplierId ? Number(supplierId) : undefined,
      from_date: fromDate || undefined,
      to_date: toDate || undefined,
    });
  };

  const handleReset = () => {
    setSearch("");
    setWarehouseId("");
    setSupplierId("");
    setFromDate("");
    setToDate("");
    setAppliedFilters({});
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Danh sách Phiếu Nhập Kho"
        subtitle="Tra cứu và xem chi tiết phiếu nhập kho dược phẩm, vật tư y tế"
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-3.5 h-3.5" />}
            onClick={onCreateNew}
          >
            Tạo phiếu mới
          </Button>
        }
      />

      {error && <Alert variant="error">{(error as any)?.message || "Lỗi tải dữ liệu"}</Alert>}

      {/* ── Filter panel ────────────────────────────────────────────────────── */}
      <Panel>
        <form onSubmit={handleSubmit} className="space-y-3">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Tìm kiếm & Lọc</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Search */}
            <div className="lg:col-span-2 relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Số phiếu, người giao, chứng từ..."
                className={inputCls + " pl-8"}
              />
            </div>

            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value ? Number(e.target.value) : "")}
              className={selectCls}
            >
              <option value="">Tất cả kho</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>

            <select
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value ? Number(e.target.value) : "")}
              className={selectCls}
            >
              <option value="">Tất cả NCC</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>

            <div className="flex items-center gap-1.5">
              <label className="text-xs text-gray-500 whitespace-nowrap">Từ ngày</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="flex items-center gap-1.5">
              <label className="text-xs text-gray-500 whitespace-nowrap">Đến ngày</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="flex items-center gap-2 justify-end lg:col-span-2">
              <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
                Xóa bộ lọc
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Áp dụng
              </Button>
            </div>
          </div>
        </form>
      </Panel>

      {/* ── Data table ──────────────────────────────────────────────────────── */}
      <Panel padding={false}>
        {isLoading ? (
          <Spinner className="py-16" />
        ) : receipts.length === 0 ? (
          <EmptyState
            icon={<FileText className="w-6 h-6" />}
            title="Không tìm thấy phiếu nhập kho"
            description="Thay đổi bộ lọc hoặc tạo phiếu nhập kho mới."
            action={
              <Button variant="primary" size="sm" icon={<Plus className="w-3.5 h-3.5" />} onClick={onCreateNew}>
                Tạo phiếu mới
              </Button>
            }
          />
        ) : (
          <>
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    <th className="py-3 px-4 text-left">Số phiếu</th>
                    <th className="py-3 px-4 text-left">Ngày nhập</th>
                    <th className="py-3 px-4 text-left">Người giao hàng</th>
                    <th className="py-3 px-4 text-left">Chứng từ gốc</th>
                    <th className="py-3 px-4 text-left">Kho nhập</th>
                    <th className="py-3 px-4 text-right">Tổng tiền</th>
                    <th className="py-3 px-4 text-center w-24"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {receipts.map((r) => {
                    const wh = warehouses.find((w) => w.id === r.warehouse_id);
                    const rDate = new Date(r.receipt_date).toLocaleDateString("vi-VN");

                    return (
                      <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4">
                          <span className="font-mono font-semibold text-blue-700 text-xs">
                            {r.receipt_no}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-600 text-xs">{rDate}</td>
                        <td className="py-3 px-4 text-gray-800 font-medium">
                          {r.sender_name || <span className="text-gray-400">—</span>}
                        </td>
                        <td className="py-3 px-4">
                          {r.document_no ? (
                            <span className="font-mono text-xs text-gray-600">{r.document_no}</span>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {wh?.name || `Kho #${r.warehouse_id}`}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-gray-900">
                          {Number(r.total_amount).toLocaleString("vi-VN")}
                          <span className="text-xs font-normal text-gray-400 ml-0.5">đ</span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={<Eye className="w-3.5 h-3.5" />}
                            onClick={() => onSelectReceipt(r.id)}
                          >
                            Xem & In
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Table footer */}
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-gray-200 bg-gray-50 rounded-b-md">
              <span className="text-xs text-gray-500">
                {receipts.length} phiếu nhập kho
              </span>
              <Badge variant="blue">{receipts.length} kết quả</Badge>
            </div>
          </>
        )}
      </Panel>
    </div>
  );
}
