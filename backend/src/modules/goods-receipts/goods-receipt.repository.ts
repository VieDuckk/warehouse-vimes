import { pool } from "../../config/database";

import {
  CreateGoodsReceiptInput,
  GoodsReceipt,
  GoodsReceiptItem,
  GoodsReceiptListQuery,
} from "./goods-receipt.types";

export class GoodsReceiptRepository {
  /**
   * Find receipt by ID
   */
  async findById(id: number): Promise<GoodsReceipt | null> {
    const result = await pool.query<GoodsReceipt>(
      `
      SELECT
        id,
        receipt_no,
        receipt_date,
        supplier_id,
        company_name,
        department_name,
        sender_name,
        document_no,
        document_date,
        warehouse_id,
        location,
        debit_account,
        credit_account,
        total_amount,
        attached_document,
        created_at,
        updated_at
      FROM goods_receipts
      WHERE id = $1
    `,
      [id],
    );

    const receipt = result.rows[0];

    if (!receipt) {
      return null;
    }

    const items = await this.findItemsByReceiptId(id);

    return {
      ...receipt,
      items,
    };
  }
  async findAll(query: GoodsReceiptListQuery) {
    const {
      page = 1,
      limit = 10,
      search,
      warehouse_id,
      supplier_id,
      from_date,
      to_date,
    } = query;

    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const values: unknown[] = [];

    const addCondition = (condition: string, value: unknown) => {
      values.push(value);
      conditions.push(condition.replace("?", `$${values.length}`));
    };

    if (search) {
      values.push(`%${search}%`);

      const param = `$${values.length}`;

      conditions.push(`
      (
        receipt_no ILIKE ${param}
        OR sender_name ILIKE ${param}
        OR document_no ILIKE ${param}
      )
    `);
    }

    if (warehouse_id) {
      addCondition("warehouse_id = ?", warehouse_id);
    }

    if (supplier_id) {
      addCondition("supplier_id = ?", supplier_id);
    }

    if (from_date) {
      addCondition("receipt_date >= ?", from_date);
    }

    if (to_date) {
      addCondition("receipt_date <= ?", to_date);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const dataParams = [...values, limit, offset];

    const limitParam = `$${values.length + 1}`;
    const offsetParam = `$${values.length + 2}`;

    const dataResult = await pool.query<GoodsReceipt>(
      `
      SELECT
        id,
        receipt_no,
        receipt_date,
        supplier_id,
        company_name,
        department_name,
        sender_name,
        document_no,
        document_date,
        warehouse_id,
        location,
        debit_account,
        credit_account,
        total_amount,
        attached_document,
        created_at,
        updated_at
      FROM goods_receipts
      ${whereClause}
      ORDER BY receipt_date DESC, id DESC
      LIMIT ${limitParam}
      OFFSET ${offsetParam}
    `,
      dataParams,
    );

    const countResult = await pool.query<{ count: string }>(
      `
      SELECT COUNT(*)::text AS count
      FROM goods_receipts
      ${whereClause}
    `,
      values,
    );

    return {
      data: dataResult.rows,
      total: Number(countResult.rows[0].count),
    };
  }

  /**
   * Find receipt by receipt number
   */
  async findByReceiptNo(receiptNo: string): Promise<GoodsReceipt | null> {
    const result = await pool.query<GoodsReceipt>(
      `
        SELECT
          id,
          receipt_no,
          receipt_date,
          supplier_id,
          company_name,
          department_name,
          sender_name,
          document_no,
          document_date,
          warehouse_id,
          location,
          debit_account,
          credit_account,
          total_amount,
          attached_document,
          created_at,
          updated_at
        FROM goods_receipts
        WHERE receipt_no = $1
        `,
      [receiptNo],
    );

    return result.rows[0] ?? null;
  }

  /**
   * Find receipt items
   */
  async findItemsByReceiptId(receiptId: number): Promise<GoodsReceiptItem[]> {
    const result = await pool.query<GoodsReceiptItem>(
      `
        SELECT
          i.id,
          i.receipt_id,
          i.product_id,
          p.name AS product_name,
          p.code AS product_code,
          p.unit AS unit,
          i.quantity_document,
          i.quantity_received,
          i.unit_price,
          i.amount,
          i.created_at
        FROM goods_receipt_items i
        LEFT JOIN products p ON p.id = i.product_id
        WHERE i.receipt_id = $1
        ORDER BY i.id ASC
        `,
      [receiptId],
    );

    return result.rows;
  }

  /**
   * Create goods receipt
   *
   * Transaction:
   *
   * BEGIN
   *   INSERT goods_receipts
   *   INSERT goods_receipt_items
   *   UPSERT inventory
   *   UPDATE total_amount
   * COMMIT
   *
   * If anything fails:
   *   ROLLBACK
   */
  async create(input: CreateGoodsReceiptInput): Promise<GoodsReceipt> {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      /**
       * 1. Insert goods receipt
       */
      const receiptResult = await client.query<GoodsReceipt>(
        `
          INSERT INTO goods_receipts (
            receipt_no,
            receipt_date,
            supplier_id,
            company_name,
            department_name,
            sender_name,
            document_no,
            document_date,
            warehouse_id,
            location,
            debit_account,
            credit_account,
            total_amount,
            attached_document
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7,
            $8,
            $9,
            $10,
            $11,
            $12,
            $13,
            $14
          )
          RETURNING *
          `,
        [
          input.receipt_no,
          input.receipt_date,
          input.supplier_id ?? null,
          input.company_name ?? null,
          input.department_name ?? null,
          input.sender_name ?? null,
          input.document_no ?? null,
          input.document_date ?? null,
          input.warehouse_id,
          input.location ?? null,
          input.debit_account ?? null,
          input.credit_account ?? null,
          0,
          input.attached_document ?? null,
        ],
      );

      const receipt = receiptResult.rows[0];

      /**
       * 2. Insert receipt items
       * 3. Update inventory
       */
      let totalAmount = 0;

      for (const item of input.items) {
        /**
         * Calculate amount on backend.
         *
         * amount =
         * quantity_received * unit_price
         */
        const amount = item.quantity_received * item.unit_price;

        /**
         * Insert receipt item
         */
        await client.query(
          `
          INSERT INTO goods_receipt_items (
            receipt_id,
            product_id,
            quantity_document,
            quantity_received,
            unit_price,
            amount
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6
          )
          `,
          [
            receipt.id,
            item.product_id,
            item.quantity_document ?? item.quantity_received,
            item.quantity_received,
            item.unit_price,
            amount,
          ],
        );

        /**
         * Update inventory
         *
         * If inventory does not exist:
         *   INSERT
         *
         * If inventory exists:
         *   quantity += received quantity
         */
        await client.query(
          `
          INSERT INTO inventory (
            product_id,
            warehouse_id,
            quantity
          )
          VALUES (
            $1,
            $2,
            $3
          )
          ON CONFLICT (
            product_id,
            warehouse_id
          )
          DO UPDATE
          SET
            quantity =
              inventory.quantity
              + EXCLUDED.quantity,
            updated_at = NOW()
          `,
          [item.product_id, input.warehouse_id, item.quantity_received],
        );

        /**
         * Calculate receipt total
         */
        totalAmount += amount;
      }

      /**
       * 4. Update total amount
       */
      await client.query(
        `
        UPDATE goods_receipts
        SET
          total_amount = $1,
          updated_at = NOW()
        WHERE id = $2
        `,
        [totalAmount, receipt.id],
      );

      /**
       * 5. Commit
       */
      await client.query("COMMIT");

      /**
       * Return created receipt
       */
      return {
        ...receipt,
        total_amount: totalAmount,
      };
    } catch (error) {
      /**
       * Rollback everything
       */
      await client.query("ROLLBACK");

      throw error;
    } finally {
      /**
       * Always release DB connection
       */
      client.release();
    }
  }
}
