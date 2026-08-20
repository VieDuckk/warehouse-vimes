# Hệ thống Quản lý Tồn Kho — VIMES

> **Bài test lập trình** — Ứng dụng quản lý tồn kho với chức năng nhập liệu và lưu trữ Phiếu Nhập Kho theo **Mẫu số 01-VT** (Ban hành theo Thông tư 200/2014/TT-BTC của Bộ Tài chính).

---

## Mục lục

1. [Đánh giá đáp ứng yêu cầu](#đánh-giá-đáp-ứng-yêu-cầu)
2. [Kiến trúc tổng quan](#kiến-trúc-tổng-quan)
3. [Thiết kế cơ sở dữ liệu](#thiết-kế-cơ-sở-dữ-liệu)
4. [Backend — API Server](#backend--api-server)
5. [Frontend — Giao diện nhập liệu](#frontend--giao-diện-nhập-liệu)
6. [Unit Test](#unit-test)
7. [Hướng dẫn cài đặt & chạy](#hướng-dẫn-cài-đặt--chạy)
8. [Điểm cần cải thiện](#điểm-cần-cải-thiện)

---

## Đánh giá đáp ứng yêu cầu

| # | Yêu cầu | Trạng thái | Ghi chú |
|---|---------|-----------|---------|
| 1 | Thiết kế cấu trúc bảng CSDL để lưu trữ | ✅ Đã thực hiện | 5 bảng PostgreSQL, migration rõ ràng |
| 2 | Thiết kế giao diện nhập liệu | ✅ Đã thực hiện | Form đầy đủ theo mẫu 01-VT |
| 3 | Nhập liệu và lưu dữ liệu vào bảng | ✅ Đã thực hiện | REST API + transaction DB |
| 4 | Viết unittest | ✅ Đã thực hiện | 9 test cases với Jest |

**Kết luận: Source đáp ứng đủ 4 yêu cầu của bài test.** Chi tiết từng yêu cầu được phân tích bên dưới.

---

## Kiến trúc tổng quan

```
warehouse-management/
├── backend/                  # Node.js + Express + TypeScript
│   ├── migrations/           # SQL schema & seed data
│   ├── src/
│   │   ├── modules/          # Domain modules (goods-receipts, products, ...)
│   │   ├── config/           # Database connection (PostgreSQL / pg)
│   │   ├── middlewares/      # Error handler
│   │   └── types/            # Shared Zod schemas
│   └── tests/                # Jest unit tests
│
└── frontend/                 # React + Vite + TypeScript
    └── src/
        ├── components/       # UI components
        ├── hooks/            # React Query hooks
        ├── services/         # API client
        ├── types/            # TypeScript interfaces
        └── utils/            # Helper utilities
```

**Stack kỹ thuật:**

| Layer | Công nghệ |
|-------|-----------|
| Database | PostgreSQL |
| Backend | Node.js · Express 5 · TypeScript |
| Validation | Zod |
| Frontend | React 18 · Vite · TypeScript |
| Data Fetching | TanStack Query (React Query) |
| Test Runner | Jest · ts-jest |

---

## Thiết kế cơ sở dữ liệu

*(File: [`backend/migrations/001_init.sql`](backend/migrations/001_init.sql))*

### Sơ đồ quan hệ (ERD)

```mermaid
erDiagram
    suppliers {
        bigint id PK
        varchar name
        varchar phone
        text address
        timestamptz created_at
    }

    warehouses {
        bigint id PK
        varchar code
        varchar name
        varchar location
        timestamptz created_at
    }

    products {
        bigint id PK
        varchar code
        varchar name
        varchar unit
        timestamptz created_at
        timestamptz updated_at
    }

    goods_receipts {
        bigint id PK
        varchar receipt_no
        date receipt_date
        bigint supplier_id FK
        bigint warehouse_id FK
        varchar company_name
        varchar department_name
        varchar sender_name
        varchar document_no
        date document_date
        varchar location
        varchar debit_account
        varchar credit_account
        numeric total_amount
        text attached_document
        timestamptz created_at
        timestamptz updated_at
    }

    goods_receipt_items {
        bigint id PK
        bigint receipt_id FK
        bigint product_id FK
        numeric quantity_document
        numeric quantity_received
        numeric unit_price
        numeric amount
        timestamptz created_at
    }

    inventory {
        bigint id PK
        bigint product_id FK
        bigint warehouse_id FK
        numeric quantity
        timestamptz updated_at
    }

    suppliers      ||--o{ goods_receipts      : "cung cấp"
    warehouses     ||--o{ goods_receipts      : "nhập tại kho"
    goods_receipts ||--|{ goods_receipt_items : "gồm các dòng"
    products       ||--o{ goods_receipt_items : "vật tư"
    products       ||--o{ inventory           : "tồn kho"
    warehouses     ||--o{ inventory           : "tại kho"
```

### Ánh xạ từ Mẫu 01-VT → CSDL

| Trường trên phiếu | Bảng | Cột |
|-------------------|------|-----|
| Đơn vị | `goods_receipts` | `company_name` |
| Bộ phận | `goods_receipts` | `department_name` |
| Số phiếu (Số) | `goods_receipts` | `receipt_no` |
| Ngày lập | `goods_receipts` | `receipt_date` |
| Tài khoản Nợ / Có | `goods_receipts` | `debit_account` / `credit_account` |
| Họ tên người giao | `goods_receipts` | `sender_name` |
| Theo … số … ngày … của … | `goods_receipts` | `document_no`, `document_date`, `supplier_id` |
| Nhập tại kho | `goods_receipts` | `warehouse_id`, `location` |
| Tên vật tư (cột B) | `goods_receipt_items` | `product_id` → `products.name` |
| Mã số (cột C) | `goods_receipt_items` | `product_id` → `products.code` |
| Đơn vị tính (cột D) | `goods_receipt_items` | `product_id` → `products.unit` |
| SL theo chứng từ (cột 1) | `goods_receipt_items` | `quantity_document` |
| SL thực nhập (cột 2) | `goods_receipt_items` | `quantity_received` |
| Đơn giá (cột 3) | `goods_receipt_items` | `unit_price` |
| Thành tiền (cột 4) | `goods_receipt_items` | `amount` |
| Tổng số tiền | `goods_receipts` | `total_amount` |
| Số chứng từ gốc kèm theo | `goods_receipts` | `attached_document` |

### Ràng buộc quan trọng

- `goods_receipts.receipt_no` — **UNIQUE**: không trùng số phiếu
- `goods_receipt_items.quantity_received >= 0` — CHECK constraint
- `goods_receipt_items.unit_price >= 0` — CHECK constraint
- `inventory(product_id, warehouse_id)` — **UNIQUE**: mỗi sản phẩm/kho có đúng 1 dòng tồn kho

---

## Backend — API Server

*(Thư mục: [`backend/src/`](backend/src/))*

### Kiến trúc phân lớp

```
HTTP Request
    │
    ▼
Controller          ← Validate input (Zod), parse params
    │
    ▼
Service             ← Business logic, kiểm tra nghiệp vụ
    │
    ▼
Repository          ← SQL queries, transactions
    │
    ▼
PostgreSQL (pg)
```

### Module `goods-receipts`

| File | Vai trò |
|------|---------|
| [`goods-receipt.types.ts`](backend/src/modules/goods-receipts/goods-receipt.types.ts) | Zod schemas + TypeScript types |
| [`goods-receipt.controller.ts`](backend/src/modules/goods-receipts/goods-receipt.controller.ts) | HTTP handlers (GET, POST) |
| [`goods-receipt.service.ts`](backend/src/modules/goods-receipts/goods-receipt.service.ts) | Nghiệp vụ kiểm tra & điều phối |
| [`goods-receipt.repository.ts`](backend/src/modules/goods-receipts/goods-receipt.repository.ts) | Tương tác CSDL, transaction |
| [`goods-receipt.routes.ts`](backend/src/modules/goods-receipts/goods-receipt.routes.ts) | Định tuyến Express |

### API Endpoints

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| `GET` | `/health` | Health check |
| `GET` | `/api/goods-receipts` | Danh sách phiếu (có filter & phân trang) |
| `GET` | `/api/goods-receipts/:id` | Chi tiết 1 phiếu kèm danh sách vật tư |
| `POST` | `/api/goods-receipts` | Tạo phiếu nhập kho mới |
| `GET` | `/api/products` | Danh sách sản phẩm/vật tư |
| `GET` | `/api/warehouses` | Danh sách kho |
| `GET` | `/api/suppliers` | Danh sách nhà cung cấp |
| `GET` | `/api/inventory` | Tồn kho hiện tại |

### Business Logic trong Service (lúc tạo phiếu)

```
POST /api/goods-receipts
  1. Kiểm tra receipt_no không bị trùng lặp → 409 nếu trùng
  2. Kiểm tra warehouse_id tồn tại         → 404 nếu không có
  3. Kiểm tra supplier_id tồn tại (nếu có) → 404 nếu không có
  4. Với mỗi item:
     a. Kiểm tra product_id không trùng trong cùng phiếu → 400
     b. Kiểm tra quantity_received <= quantity_document   → 400
     c. Kiểm tra product_id tồn tại                      → 404
  5. Gọi Repository.create() → transaction DB
```

### Transaction khi lưu phiếu (Repository)

```sql
BEGIN;
  INSERT INTO goods_receipts (...) VALUES (...);         -- 1. Tạo phiếu
  INSERT INTO goods_receipt_items (...) VALUES (...);    -- 2. Tạo dòng vật tư
  INSERT INTO inventory (...) ON CONFLICT DO UPDATE SET  -- 3. Cập nhật tồn kho
    quantity = inventory.quantity + EXCLUDED.quantity;
  UPDATE goods_receipts SET total_amount = $1 ...;       -- 4. Cập nhật tổng tiền
COMMIT;  -- hoặc ROLLBACK nếu có lỗi
```

---

## Frontend — Giao diện nhập liệu

*(Thư mục: [`frontend/src/`](frontend/src/))*

### Các màn hình

| Component | Chức năng |
|-----------|-----------|
| [`GoodsReceiptForm.tsx`](frontend/src/components/GoodsReceiptForm.tsx) | **Form nhập phiếu nhập kho** (chính) |
| [`GoodsReceiptList.tsx`](frontend/src/components/GoodsReceiptList.tsx) | Danh sách phiếu + bộ lọc tìm kiếm |
| [`GoodsReceiptDetail.tsx`](frontend/src/components/GoodsReceiptDetail.tsx) | Chi tiết phiếu & chức năng in |
| [`InventoryList.tsx`](frontend/src/components/InventoryList.tsx) | Xem tồn kho theo kho/sản phẩm |
| [`MasterData.tsx`](frontend/src/components/MasterData.tsx) | Quản lý danh mục (sản phẩm, kho, NCC) |

### Form nhập phiếu nhập kho — Ánh xạ sang Mẫu 01-VT

Form được chia thành 4 khối tương ứng với bố cục phiếu thực tế:

**Khối 1 — Thông tin hành chính**
- Đơn vị / Cơ sở y tế (`company_name`)
- Bộ phận / Khoa phòng (`department_name`)
- Số phiếu nhập (`receipt_no`) — auto-generate, có thể sửa
- Ngày lập phiếu (`receipt_date`) — mặc định hôm nay
- TK Nợ / TK Có (`debit_account` / `credit_account`) — mặc định 152/331

**Khối 2 — Thông tin giao nhận**
- Người giao hàng (`sender_name`)
- Nhà cung cấp (`supplier_id`) — dropdown từ DB
- Chứng từ gốc số / Ngày CT (`document_no` / `document_date`)
- Kho nhập (`warehouse_id`) — dropdown từ DB
- Địa điểm kho (`location`) — tự điền khi chọn kho

**Khối 3 — Bảng vật tư** *(dynamic rows)*
- Thêm/xóa dòng tùy ý
- Mỗi dòng: Chọn vật tư → tự hiển thị Mã số + ĐVT → Nhập SL CT / SL Nhập / Đơn giá → Tự tính Thành tiền
- Dòng "Cộng" tự tổng hợp SL và Thành tiền

**Khối 4 — Tổng kết**
- Tổng số tiền viết bằng chữ (tự động convert sang tiếng Việt)
- Số chứng từ gốc kèm theo

### Validation phía Frontend

- Bắt buộc chọn kho nhập
- Mỗi dòng vật tư phải chọn sản phẩm
- Submit sẽ bị block nếu `createMutation.isPending`

---

## Unit Test

*(Thư mục: [`backend/tests/`](backend/tests/))*

```
tests/
├── goods-receipts/
│   ├── goods-receipt.service.test.ts   ← 4 test cases (business logic)
│   └── validate.test.ts                ← 5 test cases (schema validation)
├── health.test.ts                      ← 1 test case (smoke test)
└── utils/, products/, suppliers/, warehouses/
```

### Test Suite 1 — `GoodsReceiptService` (mock-based)

Dùng kỹ thuật **dependency injection + manual mocking** (không cần DB thật):

| Test case | Kịch bản kiểm tra |
|-----------|-------------------|
| `should create goods receipt successfully` | Happy path — tạo phiếu thành công |
| `should reject duplicate receipt number` | Số phiếu bị trùng → throw 409 |
| `should reject when warehouse does not exist` | Kho không tồn tại → throw 404 |
| `should reject when product does not exist` | Sản phẩm không tồn tại → throw 404 |
| `should reject received quantity > document quantity` | SL thực nhập > SL CT → throw 400 |

### Test Suite 2 — `CreateGoodsReceiptSchema` (Zod validation)

Kiểm tra schema validation không phụ thuộc vào bất kỳ infrastructure nào:

| Test case | Kịch bản kiểm tra |
|-----------|-------------------|
| `should accept valid goods receipt` | Dữ liệu hợp lệ được parse thành công |
| `should reject empty receipt number` | `receipt_no = ""` → throw ZodError |
| `should reject empty items` | `items = []` → throw ZodError |
| `should reject negative quantity` | `quantity_received = -1` → throw ZodError |
| `should reject negative unit price` | `unit_price = -100` → throw ZodError |

### Chạy test

```bash
cd backend
npm test
# hoặc
npm run test:watch
```

---

## Hướng dẫn cài đặt & chạy

### Yêu cầu môi trường

- Node.js >= 18
- PostgreSQL >= 14

### 1. Cài đặt Backend

```bash
cd backend
npm install
```

Tạo file `.env`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/warehouse_db
PORT=3001
```

Chạy migration:
```bash
psql $DATABASE_URL -f migrations/001_init.sql
psql $DATABASE_URL -f migrations/002_seed.sql
psql $DATABASE_URL -f migrations/003_add_form_fields.sql
```

Khởi động server:
```bash
npm run dev      # development (tsx watch)
npm start        # production (compiled JS)
```

### 2. Cài đặt Frontend

```bash
cd frontend
npm install
npm run dev
```

Mặc định kết nối tới `http://localhost:3001`.

### 3. Chạy Unit Test

```bash
cd backend
npm test
```

---

## Điểm cần cải thiện

Dưới đây là các hạng mục chưa được triển khai trong phiên bản hiện tại, nhưng cần bổ sung cho môi trường production:

| Hạng mục | Mức độ ưu tiên | Ghi chú |
|----------|---------------|---------|
| **Chức năng sửa / xóa phiếu** | Cao | Hiện chỉ có Create & Read |
| **Integration test / E2E test** | Cao | Test hiện tại là unit test thuần túy, chưa test DB thực |
| **Authentication & Authorization** | Cao | Chưa có đăng nhập, phân quyền người dùng |
| **Phân quyền theo vai trò** | Cao | Kế toán trưởng, thủ kho, người lập phiếu |
| **Chữ ký số / Xác nhận phiếu** | Trung bình | Workflow duyệt phiếu nhiều bước |
| **Export PDF / In phiếu** | Trung bình | Hiện chỉ có `window.print()` cơ bản |
| **Phiếu Xuất Kho** | Trung bình | Bài test chỉ yêu cầu Nhập Kho |
| **Pagination UI** | Thấp | Backend đã hỗ trợ, frontend chưa render phân trang |
| **Audit log** | Thấp | Theo dõi ai tạo/sửa phiếu, lúc nào |
| **Test coverage report** | Thấp | Thêm `--coverage` flag vào Jest |

---

## Tác giả & Ngày nộp

- **Dự án:** Bài test lập trình — Khách hàng VIMES  
- **Mẫu phiếu:** Mẫu số 01-VT (Thông tư 200/2014/TT-BTC ngày 22/12/2014 của Bộ Tài chính)  
- **Ngày hoàn thành:** 20/08/2026
