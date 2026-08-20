CREATE TABLE products (
    id BIGSERIAL PRIMARY KEY,

    code VARCHAR(50) NOT NULL UNIQUE,

    name VARCHAR(255) NOT NULL,

    unit VARCHAR(50) NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE warehouses (
    id BIGSERIAL PRIMARY KEY,

    code VARCHAR(50) NOT NULL UNIQUE,

    name VARCHAR(255) NOT NULL,

    location VARCHAR(255),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE suppliers (
    id BIGSERIAL PRIMARY KEY,

    name VARCHAR(255) NOT NULL,

    phone VARCHAR(30),

    address TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE goods_receipts (
    id BIGSERIAL PRIMARY KEY,

    receipt_no VARCHAR(50) NOT NULL UNIQUE,

    receipt_date DATE NOT NULL,

    supplier_id BIGINT REFERENCES suppliers(id),

    company_name VARCHAR(255),

    department_name VARCHAR(255),

    sender_name VARCHAR(255),

    document_no VARCHAR(100),

    document_date DATE,

    warehouse_id BIGINT NOT NULL
        REFERENCES warehouses(id),

    location VARCHAR(255),

    debit_account VARCHAR(50),

    credit_account VARCHAR(50),

    total_amount NUMERIC(18, 2) NOT NULL DEFAULT 0,

    attached_document TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE goods_receipt_items (
    id BIGSERIAL PRIMARY KEY,

    receipt_id BIGINT NOT NULL
        REFERENCES goods_receipts(id)
        ON DELETE CASCADE,

    product_id BIGINT NOT NULL
        REFERENCES products(id),

    quantity_document NUMERIC(18, 3) NOT NULL DEFAULT 0,

    quantity_received NUMERIC(18, 3) NOT NULL,

    unit_price NUMERIC(18, 2) NOT NULL DEFAULT 0,

    amount NUMERIC(18, 2) NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT quantity_received_non_negative
        CHECK (quantity_received >= 0),

    CONSTRAINT unit_price_non_negative
        CHECK (unit_price >= 0)
);


CREATE TABLE inventory (
    id BIGSERIAL PRIMARY KEY,

    product_id BIGINT NOT NULL
        REFERENCES products(id),

    warehouse_id BIGINT NOT NULL
        REFERENCES warehouses(id),

    quantity NUMERIC(18, 3) NOT NULL DEFAULT 0,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(product_id, warehouse_id)
);