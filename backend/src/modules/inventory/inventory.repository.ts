import { pool } from "../../config/database";
import { InventoryQuery } from "../../types";

export interface Inventory {
  product_id: number;
  product_name: string;
  warehouse_id: number;
  warehouse_name: string;
  quantity: number;
  updated_at: Date;
}

export class InventoryRepository {
  async findAll(query: InventoryQuery) {
    const { page = 1, limit = 10, product_id, warehouse_id, search } = query;

    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const values: unknown[] = [];

    if (product_id) {
      values.push(product_id);
      conditions.push(`i.product_id = $${values.length}`);
    }

    if (warehouse_id) {
      values.push(warehouse_id);
      conditions.push(`i.warehouse_id = $${values.length}`);
    }

    if (search) {
      values.push(`%${search}%`);
      conditions.push(`p.name ILIKE $${values.length}`);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const limitParam = values.length + 1;
    const offsetParam = values.length + 2;

    const result = await pool.query<Inventory>(
      `
        SELECT
          i.product_id,
          p.name AS product_name,
          i.warehouse_id,
          w.name AS warehouse_name,
          i.quantity,
          i.updated_at
        FROM inventory i
        INNER JOIN products p
          ON p.id = i.product_id
        INNER JOIN warehouses w
          ON w.id = i.warehouse_id
        ${whereClause}
        ORDER BY i.updated_at DESC, i.product_id ASC
        LIMIT $${limitParam}
        OFFSET $${offsetParam}
      `,
      [...values, limit, offset],
    );

    const countResult = await pool.query<{ count: string }>(
      `
        SELECT COUNT(*)::text AS count
        FROM inventory i
        INNER JOIN products p
          ON p.id = i.product_id
        INNER JOIN warehouses w
          ON w.id = i.warehouse_id
        ${whereClause}
      `,
      values,
    );

    return {
      data: result.rows,
      total: Number(countResult.rows[0].count),
    };
  }
}
