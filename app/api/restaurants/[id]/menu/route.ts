import { neon } from "@neondatabase/serverless";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const sql = neon(process.env.DATABASE_URL!);
  const { id } = await params;

  const [restaurant] = await sql`
    select id, name, is_open from restaurants where id = ${id}
  `;
  if (!restaurant) {
    return Response.json({ error: "restaurant not found" }, { status: 404 });
  }

  const dishes = await sql`
    select id, name, veg_type, jain_friendly, spice_level,
           allergens, price, rating
    from dishes where restaurant_id = ${id}
    order by id
  `;

  return Response.json({ restaurant, dishes });
}