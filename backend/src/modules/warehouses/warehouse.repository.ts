import { pool } from "../../config/database";
import { CreateWarehouseInput, Warehouse } from "./warehouse.types";

export class WarehouseRepository {
  async findById(id: number): Promise<Warehouse | null> {
    const result = await pool.query<Warehouse>(
      `
      SELECT id, code, name, location, created_at
      FROM warehouses
      WHERE id = $1
      `,
      [id],
    );

    return result.rows[0] ?? null;
  }

  async findByCode(code: string): Promise<Warehouse | null> {
    const result = await pool.query<Warehouse>(
      `
      SELECT id, code, name, location, created_at
      FROM warehouses
      WHERE code = $1
      `,
      [code],
    );

    return result.rows[0] ?? null;
  }

  async findAll(): Promise<Warehouse[]> {
    const result = await pool.query<Warehouse>(
      `
      SELECT id, code, name, location, created_at
      FROM warehouses
      ORDER BY id ASC
      `,
    );

    return result.rows;
  }

  async create(input: CreateWarehouseInput): Promise<Warehouse> {
    const result = await pool.query<Warehouse>(
      `
      INSERT INTO warehouses (code, name, location)
      VALUES ($1, $2, $3)
      RETURNING id, code, name, location, created_at
      `,
      [input.code, input.name, input.location ?? null],
    );

    return result.rows[0];
  }
}
