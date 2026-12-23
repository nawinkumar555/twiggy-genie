import { createHash } from "node:crypto";
import { neon } from "@neondatabase/serverless";

export const db = () => neon(process.env.DATABASE_URL!);

export async function getUser(request: Request) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return null;
  const hash = createHash("sha256").update(token).digest("hex");
  const [user] = await db()`select * from users where token_hash = ${hash}`;
  return user ?? null;
}

const clean = (a: string) => a.trim().toLowerCase().replace(/[ -]/g, "_");

export function whyBlocked(
  user: Record<string, any>,
  dish: Record<string, any>
): string | null {
  if (!dish.is_open) return "This restaurant is closed";

  const bad = user.allergens
    .map(clean)
    .find((a: string) => dish.allergens.includes(a));
  if (bad) return `Contains your allergen: ${bad}`;

  if (user.diet === "veg" && dish.veg_type !== "veg") return "Not vegetarian";
  if (user.diet === "eggetarian" && dish.veg_type === "nonveg")
    return "Not eggetarian";
  if (user.diet === "jain" && (dish.veg_type !== "veg" || !dish.jain_friendly))
    return "Not Jain friendly";

  return null;
}