
import { Printer, ArrowLeft } from "lucide-react";
import { useGoodsReceiptDetail } from "../hooks/queries";
import { numberToWordsVietnamese } from "../utils/numberToWords";
import { Alert, Button, Panel, SectionHeader, Spinner } from "./ui";

interface GoodsReceiptDetailProps {
  receiptId: number;
  onBack: () => void;
}

export function GoodsReceiptDetail({ receiptId, onBack }: GoodsReceiptDetailProps) {
  const { data: receipt, isLoading, error } = useGoodsReceiptDetail(receiptId);

  if (isLoading) {
    return <Spinner className="py-20" />;
  }

  if (error || !receipt) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <Alert variant="error">
          {(error as any)?.message || "Không tìm thấy thông tin phiếu nhập kho."}
        </Alert>
        <Button
          variant="secondary"
          size="sm"
          icon={<ArrowLeft className="w-3.5 h-3.5" />}
          onClick={onBack}
        >
          Quay lại danh sách
        </Button>
      </div>
    );
  }

  const receiptDateObj = new Date(receipt.receipt_date);
  const day = receiptDateObj.getDate();
  const month = receiptDateObj.getMonth() + 1;
  const year = receiptDateObj.getFullYear();
  const docDateObj = receipt.document_date ? new Date(receipt.document_date) : null;

  const handlePrint = () => window.print();

  const totalQtyDoc = receipt.items?.reduce((s, i) => s + Number(i.quantity_document), 0) ?? 0;
  const totalQtyRec = receipt.items?.reduce((s, i) => s + Number(i.quantity_received), 0) ?? 0;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Action bar */}
      <div className="no-print flex items-center justify-between">
        <SectionHeader
          title={`Phiếu Nhập Kho — ${receipt.receipt_no}`}
          subtitle={`Ngày ${day}/${month}/${year} · Kho: ${receipt.warehouse_name || "—"}`}
        />
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<ArrowLeft className="w-3.5 h-3.5" />}
            onClick={onBack}
          >
            Quay lại
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<Printer className="w-3.5 h-3.5" />}
            onClick={handlePrint}
          >
            In phiếu
          </Button>
        </div>
      </div>

      {/* Official Form 01 - VT Document */}
      <Panel className="vt01-print-doc print:shadow-none print:border-0">

        {/* Document header */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-gray-900">
              Đơn vị: {receipt.company_name || "Bệnh viện Đa khoa VIMES"}
            </p>
            <p className="text-sm text-gray-700">
              Bộ phận: {receipt.department_name || "Kho Dược & Vật tư Y tế"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold text-gray-900 uppercase tracking-wider">Mẫu số 01 - VT</p>
            <p className="text-xs text-gray-500 italic mt-0.5 leading-relaxed">
              Ban hành theo TT 200/2014/TT-BTC<br />ngày 22/12/2014 của Bộ Tài chính
            </p>
          </div>
        </div>

        {/* Document title */}
        <div className="text-center my-5 border-y border-gray-200 py-4">
          <h1 className="text-xl font-bold uppercase tracking-widest text-gray-900">Phiếu Nhập Kho</h1>
          <p className="text-sm text-gray-600 mt-1.5 italic">
            Ngày {day} tháng {month} năm {year}
          </p>
          <div className="flex justify-center gap-8 mt-2 text-sm">
            <span><strong>Số:</strong> {receipt.receipt_no}</span>
            <span><strong>Nợ:</strong> {receipt.debit_account || "152"}</span>
            <span><strong>Có:</strong> {receipt.credit_account || "331"}</span>
          </div>
        </div>

        {/* Metadata block */}
        <div className="space-y-1.5 text-sm text-gray-800 mb-5">
          <p>
            <strong>Họ và tên người giao:</strong>{" "}
            {receipt.sender_name || "................................................................."}
          </p>
          <p>
            <strong>Theo chứng từ số:</strong>{" "}
            {receipt.document_no || "................................"}{" "}
            {docDateObj
              ? `ngày ${docDateObj.getDate()}/${docDateObj.getMonth() + 1}/${docDateObj.getFullYear()}`
              : "ngày ...... tháng ...... năm ......"}{" "}
            của {receipt.supplier_name || "............................................................"}
          </p>
          <p>
            <strong>Nhập tại kho:</strong>{" "}
            {receipt.warehouse_name || ".............................................."}
            <span className="ml-6"><strong>Địa điểm:</strong>{" "}{receipt.location || ".............................................."}
            </span>
          </p>
        </div>

        {/* Goods table */}
        <div className="overflow-x-auto mb-5">
          <table className="w-full text-sm border-collapse border border-gray-400">
            <thead>
              <tr className="bg-gray-100 text-center font-semibold border-b border-gray-400">
                <th className="border border-gray-400 py-2 px-2 w-10">STT</th>
                <th className="border border-gray-400 py-2 px-3 text-left min-w-[200px]">
                  Tên, nhãn hiệu, quy cách, phẩm chất vật tư
                </th>
                <th className="border border-gray-400 py-2 px-2 w-20">Mã số</th>
                <th className="border border-gray-400 py-2 px-2 w-16">ĐVT</th>
                <th className="border border-gray-400 py-2 px-2" colSpan={2}>Số lượng</th>
                <th className="border border-gray-400 py-2 px-2 w-24">Đơn giá</th>
                <th className="border border-gray-400 py-2 px-2 w-28">Thành tiền</th>
              </tr>
              <tr className="bg-gray-50 text-center text-xs text-gray-600 border-b border-gray-400">
                <th className="border border-gray-400 py-1">A</th>
                <th className="border border-gray-400 py-1">B</th>
                <th className="border border-gray-400 py-1">C</th>
                <th className="border border-gray-400 py-1">D</th>
                <th className="border border-gray-400 py-1 w-20">Theo CT (1)</th>
                <th className="border border-gray-400 py-1 w-20">Thực nhập (2)</th>
                <th className="border border-gray-400 py-1">3</th>
                <th className="border border-gray-400 py-1">4</th>
              </tr>
            </thead>
            <tbody>
              {receipt.items && receipt.items.length > 0 ? (
                receipt.items.map((item, idx) => (
                  <tr key={item.id || idx}>
                    <td className="border border-gray-400 py-2 px-2 text-center">{idx + 1}</td>
                    <td className="border border-gray-400 py-2 px-3 font-medium text-gray-900">{item.product_name}</td>
                    <td className="border border-gray-400 py-2 px-2 text-center font-mono text-xs">{item.product_code}</td>
                    <td className="border border-gray-400 py-2 px-2 text-center">{item.unit}</td>
                    <td className="border border-gray-400 py-2 px-2 text-right font-mono">{item.quantity_document}</td>
                    <td className="border border-gray-400 py-2 px-2 text-right font-mono font-semibold">{item.quantity_received}</td>
                    <td className="border border-gray-400 py-2 px-2 text-right font-mono">{Number(item.unit_price).toLocaleString("vi-VN")}</td>
                    <td className="border border-gray-400 py-2 px-2 text-right font-mono font-semibold">{Number(item.amount).toLocaleString("vi-VN")}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="border border-gray-400 py-6 text-center text-gray-400 italic text-sm">
                    Chưa có chi tiết vật tư
                  </td>
                </tr>
              )}
              {/* Totals */}
              <tr className="font-semibold bg-gray-50">
                <td colSpan={4} className="border border-gray-400 py-2.5 px-3 text-center uppercase text-xs tracking-wide">Cộng</td>
                <td className="border border-gray-400 py-2.5 px-2 text-right font-mono">{totalQtyDoc}</td>
                <td className="border border-gray-400 py-2.5 px-2 text-right font-mono">{totalQtyRec}</td>
                <td className="border border-gray-400 py-2.5 px-2 text-center text-gray-400">×</td>
                <td className="border border-gray-400 py-2.5 px-2 text-right font-mono font-bold">
                  {Number(receipt.total_amount).toLocaleString("vi-VN")}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Footer summary */}
        <div className="space-y-1.5 text-sm text-gray-800 mb-8">
          <p>
            <strong>Tổng số tiền (viết bằng chữ):</strong>{" "}
            <em className="font-medium text-gray-900">
              {numberToWordsVietnamese(Number(receipt.total_amount))}
            </em>
          </p>
          <p>
            <strong>Số chứng từ gốc kèm theo:</strong>{" "}
            {receipt.attached_document || "01 hóa đơn GTGT"}
          </p>
        </div>

        {/* Signature block */}
        <div className="grid grid-cols-4 gap-4 text-center text-sm">
          {[
            { title: "Người lập phiếu", name: "Quản trị viên" },
            { title: "Người giao hàng", name: receipt.sender_name || "Người giao hàng" },
            { title: "Thủ kho", name: "Thủ kho" },
            { title: "Kế toán trưởng", name: "Kế toán trưởng" },
          ].map((sig) => (
            <div key={sig.title}>
              <p className="font-semibold text-gray-900">{sig.title}</p>
              <p className="text-xs text-gray-500 italic">(Ký, họ tên)</p>
              <div className="h-16 border-b border-dashed border-gray-300 mt-2"></div>
              <p className="mt-1 font-medium text-gray-700 text-xs">{sig.name}</p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
