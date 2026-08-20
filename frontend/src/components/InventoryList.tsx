import { useState } from "react";
import { Package, RefreshCw, Search } from "lucide-react";
import { useInventory, useWarehouses } from "../hooks/queries";
import {
  Badge,
  Button,
  EmptyState,
  Panel,
  SectionHeader,
  Spinner,
  Alert,
  inputCls,
  selectCls,
} from "./ui";

export function InventoryList() {
  const [selectedWarehouse, setSelectedWarehouse] = useState<number | "">("");
  const [search, setSearch] = useState("");

  const { data: warehouses = [] } = useWarehouses();
  const { data: inventory = [], isLoading, error, refetch } = useInventory({
    warehouse_id: selectedWarehouse ? Number(selectedWarehouse) : undefined,
  });

  const filtered = inventory.filter((item) => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      item.product_code?.toLowerCase().includes(term) ||
      item.product_name?.toLowerCase().includes(term) ||
      item.warehouse_name?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Theo dõi Tồn kho"
        subtitle="Số lượng dược phẩm và vật tư y tế tồn thực tế tại các kho"
        actions={
          <Button
            variant="ghost"
            size="sm"
            icon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={() => refetch()}
          >
            Cập nhật
          </Button>
        }
      />

      {error && <Alert variant="error">{(error as any)?.message || "Lỗi tải dữ liệu tồn kho"}</Alert>}

      {/* Filter bar */}
      <Panel>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm mã, tên vật tư, kho..."
              className={inputCls + " pl-8"}
            />
          </div>
          <div className="w-full sm:w-56">
            <select
              value={selectedWarehouse}
              onChange={(e) => setSelectedWarehouse(e.target.value ? Number(e.target.value) : "")}
              className={selectCls}
            >
              <option value="">Tất cả kho</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
        </div>
      </Panel>

      {/* Data table */}
      <Panel padding={false}>
        {isLoading ? (
          <Spinner className="py-16" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Package className="w-6 h-6" />}
            title="Không có dữ liệu tồn kho"
            description="Chưa có dữ liệu tồn kho phù hợp với bộ lọc hiện tại."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    <th className="py-3 px-4 text-center w-12">#</th>
                    <th className="py-3 px-4 text-left w-28">Mã vật tư</th>
                    <th className="py-3 px-4 text-left">Tên dược phẩm / VTYT</th>
                    <th className="py-3 px-4 text-center w-16">ĐVT</th>
                    <th className="py-3 px-4 text-left">Kho</th>
                    <th className="py-3 px-4 text-right w-28">Số lượng tồn</th>
                    <th className="py-3 px-4 text-right w-36">Cập nhật cuối</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map((item, idx) => (
                    <tr key={item.id ?? idx} className="hover:bg-gray-50 transition-colors">
                      <td className="py-2.5 px-4 text-center text-xs text-gray-400">{idx + 1}</td>
                      <td className="py-2.5 px-4 font-mono text-xs font-semibold text-blue-700">
                        {item.product_code}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-gray-900">{item.product_name}</td>
                      <td className="py-2.5 px-4 text-center text-gray-600 text-xs">{item.unit}</td>
                      <td className="py-2.5 px-4 text-gray-700">{item.warehouse_name}</td>
                      <td className="py-2.5 px-4 text-right">
                        <span
                          className={`font-mono font-bold text-base ${
                            Number(item.quantity) < 10 ? "text-red-600" : "text-gray-900"
                          }`}
                        >
                          {Number(item.quantity).toLocaleString("vi-VN")}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right text-xs text-gray-500">
                        {new Date(item.updated_at).toLocaleString("vi-VN", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between px-4 py-2.5 border-t border-gray-200 bg-gray-50 rounded-b-md">
              <span className="text-xs text-gray-500">{filtered.length} mặt hàng</span>
              {filtered.some((i) => Number(i.quantity) < 10) && (
                <Badge variant="red">Có mặt hàng sắp hết</Badge>
              )}
            </div>
          </>
        )}
      </Panel>
    </div>
  );
}
