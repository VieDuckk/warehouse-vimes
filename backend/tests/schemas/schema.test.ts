import {
  CreateProductSchema,
  CreateWarehouseSchema,
  CreateSupplierSchema,
  CreateGoodsReceiptSchema,
  CreateInventorySchema,
  idParamSchema,
  paginationQuerySchema,
} from "../../src/types";

describe("Database Entity & DTO Zod Schemas", () => {
  describe("Product Schema", () => {
    it("should validate a valid create product input", () => {
      const validData = {
        code: "SP001",
        name: "Sản phẩm A",
        unit: "Cái",
      };
      const parsed = CreateProductSchema.parse(validData);
      expect(parsed).toEqual(validData);
    });

    it("should throw error for empty product code", () => {
      expect(() =>
        CreateProductSchema.parse({
          code: "   ",
          name: "Sản phẩm A",
          unit: "Cái",
        }),
      ).toThrow("code is required");
    });
  });

  describe("Warehouse Schema", () => {
    it("should validate a valid create warehouse input", () => {
      const validData = {
        code: "KHO01",
        name: "Kho Trung Tâm",
        location: "Hà Nội",
      };
      const parsed = CreateWarehouseSchema.parse(validData);
      expect(parsed.code).toBe("KHO01");
      expect(parsed.name).toBe("Kho Trung Tâm");
    });

    it("should allow optional location", () => {
      const validData = {
        code: "KHO02",
        name: "Kho Phụ",
      };
      const parsed = CreateWarehouseSchema.parse(validData);
      expect(parsed.location).toBeUndefined();
    });
  });

  describe("Supplier Schema", () => {
    it("should validate a valid create supplier input", () => {
      const validData = {
        name: "Công ty ABC",
        phone: "0901234567",
        address: "123 Đường XYZ",
      };
      const parsed = CreateSupplierSchema.parse(validData);
      expect(parsed.name).toBe("Công ty ABC");
    });
  });

  describe("Goods Receipt Schema", () => {
    it("should validate a valid goods receipt with items", () => {
      const validData = {
        receipt_no: "PNK001",
        receipt_date: "2026-08-17",
        warehouse_id: 1,
        supplier_id: 2,
        items: [
          {
            product_id: 10,
            quantity_received: 5,
            unit_price: 100000,
          },
        ],
      };

      const parsed = CreateGoodsReceiptSchema.parse(validData);

      expect(parsed.receipt_no).toBe("PNK001");
      expect(parsed.warehouse_id).toBe(1);
      expect(parsed.items).toHaveLength(1);
    });

    it("should reject negative quantity_received", () => {
      const invalidData = {
        receipt_no: "PNK002",
        receipt_date: "2026-08-17",
        warehouse_id: 1,
        items: [
          {
            product_id: 10,
            quantity_received: -1,
          },
        ],
      };

      expect(() => CreateGoodsReceiptSchema.parse(invalidData)).toThrow(
        "quantity_received must be greater than or equal to 0",
      );
    });
  });

  describe("Inventory Schema", () => {
    it("should validate a valid create inventory input", () => {
      const validData = {
        product_id: 1,
        warehouse_id: 2,
        quantity: 150,
      };

      const parsed = CreateInventorySchema.parse(validData);
      expect(parsed).toEqual(validData);
    });
  });

  describe("Common Schemas", () => {
    it("should parse valid idParam", () => {
      const parsed = idParamSchema.parse({ id: "5" });
      expect(parsed.id).toBe(5);
    });

    it("should reject invalid idParam", () => {
      expect(() => idParamSchema.parse({ id: "abc" })).toThrow("Invalid id");
    });

    it("should parse pagination defaults", () => {
      const parsed = paginationQuerySchema.parse({});
      expect(parsed.page).toBe(1);
      expect(parsed.limit).toBe(10);
    });
  });
});
