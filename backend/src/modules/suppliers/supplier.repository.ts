import { pool } from "../../config/database";
import { CreateSupplierInput, Supplier } from "./supplier.types";

export class SupplierRepository {
  async findById(id: number): Promise<Supplier | null> {
    const result = await pool.query<Supplier>(
      `
      SELECT id, name, phone, address, created_at
      FROM suppliers
      WHERE id = $1
      `,
      [id],
    );

    return result.rows[0] ?? null;
  }

  async findAll(): Promise<Supplier[]> {
    const result = await pool.query<Supplier>(
      `
      SELECT id, name, phone, address, created_at
      FROM suppliers
      ORDER BY id ASC
      `,
    );

    return result.rows;
  }

  async create(input: CreateSupplierInput): Promise<Supplier> {
    const result = await pool.query<Supplier>(
      `
      INSERT INTO suppliers (name, phone, address)
      VALUES ($1, $2, $3)
      RETURNING id, name, phone, address, created_at
      `,
      [input.name, input.phone ?? null, input.address ?? null],
    );

    return result.rows[0];
  }
}
