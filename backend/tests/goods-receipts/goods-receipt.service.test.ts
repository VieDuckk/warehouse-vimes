import { GoodsReceiptService } from "../../src/modules/goods-receipts/goods-receipt.service";
import { GoodsReceiptRepository } from "../../src/modules/goods-receipts/goods-receipt.repository";
import { ProductRepository } from "../../src/modules/products/product.repository";
import { WarehouseRepository } from "../../src/modules/warehouses/warehouse.repository";
import { SupplierRepository } from "../../src/modules/suppliers/supplier.repository";

describe("GoodsReceiptService", () => {
  const createService = ({
    receiptRepository = {},
    productRepository = {},
    warehouseRepository = {},
    supplierRepository = {},
  }: any = {}) => {
    return new GoodsReceiptService(
      receiptRepository as GoodsReceiptRepository,
      productRepository as ProductRepository,
      warehouseRepository as WarehouseRepository,
      supplierRepository as SupplierRepository,
    );
  };

  it("should create goods receipt successfully", async () => {
    const receiptRepository = {
      findByReceiptNo: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue({
        id: 1,
        receipt_no: "PNK001",
        total_amount: 1500000,
      }),
    };

    const productRepository = {
      findById: jest.fn().mockResolvedValue({
        id: 1,
        code: "SP001",
        name: "Laptop",
        unit: "Cái",
      }),
    };

    const warehouseRepository = {
      findById: jest.fn().mockResolvedValue({
        id: 1,
        code: "KHO01",
        name: "Kho Hà Nội",
      }),
    };

    const supplierRepository = {
      findById: jest.fn().mockResolvedValue({
        id: 1,
        name: "Công ty ABC",
      }),
    };

    const service = createService({
      receiptRepository,
      productRepository,
      warehouseRepository,
      supplierRepository,
    });

    const result = await service.create({
      receipt_no: "PNK001",
      receipt_date: new Date("2026-08-18"),
      warehouse_id: 1,
      supplier_id: 1,
      items: [
        {
          product_id: 1,
          quantity_document: 10,
          quantity_received: 10,
          unit_price: 150000,
        },
      ],
    });

    expect(result).toEqual({
      id: 1,
      receipt_no: "PNK001",
      total_amount: 1500000,
    });

    expect(receiptRepository.create).toHaveBeenCalledTimes(1);
  });

  it("should reject duplicate receipt number", async () => {
    const receiptRepository = {
      findByReceiptNo: jest.fn().mockResolvedValue({
        id: 1,
        receipt_no: "PNK001",
      }),
      create: jest.fn(),
    };

    const service = createService({
      receiptRepository,
    });

    await expect(
      service.create({
        receipt_no: "PNK001",
        receipt_date: new Date("2026-08-18"),
        warehouse_id: 1,
        items: [
          {
            product_id: 1,
            quantity_document: 10,
            quantity_received: 10,
            unit_price: 100000,
          },
        ],
      }),
    ).rejects.toThrow("Receipt number already exists");

    expect(receiptRepository.create).not.toHaveBeenCalled();
  });

  it("should reject when warehouse does not exist", async () => {
    const receiptRepository = {
      findByReceiptNo: jest.fn().mockResolvedValue(null),
      create: jest.fn(),
    };

    const warehouseRepository = {
      findById: jest.fn().mockResolvedValue(null),
    };

    const service = createService({
      receiptRepository,
      warehouseRepository,
    });

    await expect(
      service.create({
        receipt_no: "PNK002",
        receipt_date: new Date("2026-08-18"),
        warehouse_id: 999,
        items: [
          {
            product_id: 1,
            quantity_document: 10,
            quantity_received: 10,
            unit_price: 100000,
          },
        ],
      }),
    ).rejects.toThrow();

    expect(receiptRepository.create).not.toHaveBeenCalled();
  });

  it("should reject when product does not exist", async () => {
    const receiptRepository = {
      findByReceiptNo: jest.fn().mockResolvedValue(null),
      create: jest.fn(),
    };

    const warehouseRepository = {
      findById: jest.fn().mockResolvedValue({
        id: 1,
      }),
    };

    const productRepository = {
      findById: jest.fn().mockResolvedValue(null),
    };

    const service = createService({
      receiptRepository,
      warehouseRepository,
      productRepository,
    });

    await expect(
      service.create({
        receipt_no: "PNK003",
        receipt_date: new Date("2026-08-18"),
        warehouse_id: 1,
        items: [
          {
            product_id: 999,
            quantity_document: 10,
            quantity_received: 10,
            unit_price: 100000,
          },
        ],
      }),
    ).rejects.toThrow();

    expect(receiptRepository.create).not.toHaveBeenCalled();
  });

  it("should reject received quantity greater than document quantity", async () => {
    const service = createService({
      receiptRepository: {
        findByReceiptNo: jest.fn().mockResolvedValue(null),
        create: jest.fn(),
      },
      warehouseRepository: {
        findById: jest.fn().mockResolvedValue({
          id: 1,
        }),
      },
      productRepository: {
        findById: jest.fn().mockResolvedValue({
          id: 1,
        }),
      },
    });

    await expect(
      service.create({
        receipt_no: "PNK004",
        receipt_date: new Date("2026-08-18"),
        warehouse_id: 1,
        items: [
          {
            product_id: 1,
            quantity_document: 5,
            quantity_received: 10,
            unit_price: 100000,
          },
        ],
      }),
    ).rejects.toThrow();
  });
});
