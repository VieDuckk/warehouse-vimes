# Warehouse Management — VIMES

Ứng dụng quản lý tồn kho, nhập liệu và lưu trữ **Phiếu Nhập Kho** theo Mẫu số 01-VT (Thông tư 200/2014/TT-BTC).

**Stack:** PostgreSQL · Node.js / Express / TypeScript · React / Vite / TypeScript

---

## Cơ sở dữ liệu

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

## Cài đặt

**Yêu cầu:** Node.js >= 18, PostgreSQL >= 14

```bash
# Backend
cd backend
npm install
# Tạo file .env từ .env.example, cấu hình DATABASE_URL
psql $DATABASE_URL -f migrations/001_init.sql
psql $DATABASE_URL -f migrations/002_seed.sql
psql $DATABASE_URL -f migrations/003_add_form_fields.sql
npm run dev        # chạy dev server tại port 3001

# Frontend (tab mới)
cd frontend
npm install
npm run dev        # chạy tại port 5173

# Unit test
cd backend
npm test
```
