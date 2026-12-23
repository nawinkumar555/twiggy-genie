import { createHash, randomBytes } from "node:crypto";
import { neon } from "@neondatabase/serverless";

const DIETS = ["veg", "jain", "eggetarian", "nonveg"];

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { diet, allergens, city, budget } = body ?? {};

  if (
    !DIETS.includes(diet) ||
    !Array.isArray(allergens) ||
    !allergens.every((a) => typeof a === "string") ||
    typeof city !== "string" ||
    !Number.isInteger(budget) ||
    budget <= 0
  ) {
    return Response.json({ error: "invalid profile" }, { status: 400 });
  }

  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const cleanAllergens = allergens.map((a: string) => a.trim().toLowerCase());

  const sql = neon(process.env.DATABASE_URL!);
  await sql`
    insert into users (token_hash, diet, allergens, city, budget)
    values (${tokenHash}, ${diet}, ${cleanAllergens}, ${city}, ${budget})
  `;

  return Response.json({ token });
}