import React, { useState } from "react";
import { Plus, Package, Warehouse as WarehouseIcon, Truck } from "lucide-react";
import {
  useProducts,
  useCreateProduct,
  useWarehouses,
  useCreateWarehouse,
  useSuppliers,
  useCreateSupplier,
} from "../hooks/queries";
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  FormField,
  Panel,
  SectionHeader,
  inputCls,
  Divider,
} from "./ui";

type SubTab = "products" | "warehouses" | "suppliers";

const subTabs: { id: SubTab; label: string; icon: React.ReactNode }[] = [
  { id: "products", label: "Vật tư & Dược phẩm", icon: <Package className="w-3.5 h-3.5" /> },
  { id: "warehouses", label: "Kho y tế", icon: <WarehouseIcon className="w-3.5 h-3.5" /> },
  { id: "suppliers", label: "Nhà cung cấp", icon: <Truck className="w-3.5 h-3.5" /> },
];

export function MasterData() {
  const [activeTab, setActiveTab] = useState<SubTab>("products");

  const { data: products = [] } = useProducts();
  const { data: warehouses = [] } = useWarehouses();
  const { data: suppliers = [] } = useSuppliers();

  const counts: Record<SubTab, number> = {
    products: products.length,
    warehouses: warehouses.length,
    suppliers: suppliers.length,
  };

  const createProdMutation = useCreateProduct();
  const createWhMutation = useCreateWarehouse();
  const createSupMutation = useCreateSupplier();

  // Form state – products
  const [prodCode, setProdCode] = useState("");
  const [prodName, setProdName] = useState("");
  const [prodUnit, setProdUnit] = useState("Hộp");

  // Form state – warehouse
  const [whCode, setWhCode] = useState("");
  const [whName, setWhName] = useState("");
  const [whLocation, setWhLocation] = useState("");

  // Form state – supplier
  const [supName, setSupName] = useState("");
  const [supPhone, setSupPhone] = useState("");
  const [supAddress, setSupAddress] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const clearFeedback = () => { setError(null); setSuccessMsg(null); };

  // ── Submit handlers ─────────────────────────────────────────────────────
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    createProdMutation.mutate(
      { code: prodCode, name: prodName, unit: prodUnit },
      {
        onSuccess: () => {
          setSuccessMsg("Thêm dược phẩm / vật tư y tế thành công.");
          setProdCode(""); setProdName("");
        },
        onError: (err: any) => setError(err.message || "Lỗi thêm sản phẩm"),
      }
    );
  };

  const handleAddWarehouse = (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    createWhMutation.mutate(
      { code: whCode, name: whName, location: whLocation },
      {
        onSuccess: () => {
          setSuccessMsg("Thêm kho y tế thành công.");
          setWhCode(""); setWhName(""); setWhLocation("");
        },
        onError: (err: any) => setError(err.message || "Lỗi thêm kho"),
      }
    );
  };

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    createSupMutation.mutate(
      { name: supName, phone: supPhone, address: supAddress },
      {
        onSuccess: () => {
          setSuccessMsg("Thêm nhà cung cấp thành công.");
          setSupName(""); setSupPhone(""); setSupAddress("");
        },
        onError: (err: any) => setError(err.message || "Lỗi thêm nhà cung cấp"),
      }
    );
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Quản lý Danh mục"
        subtitle="Vật tư y tế, kho dược và nhà cung cấp"
      />

      {/* Feedback */}
      {error && <Alert variant="error">{error}</Alert>}
      {successMsg && <Alert variant="success">{successMsg}</Alert>}

      {/* Sub-tab navigation */}
      <div className="flex items-stretch border border-gray-200 rounded-md bg-white overflow-hidden w-fit">
        {subTabs.map((tab, i) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); clearFeedback(); }}
              className={`
                flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors duration-100 focus:outline-none
                ${i > 0 ? "border-l border-gray-200" : ""}
                ${isActive
                  ? "bg-blue-700 text-white"
                  : "text-gray-600 hover:bg-gray-50"
                }
              `}
            >
              {tab.icon}
              {tab.label}
              <Badge variant={isActive ? "gray" : "default"} className={isActive ? "bg-blue-800/60 text-white border-transparent" : ""}>
                {counts[tab.id]}
              </Badge>
            </button>
          );
        })}
      </div>

      {/* ── Products ─────────────────────────────────────────────────────────── */}
      {activeTab === "products" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Add form */}
          <Panel>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Thêm mới</p>
            <form onSubmit={handleAddProduct} className="space-y-3.5">
              <FormField label="Mã vật tư / thuốc" required>
                <input
                  className={inputCls + " font-mono"}
                  required
                  value={prodCode}
                  onChange={(e) => setProdCode(e.target.value)}
                  placeholder="THUOC001"
                />
              </FormField>
              <FormField label="Tên dược phẩm / VTYT" required>
                <input
                  className={inputCls}
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="Paracetamol 500mg"
                />
              </FormField>
              <FormField label="Đơn vị tính" required>
                <input
                  className={inputCls}
                  required
                  value={prodUnit}
                  onChange={(e) => setProdUnit(e.target.value)}
                  placeholder="Hộp, Vỉ, Chai..."
                />
              </FormField>
              <Divider />
              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={createProdMutation.isPending}
                icon={<Plus className="w-3.5 h-3.5" />}
                className="w-full justify-center"
              >
                Thêm vào danh mục
              </Button>
            </form>
          </Panel>

          {/* List */}
          <Panel padding={false} className="lg:col-span-2">
            <div className="px-5 py-3 border-b border-gray-200">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Danh sách ({products.length})
              </p>
            </div>
            {products.length === 0 ? (
              <EmptyState icon={<Package className="w-5 h-5" />} title="Chưa có vật tư nào" />
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wide border-b border-gray-200">
                    <th className="py-2.5 px-4 text-left w-28">Mã vật tư</th>
                    <th className="py-2.5 px-4 text-left">Tên dược phẩm / VTYT</th>
                    <th className="py-2.5 px-4 text-center w-16">ĐVT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-2.5 px-4 font-mono text-xs font-semibold text-blue-700">{p.code}</td>
                      <td className="py-2.5 px-4 text-gray-900 font-medium">{p.name}</td>
                      <td className="py-2.5 px-4 text-center text-gray-600 text-xs">{p.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>
        </div>
      )}

      {/* ── Warehouses ────────────────────────────────────────────────────────── */}
      {activeTab === "warehouses" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Panel>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Thêm mới</p>
            <form onSubmit={handleAddWarehouse} className="space-y-3.5">
              <FormField label="Mã kho" required>
                <input
                  className={inputCls + " font-mono"}
                  required
                  value={whCode}
                  onChange={(e) => setWhCode(e.target.value)}
                  placeholder="KHO-DUOC-01"
                />
              </FormField>
              <FormField label="Tên kho y tế" required>
                <input
                  className={inputCls}
                  required
                  value={whName}
                  onChange={(e) => setWhName(e.target.value)}
                  placeholder="Kho Dược Trung Tâm"
                />
              </FormField>
              <FormField label="Địa điểm">
                <input
                  className={inputCls}
                  value={whLocation}
                  onChange={(e) => setWhLocation(e.target.value)}
                  placeholder="Tầng 1, Tòa A"
                />
              </FormField>
              <Divider />
              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={createWhMutation.isPending}
                icon={<Plus className="w-3.5 h-3.5" />}
                className="w-full justify-center"
              >
                Thêm kho mới
              </Button>
            </form>
          </Panel>

          <Panel padding={false} className="lg:col-span-2">
            <div className="px-5 py-3 border-b border-gray-200">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Danh sách ({warehouses.length})
              </p>
            </div>
            {warehouses.length === 0 ? (
              <EmptyState icon={<WarehouseIcon className="w-5 h-5" />} title="Chưa có kho nào" />
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wide border-b border-gray-200">
                    <th className="py-2.5 px-4 text-left w-28">Mã kho</th>
                    <th className="py-2.5 px-4 text-left">Tên kho y tế</th>
                    <th className="py-2.5 px-4 text-left">Địa điểm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {warehouses.map((w) => (
                    <tr key={w.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-2.5 px-4 font-mono text-xs font-semibold text-blue-700">{w.code}</td>
                      <td className="py-2.5 px-4 text-gray-900 font-medium">{w.name}</td>
                      <td className="py-2.5 px-4 text-gray-600 text-xs">{w.location || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>
        </div>
      )}

      {/* ── Suppliers ─────────────────────────────────────────────────────────── */}
      {activeTab === "suppliers" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Panel>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Thêm mới</p>
            <form onSubmit={handleAddSupplier} className="space-y-3.5">
              <FormField label="Tên nhà cung cấp" required>
                <input
                  className={inputCls}
                  required
                  value={supName}
                  onChange={(e) => setSupName(e.target.value)}
                  placeholder="Công ty Dược phẩm TW1"
                />
              </FormField>
              <FormField label="Số điện thoại">
                <input
                  className={inputCls + " font-mono"}
                  value={supPhone}
                  onChange={(e) => setSupPhone(e.target.value)}
                  placeholder="024 3734 xxxx"
                />
              </FormField>
              <FormField label="Địa chỉ">
                <input
                  className={inputCls}
                  value={supAddress}
                  onChange={(e) => setSupAddress(e.target.value)}
                  placeholder="Hà Nội"
                />
              </FormField>
              <Divider />
              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={createSupMutation.isPending}
                icon={<Plus className="w-3.5 h-3.5" />}
                className="w-full justify-center"
              >
                Thêm nhà cung cấp
              </Button>
            </form>
          </Panel>

          <Panel padding={false} className="lg:col-span-2">
            <div className="px-5 py-3 border-b border-gray-200">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Danh sách ({suppliers.length})
              </p>
            </div>
            {suppliers.length === 0 ? (
              <EmptyState icon={<Truck className="w-5 h-5" />} title="Chưa có nhà cung cấp nào" />
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wide border-b border-gray-200">
                    <th className="py-2.5 px-4 text-left">Tên nhà cung cấp</th>
                    <th className="py-2.5 px-4 text-left w-36">Điện thoại</th>
                    <th className="py-2.5 px-4 text-left">Địa chỉ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {suppliers.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-2.5 px-4 text-gray-900 font-medium">{s.name}</td>
                      <td className="py-2.5 px-4 font-mono text-xs text-gray-700">{s.phone || "—"}</td>
                      <td className="py-2.5 px-4 text-gray-600 text-xs">{s.address || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}
