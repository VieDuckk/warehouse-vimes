import React, { useState, useEffect } from "react";
import { Plus, Trash2, RotateCcw, Save } from "lucide-react";
import {
  useProducts,
  useWarehouses,
  useSuppliers,
  useCreateGoodsReceipt,
} from "../hooks/queries";
import type { GoodsReceiptItemInput } from "../types";
import { numberToWordsVietnamese } from "../utils/numberToWords";
import {
  Alert,
  Button,
  FormField,
  Panel,
  SectionHeader,
  inputCls,
  selectCls,
  Divider,
} from "./ui";

interface GoodsReceiptFormProps {
  onSuccess: (receiptId: number) => void;
}

interface FormRowItem extends GoodsReceiptItemInput {
  tempId: string;
}

export function GoodsReceiptForm({ onSuccess }: GoodsReceiptFormProps) {
  const { data: products = [], refetch: refetchProducts } = useProducts();
  const { data: warehouses = [], refetch: refetchWarehouses } = useWarehouses();
  const { data: suppliers = [], refetch: refetchSuppliers } = useSuppliers();
  const createMutation = useCreateGoodsReceipt();

  // ── Form state ────────────────────────────────────────────────────────────
  const [companyName, setCompanyName] = useState("Bệnh viện Đa khoa VIMES");
  const [departmentName, setDepartmentName] = useState("Kho Dược & Vật tư Y tế");
  const [receiptNo, setReceiptNo] = useState(`PNK${Math.floor(1000 + Math.random() * 9000)}`);
  const [receiptDate, setReceiptDate] = useState(new Date().toISOString().split("T")[0]);
  const [debitAccount, setDebitAccount] = useState("152");
  const [creditAccount, setCreditAccount] = useState("331");
  const [senderName, setSenderName] = useState("");
  const [documentNo, setDocumentNo] = useState("");
  const [documentDate, setDocumentDate] = useState("");
  const [supplierId, setSupplierId] = useState<number | "">("");
  const [warehouseId, setWarehouseId] = useState<number | "">("");
  const [location, setLocation] = useState("");
  const [attachedDocument, setAttachedDocument] = useState("01 hoá đơn GTGT");

  const [items, setItems] = useState<FormRowItem[]>([
    { tempId: "1", product_id: 0, quantity_document: 1, quantity_received: 1, unit_price: 0 },
  ]);

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // ── Seed defaults once master data loads ──────────────────────────────────
  useEffect(() => {
    if (warehouses.length > 0 && !warehouseId) {
      setWarehouseId(warehouses[0].id);
      setLocation(warehouses[0].location || "");
    }
  }, [warehouses]);

  useEffect(() => {
    if (suppliers.length > 0 && !supplierId) setSupplierId(suppliers[0].id);
  }, [suppliers]);

  useEffect(() => {
    if (products.length > 0 && items[0]?.product_id === 0) {
      setItems([{ tempId: "1", product_id: products[0].id, quantity_document: 1, quantity_received: 1, unit_price: 0 }]);
    }
  }, [products]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleRefresh = () => {
    refetchProducts();
    refetchWarehouses();
    refetchSuppliers();
  };

  const handleWarehouseChange = (id: number) => {
    setWarehouseId(id);
    const wh = warehouses.find((w) => w.id === id);
    setLocation(wh?.location || "");
  };

  const handleAddRow = () => {
    setItems((prev) => [
      ...prev,
      {
        tempId: Date.now().toString(),
        product_id: products[0]?.id ?? 0,
        quantity_document: 1,
        quantity_received: 1,
        unit_price: 0,
      },
    ]);
  };

  const handleRemoveRow = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: keyof GoodsReceiptItemInput, value: any) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  // ── Calculations ──────────────────────────────────────────────────────────
  const rowAmount = (item: GoodsReceiptItemInput) =>
    (Number(item.quantity_received) || 0) * (Number(item.unit_price) || 0);

  const totalAmount = items.reduce((s, i) => s + rowAmount(i), 0);
  const totalQtyDoc = items.reduce((s, i) => s + (Number(i.quantity_document) || 0), 0);
  const totalQtyRec = items.reduce((s, i) => s + (Number(i.quantity_received) || 0), 0);

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!warehouseId) return setError("Vui lòng chọn kho nhập hàng.");
    if (items.some((i) => !i.product_id)) return setError("Một hoặc nhiều dòng chưa chọn vật tư.");

    const payload = {
      receipt_no: receiptNo,
      receipt_date: receiptDate,
      company_name: companyName,
      department_name: departmentName,
      supplier_id: supplierId ? Number(supplierId) : undefined,
      sender_name: senderName,
      document_no: documentNo,
      document_date: documentDate || undefined,
      warehouse_id: Number(warehouseId),
      location,
      debit_account: debitAccount,
      credit_account: creditAccount,
      attached_document: attachedDocument,
      items: items.map((it) => ({
        product_id: Number(it.product_id),
        quantity_document: Number(it.quantity_document) || Number(it.quantity_received),
        quantity_received: Number(it.quantity_received),
        unit_price: Number(it.unit_price),
      })),
    };

    createMutation.mutate(payload, {
      onSuccess: (result) => {
        setSuccessMsg(`Lưu thành công — Phiếu ${result.receipt_no}`);
        setTimeout(() => onSuccess(result.id), 600);
      },
      onError: (err: any) => setError(err.message || "Lỗi lưu phiếu nhập kho"),
    });
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-5xl mx-auto space-y-5">

      {/* Page header */}
      <SectionHeader
        title="Tạo Phiếu Nhập Kho"
        subtitle="Mẫu số 01-VT · Ban hành theo Thông tư 200/2014/TT-BTC của Bộ Tài chính"
        actions={
          <Button variant="ghost" size="sm" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={handleRefresh}>
            Làm mới danh mục
          </Button>
        }
      />

      {/* Notification bar */}
      {error && <Alert variant="error">{error}</Alert>}
      {successMsg && <Alert variant="success">{successMsg}</Alert>}

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* ── Block 1: Administrative header ───────────────────────────────── */}
        <Panel>
          <div className="grid grid-cols-2 gap-x-8 mb-4">
            <div className="space-y-3">
              <FormField label="Đơn vị / Cơ sở y tế">
                <input
                  className={inputCls}
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </FormField>
              <FormField label="Bộ phận / Khoa phòng">
                <input
                  className={inputCls}
                  value={departmentName}
                  onChange={(e) => setDepartmentName(e.target.value)}
                />
              </FormField>
            </div>
            <div className="flex items-start justify-end">
              <div className="text-right">
                <p className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Mẫu số 01 - VT</p>
                <p className="text-xs text-gray-400 mt-0.5 leading-relaxed max-w-xs">
                  (Ban hành theo TT 200/2014/TT-BTC ngày 22/12/2014 của Bộ Tài chính)
                </p>
              </div>
            </div>
          </div>

          <Divider className="my-4" />

          {/* Receipt core fields */}
          <div className="grid grid-cols-3 gap-4">
            <FormField label="Số phiếu nhập" required>
              <input
                className={inputCls + " font-mono"}
                required
                value={receiptNo}
                onChange={(e) => setReceiptNo(e.target.value)}
              />
            </FormField>
            <FormField label="Ngày lập phiếu" required>
              <input
                type="date"
                className={inputCls}
                required
                value={receiptDate}
                onChange={(e) => setReceiptDate(e.target.value)}
              />
            </FormField>
            <div className="grid grid-cols-2 gap-2">
              <FormField label="TK Nợ">
                <input className={inputCls + " font-mono"} value={debitAccount} onChange={(e) => setDebitAccount(e.target.value)} />
              </FormField>
              <FormField label="TK Có">
                <input className={inputCls + " font-mono"} value={creditAccount} onChange={(e) => setCreditAccount(e.target.value)} />
              </FormField>
            </div>
          </div>
        </Panel>

        {/* ── Block 2: Delivery & warehouse info ───────────────────────────── */}
        <Panel>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Thông tin giao nhận</p>
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <FormField label="Người giao hàng">
              <input
                className={inputCls}
                placeholder="Họ và tên"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
              />
            </FormField>
            <FormField label="Nhà cung cấp">
              <select
                className={selectCls}
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value ? Number(e.target.value) : "")}
              >
                <option value="">— Chọn nhà cung cấp —</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}{s.phone ? ` · ${s.phone}` : ""}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Chứng từ gốc số">
              <input
                className={inputCls + " font-mono"}
                placeholder="HD00123"
                value={documentNo}
                onChange={(e) => setDocumentNo(e.target.value)}
              />
            </FormField>
            <FormField label="Ngày chứng từ gốc">
              <input
                type="date"
                className={inputCls}
                value={documentDate}
                onChange={(e) => setDocumentDate(e.target.value)}
              />
            </FormField>

            <FormField label="Kho nhập" required>
              <select
                className={selectCls}
                required
                value={warehouseId}
                onChange={(e) => handleWarehouseChange(Number(e.target.value))}
              >
                <option value="">— Chọn kho —</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.code} · {w.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Địa điểm kho">
              <input
                className={inputCls}
                placeholder="Tầng 1, Khu A"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </FormField>
          </div>
        </Panel>

        {/* ── Block 3: Goods items table ────────────────────────────────────── */}
        <Panel padding={false}>
          {/* Table header bar */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Danh sách vật tư nhập kho
              <span className="ml-2 text-blue-700 font-bold normal-case tracking-normal">{items.length} dòng</span>
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={handleAddRow}
            >
              Thêm dòng
            </Button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wide border-b border-gray-200">
                  <th className="py-2.5 px-3 text-center w-10">#</th>
                  <th className="py-2.5 px-3 text-left min-w-[220px]">Tên vật tư (B)</th>
                  <th className="py-2.5 px-3 text-center w-24">Mã số (C)</th>
                  <th className="py-2.5 px-3 text-center w-16">ĐVT (D)</th>
                  <th className="py-2.5 px-3 text-right w-24">SL CT (1)</th>
                  <th className="py-2.5 px-3 text-right w-24">SL Nhập (2)</th>
                  <th className="py-2.5 px-3 text-right w-28">Đơn giá (3)</th>
                  <th className="py-2.5 px-3 text-right w-32">Thành tiền (4)</th>
                  <th className="py-2.5 px-2 text-center w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item, index) => {
                  const selectedProd = products.find((p) => p.id === Number(item.product_id));
                  const amount = rowAmount(item);

                  return (
                    <tr key={item.tempId} className="hover:bg-gray-50/60 transition-colors">
                      <td className="py-1.5 px-3 text-center text-xs text-gray-400 font-medium">
                        {index + 1}
                      </td>
                      <td className="py-1.5 px-3">
                        <select
                          className="w-full border border-gray-300 rounded px-2 py-1 text-xs text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                          value={item.product_id}
                          onChange={(e) => handleItemChange(index, "product_id", Number(e.target.value))}
                        >
                          <option value={0}>— Chọn vật tư —</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              [{p.code}] {p.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-1.5 px-3 text-center font-mono text-xs text-gray-700">
                        {selectedProd?.code || "—"}
                      </td>
                      <td className="py-1.5 px-3 text-center text-xs text-gray-600">
                        {selectedProd?.unit || "—"}
                      </td>
                      <td className="py-1.5 px-2">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.quantity_document ?? ""}
                          onChange={(e) => handleItemChange(index, "quantity_document", parseFloat(e.target.value) || 0)}
                          className="w-full border border-gray-300 rounded px-2 py-1 text-xs text-right font-mono text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                        />
                      </td>
                      <td className="py-1.5 px-2">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.quantity_received}
                          onChange={(e) => handleItemChange(index, "quantity_received", parseFloat(e.target.value) || 0)}
                          className="w-full border border-teal-400 bg-teal-50/40 rounded px-2 py-1 text-xs text-right font-mono font-semibold text-teal-800 focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-teal-500"
                        />
                      </td>
                      <td className="py-1.5 px-2">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.unit_price}
                          onChange={(e) => handleItemChange(index, "unit_price", parseFloat(e.target.value) || 0)}
                          className="w-full border border-gray-300 rounded px-2 py-1 text-xs text-right font-mono text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                        />
                      </td>
                      <td className="py-1.5 px-3 text-right font-mono text-xs font-semibold text-gray-900">
                        {amount > 0 ? amount.toLocaleString("vi-VN") : "—"}
                      </td>
                      <td className="py-1.5 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(index)}
                          disabled={items.length <= 1}
                          className="p-1 rounded text-gray-300 hover:text-red-500 hover:bg-red-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          title="Xóa dòng"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {/* Totals row */}
                <tr className="bg-gray-50 border-t-2 border-gray-200 text-xs font-semibold text-gray-800">
                  <td colSpan={4} className="py-2.5 px-3 text-right uppercase tracking-wide text-gray-500 text-xs font-medium">
                    Cộng
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">{totalQtyDoc}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-teal-700">{totalQtyRec}</td>
                  <td className="py-2.5 px-3 text-right text-gray-400 text-xs">×</td>
                  <td className="py-2.5 px-3 text-right font-mono text-blue-700 font-bold">
                    {totalAmount.toLocaleString("vi-VN")}
                  </td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>

        {/* ── Block 4: Summary & notes ──────────────────────────────────────── */}
        <Panel>
          <div className="space-y-3">
            {/* Amount in words */}
            <div className="bg-gray-50 border border-gray-200 rounded px-4 py-3">
              <p className="text-xs font-medium text-gray-500 mb-1">Tổng số tiền viết bằng chữ:</p>
              <p className="text-sm font-medium text-gray-900 italic">
                {numberToWordsVietnamese(totalAmount)}
              </p>
            </div>

            <FormField label="Số chứng từ gốc kèm theo">
              <input
                className={inputCls}
                placeholder="01 hóa đơn GTGT"
                value={attachedDocument}
                onChange={(e) => setAttachedDocument(e.target.value)}
              />
            </FormField>
          </div>
        </Panel>

        {/* ── Action bar ────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-end gap-3 pt-1">
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={createMutation.isPending}
            icon={<Save className="w-3.5 h-3.5" />}
          >
            {createMutation.isPending ? "Đang lưu..." : "Lưu phiếu nhập kho"}
          </Button>
        </div>

      </form>
    </div>
  );
}
