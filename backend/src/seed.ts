import bcrypt from "bcrypt";
import pool from "./config/db";

async function seed() {
  const client = await pool.connect();

  try {
    await client.query(`
      DO $$ BEGIN
        CREATE TYPE user_role AS ENUM ('admin', 'user', 'store_owner');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id          SERIAL PRIMARY KEY,
        name        VARCHAR(60) NOT NULL,
        email       VARCHAR(255) NOT NULL UNIQUE,
        password    VARCHAR(255) NOT NULL,
        address     VARCHAR(400) NOT NULL,
        role        user_role NOT NULL DEFAULT 'user',
        created_at  TIMESTAMP DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS stores (
        id          SERIAL PRIMARY KEY,
        name        VARCHAR(60) NOT NULL,
        email       VARCHAR(255) NOT NULL UNIQUE,
        address     VARCHAR(400) NOT NULL,
        owner_id    INT REFERENCES users(id) ON DELETE SET NULL,
        created_at  TIMESTAMP DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS ratings (
        id          SERIAL PRIMARY KEY,
        user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        store_id    INT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
        rating      SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
        created_at  TIMESTAMP DEFAULT NOW(),
        updated_at  TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, store_id)
      );
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_ratings_store_id ON ratings(store_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_ratings_user_id ON ratings(user_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_stores_owner_id ON stores(owner_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);`);

    const existing = await client.query(`SELECT id FROM users WHERE email = 'admin@storerating.com'`);
    if (existing.rows.length === 0) {
      const hashed = await bcrypt.hash("Admin@1234", 10);
      await client.query(
        `INSERT INTO users (name, email, password, address, role)
         VALUES ($1, $2, $3, $4, $5)`,
        ["System Administrator User", "admin@storerating.com", hashed, "123 Admin Street, Admin City", "admin"]
      );
      console.log("Admin user created: admin@storerating.com / Admin@1234");
    } else {
      console.log("Admin user already exists");
    }

    console.log("Database seeded successfully");
  } catch (err) {
    console.error("Seed error:", err);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
