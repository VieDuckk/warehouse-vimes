import { AppError } from "../../errors/app-error";

import { ProductRepository } from "../products/product.repository";
import { SupplierRepository } from "../suppliers/supplier.repository";
import { WarehouseRepository } from "../warehouses/warehouse.repository";
import { GoodsReceiptRepository } from "./goods-receipt.repository";
import {
  CreateGoodsReceiptInput,
  GoodsReceipt,
  GoodsReceiptListQuery,
} from "./goods-receipt.types";

export class GoodsReceiptService {
  constructor(
    private readonly goodsReceiptRepository: GoodsReceiptRepository,

    private readonly productRepository: ProductRepository,

    private readonly warehouseRepository: WarehouseRepository,

    private readonly supplierRepository: SupplierRepository,
  ) {}
  async findById(id: number): Promise<GoodsReceipt> {
    const receipt = await this.goodsReceiptRepository.findById(id);

    if (!receipt) {
      throw new AppError(404, "Goods receipt not found");
    }

    return receipt;
  }
  async findAll(query: GoodsReceiptListQuery) {
    const { page = 1, limit = 10 } = query;

    const { data, total } = await this.goodsReceiptRepository.findAll(query);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
  /**
   * Create goods receipt
   */
  async create(input: CreateGoodsReceiptInput): Promise<GoodsReceipt> {
    /**
     * 1. Check receipt number
     *
     * receipt_no must be unique.
     */
    const existingReceipt = await this.goodsReceiptRepository.findByReceiptNo(
      input.receipt_no,
    );

    if (existingReceipt) {
      throw new AppError(409, "Receipt number already exists");
    }

    /**
     * 2. Check warehouse
     */
    const warehouse = await this.warehouseRepository.findById(
      input.warehouse_id,
    );

    if (!warehouse) {
      throw new AppError(404, "Warehouse not found");
    }

    /**
     * 3. Check supplier
     *
     * Supplier is optional.
     */
    if (input.supplier_id != null) {
      const supplier = await this.supplierRepository.findById(
        input.supplier_id,
      );

      if (!supplier) {
        throw new AppError(404, "Supplier not found");
      }
    }

    /**
     * 4. Check duplicate products
     *
     * A product should appear only once
     * in the same receipt.
     */
    const productIds = new Set<number>();

    /**
     * 5. Validate every receipt item
     */
    for (const item of input.items) {
      /**
       * Check duplicate product
       */
      if (productIds.has(item.product_id)) {
        throw new AppError(
          400,
          `Product ${item.product_id} appears multiple times`,
        );
      }

      productIds.add(item.product_id);

      /**
       * Check received quantity
       *
       * received <= document quantity
       */
      if (
        item.quantity_document != null &&
        item.quantity_received > item.quantity_document
      ) {
        throw new AppError(
          400,
          `Received quantity cannot exceed document quantity for product ${item.product_id}`,
        );
      }

      /**
       * Check product exists
       */
      const product = await this.productRepository.findById(item.product_id);

      if (!product) {
        throw new AppError(404, `Product ${item.product_id} not found`);
      }
    }

    /**
     * 6. All business validations passed.
     *
     * Repository will handle:
     *
     * - INSERT goods_receipts
     * - INSERT goods_receipt_items
     * - UPSERT inventory
     * - UPDATE total_amount
     * - COMMIT / ROLLBACK
     */
    return this.goodsReceiptRepository.create(input);
  }
}
