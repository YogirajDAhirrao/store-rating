import pool from "../config/db";

export class RatingModel {
  static async upsert(userId: number, storeId: number, rating: number) {
    const { rows } = await pool.query(
      `INSERT INTO ratings (user_id, store_id, rating)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, store_id)
       DO UPDATE SET rating = $3, updated_at = NOW()
       RETURNING *`,
      [userId, storeId, rating]
    );
    return rows[0];
  }

  static async count(): Promise<number> {
    const { rows } = await pool.query(`SELECT COUNT(*) FROM ratings`);
    return parseInt(rows[0].count);
  }

  static async findByStoreOwner(ownerId: number) {
    const { rows } = await pool.query(
      `SELECT r.rating, r.created_at, r.updated_at,
              u.name AS user_name, u.email AS user_email,
              s.name AS store_name
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       JOIN stores s ON s.id = r.store_id
       WHERE s.owner_id = $1
       ORDER BY r.updated_at DESC`,
      [ownerId]
    );
    return rows;
  }

  static async getAverageForOwner(ownerId: number): Promise<number> {
    const { rows } = await pool.query(
      `SELECT COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) AS average
       FROM ratings r
       JOIN stores s ON s.id = r.store_id
       WHERE s.owner_id = $1`,
      [ownerId]
    );
    return parseFloat(rows[0].average);
  }
}
