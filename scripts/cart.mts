import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

await sql`create table if not exists cart_items (
  user_id uuid references users(id) on delete cascade,
  dish_id text references dishes(id),
  quantity int not null check (quantity > 0),
  primary key (user_id, dish_id)
)`;

console.log("cart table ready");