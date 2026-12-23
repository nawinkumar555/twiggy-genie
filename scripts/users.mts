import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

await sql`create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  password_hash text,
  token_hash text unique,
  diet text not null,
  allergens text[] not null,
  city text not null,
  budget int not null,
  address text
)`;

console.log("users table ready");