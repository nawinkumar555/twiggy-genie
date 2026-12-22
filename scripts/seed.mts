import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

await sql`create table if not exists restaurants (
  id text primary key, name text, city text, cuisine text,
  description text, lat float8, lng float8, rating float8,
  open_hours text, is_open boolean, price_band int
)`;

await sql`create table if not exists dishes (
  id text primary key, restaurant_id text references restaurants(id),
  name text, veg_type text, jain_friendly boolean, spice_level int,
  allergens text[], price int, prep_minutes int, rating float8
)`;

for (const table of ["restaurants", "dishes"]) {
  const rows = readFileSync(`data/${table}.json`, "utf8");
  await sql.query(
    `insert into ${table}
     select * from jsonb_populate_recordset(null::${table}, $1::jsonb)
     on conflict (id) do nothing`,
    [rows]
  );
  const result = await sql.query(`select count(*) from ${table}`);
  console.log(table, result[0].count);
}