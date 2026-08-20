import React from "react";
import { FilePlus2, List, Package, Layers } from "lucide-react";

type Tab = "create" | "list" | "inventory" | "master";

interface NavbarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "create", label: "Tạo phiếu nhập", icon: <FilePlus2 className="w-4 h-4" /> },
  { id: "list", label: "Danh sách phiếu", icon: <List className="w-4 h-4" /> },
  { id: "inventory", label: "Tồn kho", icon: <Package className="w-4 h-4" /> },
  { id: "master", label: "Danh mục", icon: <Layers className="w-4 h-4" /> },
];

export function Navbar({ activeTab, setActiveTab }: NavbarProps) {
  return (
    <header className="bg-white border-b border-gray-200 no-print sticky top-0 z-40">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
        <div className="flex items-stretch h-14">
          {/* Brand */}
          <div className="flex items-center pr-6 border-r border-gray-200 mr-6 flex-shrink-0">
            {/* Medical cross icon – SVG inline for precision */}
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              className="mr-2.5 flex-shrink-0"
              aria-hidden="true"
            >
              <rect width="22" height="22" rx="4" fill="#1D4ED8" />
              <rect x="9" y="4" width="4" height="14" rx="1" fill="white" />
              <rect x="4" y="9" width="14" height="4" rx="1" fill="white" />
            </svg>
            <div>
              <div className="text-sm font-semibold text-gray-900 leading-tight">VIMES</div>
              <div className="text-[10px] text-gray-400 leading-tight tracking-wide uppercase">
                Quản lý kho dược & VTYT
              </div>
            </div>
          </div>

          {/* Navigation tabs */}
          <nav className="flex items-stretch" role="navigation" aria-label="Điều hướng chính">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`
                    flex items-center gap-2 px-4 h-full text-sm font-medium border-b-2 transition-colors duration-100 focus:outline-none focus:bg-blue-50
                    ${
                      isActive
                        ? "border-blue-700 text-blue-700"
                        : "border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300"
                    }
                  `}
                >
                  <span className={isActive ? "text-blue-700" : "text-gray-400"}>
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right side metadata */}
          <div className="ml-auto flex items-center pl-4">
            <span className="text-xs text-gray-400 hidden sm:block">
              Mẫu 01-VT · TT 200/2014/TT-BTC
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
