import pool from "../config/db";
import { User, UserRole, UserFilterQuery } from "../types";

const ALLOWED_SORT_FIELDS = ["name", "email", "address", "role", "created_at"];

export class UserModel {
  static async create(
    name: string,
    email: string,
    password: string,
    address: string,
    role: UserRole = "user"
  ): Promise<User> {
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, email, password, address, role]
    );
    return rows[0];
  }

  static async findByEmail(email: string): Promise<User | null> {
    const { rows } = await pool.query(
      `SELECT * FROM users WHERE email = $1`,
      [email]
    );
    return rows[0] || null;
  }

  static async findById(id: number): Promise<User | null> {
    const { rows } = await pool.query(`SELECT * FROM users WHERE id = $1`, [
      id,
    ]);
    return rows[0] || null;
  }

  static async updatePassword(id: number, password: string): Promise<void> {
    await pool.query(`UPDATE users SET password = $1 WHERE id = $2`, [
      password,
      id,
    ]);
  }

  static async findAll(filters: UserFilterQuery) {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
    const offset = (page - 1) * limit;
    const sortBy = ALLOWED_SORT_FIELDS.includes(filters.sortBy || "")
      ? filters.sortBy!
      : "created_at";
    const order = filters.order === "asc" ? "ASC" : "DESC";

    const conditions: string[] = [];
    const params: (string | UserRole)[] = [];
    let paramIndex = 1;

    if (filters.name) {
      conditions.push(`name ILIKE $${paramIndex++}`);
      params.push(`%${filters.name}%`);
    }
    if (filters.email) {
      conditions.push(`email ILIKE $${paramIndex++}`);
      params.push(`%${filters.email}%`);
    }
    if (filters.address) {
      conditions.push(`address ILIKE $${paramIndex++}`);
      params.push(`%${filters.address}%`);
    }
    if (filters.role) {
      conditions.push(`role = $${paramIndex++}`);
      params.push(filters.role);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM users ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    const { rows } = await pool.query(
      `SELECT id, name, email, address, role, created_at
       FROM users ${whereClause}
       ORDER BY ${sortBy} ${order}
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      [...params, limit, offset]
    );

    return { data: rows, total, page, limit };
  }

  static async count(): Promise<number> {
    const { rows } = await pool.query(`SELECT COUNT(*) FROM users`);
    return parseInt(rows[0].count);
  }

  static async findByIdWithRating(id: number) {
    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
              CASE WHEN u.role = 'store_owner' THEN (
                SELECT ROUND(AVG(r.rating)::numeric, 2)
                FROM ratings r
                JOIN stores s ON s.id = r.store_id
                WHERE s.owner_id = u.id
              ) END AS rating
       FROM users u
       WHERE u.id = $1`,
      [id]
    );
    return rows[0] || null;
  }
}
