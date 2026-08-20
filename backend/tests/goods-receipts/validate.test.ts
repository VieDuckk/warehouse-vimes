import { CreateGoodsReceiptSchema } from "../../src/types";

describe("CreateGoodsReceiptSchema", () => {
  const validReceipt = {
    receipt_no: "PNK001",
    receipt_date: "2026-08-18",
    warehouse_id: 1,
    supplier_id: 1,
    items: [
      {
        product_id: 1,
        quantity_document: 10,
        quantity_received: 10,
        unit_price: 100000,
      },
    ],
  };

  it("should accept valid goods receipt", () => {
    const result = CreateGoodsReceiptSchema.parse(validReceipt);

    expect(result.receipt_no).toBe("PNK001");
    expect(result.items).toHaveLength(1);
  });

  it("should reject empty receipt number", () => {
    expect(() =>
      CreateGoodsReceiptSchema.parse({
        ...validReceipt,
        receipt_no: "",
      }),
    ).toThrow();
  });

  it("should reject empty items", () => {
    expect(() =>
      CreateGoodsReceiptSchema.parse({
        ...validReceipt,
        items: [],
      }),
    ).toThrow();
  });

  it("should reject negative quantity", () => {
    expect(() =>
      CreateGoodsReceiptSchema.parse({
        ...validReceipt,
        items: [
          {
            ...validReceipt.items[0],
            quantity_received: -1,
          },
        ],
      }),
    ).toThrow();
  });

  it("should reject negative unit price", () => {
    expect(() =>
      CreateGoodsReceiptSchema.parse({
        ...validReceipt,
        items: [
          {
            ...validReceipt.items[0],
            unit_price: -100,
          },
        ],
      }),
    ).toThrow();
  });
});
