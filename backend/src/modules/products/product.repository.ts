import { pool } from "../../config/database";
import { CreateProductInput, Product } from "./product.types";

export class ProductRepository {
  async findAll(): Promise<Product[]> {
    const result = await pool.query<Product>(
      `
      SELECT
        id,
        code,
        name,
        unit,
        created_at,
        updated_at
      FROM products
      ORDER BY id DESC
      `,
    );

    return result.rows;
  }

  async findById(id: number): Promise<Product | null> {
    const result = await pool.query<Product>(
      `
      SELECT
        id,
        code,
        name,
        unit,
        created_at,
        updated_at
      FROM products
      WHERE id = $1
      `,
      [id],
    );

    return result.rows[0] ?? null;
  }

  async findByCode(code: string): Promise<Product | null> {
    const result = await pool.query<Product>(
      `
      SELECT
        id,
        code,
        name,
        unit,
        created_at,
        updated_at
      FROM products
      WHERE code = $1
      `,
      [code],
    );

    return result.rows[0] ?? null;
  }

  async create(input: CreateProductInput): Promise<Product> {
    const result = await pool.query<Product>(
      `
      INSERT INTO products (
        code,
        name,
        unit
      )
      VALUES ($1, $2, $3)
      RETURNING
        id,
        code,
        name,
        unit,
        created_at,
        updated_at
      `,
      [input.code, input.name, input.unit],
    );

    return result.rows[0];
  }
}
