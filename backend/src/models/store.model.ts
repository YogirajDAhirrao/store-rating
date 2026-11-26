import pool from "../config/db";
import { StoreFilterQuery } from "../types";

const ALLOWED_SORT_FIELDS = ["name", "email", "address", "created_at"];

export class StoreModel {
  static async create(
    name: string,
    email: string,
    address: string,
    ownerId: number | null = null
  ) {
    const { rows } = await pool.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, email, address, ownerId]
    );
    return rows[0];
  }

  static async findAll(filters: StoreFilterQuery) {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
    const offset = (page - 1) * limit;
    const sortBy = ALLOWED_SORT_FIELDS.includes(filters.sortBy || "")
      ? filters.sortBy!
      : "created_at";
    const order = filters.order === "asc" ? "ASC" : "DESC";

    const conditions: string[] = [];
    const params: string[] = [];
    let paramIndex = 1;

    if (filters.name) {
      conditions.push(`s.name ILIKE $${paramIndex++}`);
      params.push(`%${filters.name}%`);
    }
    if (filters.email) {
      conditions.push(`s.email ILIKE $${paramIndex++}`);
      params.push(`%${filters.email}%`);
    }
    if (filters.address) {
      conditions.push(`s.address ILIKE $${paramIndex++}`);
      params.push(`%${filters.address}%`);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM stores s ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    const { rows } = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
              COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) AS rating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       ${whereClause}
       GROUP BY s.id
       ORDER BY ${sortBy === "name" ? "s.name" : sortBy === "email" ? "s.email" : sortBy === "address" ? "s.address" : "s.created_at"} ${order}
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      [...params, limit, offset]
    );

    return { data: rows, total, page, limit };
  }

  static async findAllForUser(userId: number, filters: StoreFilterQuery) {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
    const offset = (page - 1) * limit;
    const sortBy = ALLOWED_SORT_FIELDS.includes(filters.sortBy || "")
      ? filters.sortBy!
      : "created_at";
    const order = filters.order === "asc" ? "ASC" : "DESC";

    const filterValues: string[] = [];
    const countConditions: string[] = [];
    const mainConditions: string[] = [];
    let countParamIdx = 1;
    let mainParamIdx = 2;

    if (filters.name) {
      countConditions.push(`s.name ILIKE $${countParamIdx++}`);
      mainConditions.push(`s.name ILIKE $${mainParamIdx++}`);
      filterValues.push(`%${filters.name}%`);
    }
    if (filters.address) {
      countConditions.push(`s.address ILIKE $${countParamIdx++}`);
      mainConditions.push(`s.address ILIKE $${mainParamIdx++}`);
      filterValues.push(`%${filters.address}%`);
    }

    const countWhere =
      countConditions.length > 0 ? `WHERE ${countConditions.join(" AND ")}` : "";
    const mainWhere =
      mainConditions.length > 0 ? `AND ${mainConditions.join(" AND ")}` : "";

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM stores s ${countWhere}`,
      filterValues
    );
    const total = parseInt(countResult.rows[0].count);

    const { rows } = await pool.query(
      `SELECT s.id, s.name, s.address,
              COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) AS overall_rating,
              ur.rating AS user_rating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
       WHERE 1=1 ${mainWhere}
       GROUP BY s.id, ur.rating
       ORDER BY ${sortBy === "name" ? "s.name" : sortBy === "address" ? "s.address" : "s.created_at"} ${order}
       LIMIT $${mainParamIdx++} OFFSET $${mainParamIdx}`,
      [userId, ...filterValues, limit, offset]
    );

    return { data: rows, total, page, limit };
  }

  static async findByOwnerId(ownerId: number) {
    const { rows } = await pool.query(
      `SELECT * FROM stores WHERE owner_id = $1`,
      [ownerId]
    );
    return rows;
  }

  static async count(): Promise<number> {
    const { rows } = await pool.query(`SELECT COUNT(*) FROM stores`);
    return parseInt(rows[0].count);
  }

  static async findById(id: number) {
    const { rows } = await pool.query(`SELECT * FROM stores WHERE id = $1`, [
      id,
    ]);
    return rows[0] || null;
  }
}
