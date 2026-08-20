import { useState } from "react";
import { Navbar } from "./components/Navbar";
import { GoodsReceiptForm } from "./components/GoodsReceiptForm";
import { GoodsReceiptList } from "./components/GoodsReceiptList";
import { GoodsReceiptDetail } from "./components/GoodsReceiptDetail";
import { InventoryList } from "./components/InventoryList";
import { MasterData } from "./components/MasterData";

type Tab = "create" | "list" | "inventory" | "master";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("create");
  const [selectedReceiptId, setSelectedReceiptId] = useState<number | null>(null);

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    setSelectedReceiptId(null);
  };

  const handleCreateSuccess = (receiptId: number) => {
    setSelectedReceiptId(receiptId);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar activeTab={activeTab} setActiveTab={handleTabChange} />

      <main className="flex-1 max-w-screen-xl mx-auto w-full px-4 sm:px-6 py-6">
        {selectedReceiptId !== null ? (
          <GoodsReceiptDetail
            receiptId={selectedReceiptId}
            onBack={() => setSelectedReceiptId(null)}
          />
        ) : (
          <>
            {activeTab === "create" && (
              <GoodsReceiptForm onSuccess={handleCreateSuccess} />
            )}
            {activeTab === "list" && (
              <GoodsReceiptList
                onSelectReceipt={setSelectedReceiptId}
                onCreateNew={() => setActiveTab("create")}
              />
            )}
            {activeTab === "inventory" && <InventoryList />}
            {activeTab === "master" && <MasterData />}
          </>
        )}
      </main>

      <footer className="no-print border-t border-gray-200 bg-white py-3 px-6 text-center">
        <p className="text-xs text-gray-400">
          Hệ thống Quản lý Tồn kho &amp; Phiếu Nhập Kho (Mẫu 01-VT · Thông tư 200/2014/TT-BTC) — VIMES Healthcare
        </p>
      </footer>
    </div>
  );
}
