import { neon } from "@neondatabase/serverless";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const sql = neon(process.env.DATABASE_URL!);
  const q = request.nextUrl.searchParams;

  const city = q.get("city");
  if (!city) {
    return Response.json({ error: "city is required" }, { status: 400 });
  }

  const cuisine = q.get("cuisine");
  const veg = q.get("veg") === "true";
  const maxPrice = q.get("maxPrice");
  const minRating = q.get("minRating");
  const maxEta = q.get("maxEta");
  const lat = q.get("lat");
  const lng = q.get("lng");

  const restaurants = await sql`
    with home as (
      select coalesce(${lat}::float8, avg(lat)) as lat,
             coalesce(${lng}::float8, avg(lng)) as lng
      from restaurants where city = ${city}
    ),
    matches as (
      select r.id, r.name, r.cuisine, r.rating,
        min(d.price) as from_price,
        round(min(d.prep_minutes + 3 * 111 * sqrt(
          power(r.lat - home.lat, 2) +
          power((r.lng - home.lng) * cos(radians(home.lat)), 2)
        )))::int as eta_minutes
      from restaurants r
      join dishes d on d.restaurant_id = r.id
      cross join home
      where r.city = ${city}
        and r.is_open
        and (${cuisine}::text is null or r.cuisine = ${cuisine})
        and (${minRating}::float8 is null or r.rating >= ${minRating}::float8)
        and (not ${veg}::boolean or d.veg_type = 'veg')
        and (${maxPrice}::int is null or d.price <= ${maxPrice}::int)
      group by r.id
    )
    select * from matches
    where (${maxEta}::int is null or eta_minutes <= ${maxEta}::int)
    order by rating desc
    limit 10
  `;

  return Response.json(restaurants);
}