import pool from "./config/db";

async function cleanup() {
  const client = await pool.connect();
  try {
    await client.query("DROP TABLE IF EXISTS ratings CASCADE");
    await client.query("DROP TABLE IF EXISTS stores CASCADE");
    await client.query("DROP TABLE IF EXISTS users CASCADE");
    await client.query("DROP TYPE IF EXISTS user_role CASCADE");
    console.log("All tables dropped");
  } finally {
    client.release();
    await pool.end();
  }
}

cleanup().catch(console.error);
