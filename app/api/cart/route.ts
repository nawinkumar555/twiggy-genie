import { db, getUser, whyBlocked } from "@/lib/shop";

const fail = (error: string, status: number) =>
  Response.json({ error }, { status });

async function cartOf(userId: string) {
  const items = await db()`
    select d.id as dish_id, d.name, d.price, c.quantity, d.restaurant_id
    from cart_items c join dishes d on d.id = c.dish_id
    where c.user_id = ${userId} order by d.id
  `;
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return { items, total };
}

export async function GET(request: Request) {
  const user = await getUser(request);
  if (!user) return fail("invalid token", 401);
  return Response.json(await cartOf(user.id));
}

export async function POST(request: Request) {
  const user = await getUser(request);
  if (!user) return fail("invalid token", 401);

  const body = await request.json().catch(() => null);
  const { dishId, quantity } = body ?? {};
  if (
    typeof dishId !== "string" ||
    !Number.isInteger(quantity) ||
    quantity < 0 ||
    quantity > 50
  ) {
    return fail("send dishId and quantity (0 to 50)", 400);
  }

  const sql = db();
  if (quantity === 0) {
    await sql`delete from cart_items
      where user_id = ${user.id} and dish_id = ${dishId}`;
    return Response.json(await cartOf(user.id));
  }

  const [dish] = await sql`
    select d.*, r.is_open from dishes d
    join restaurants r on r.id = d.restaurant_id
    where d.id = ${dishId}
  `;
  if (!dish) return fail("dish not found", 404);

  const reason = whyBlocked(user, dish);
  if (reason) return fail(reason, 400);

  const cart = await cartOf(user.id);
  if (cart.items.some((i) => i.restaurant_id !== dish.restaurant_id)) {
    return fail("Cart has another restaurant. Remove those items first", 400);
  }

  await sql`
    insert into cart_items (user_id, dish_id, quantity)
    values (${user.id}, ${dishId}, ${quantity})
    on conflict (user_id, dish_id) do update set quantity = ${quantity}
  `;
  return Response.json(await cartOf(user.id));
}