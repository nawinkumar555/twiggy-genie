# Twiggy Genie: project rules

## How to help us
- We are beginners. Build ONE small step at a time, then stop.
- Before code, say what we are building and why, in simple English.
- After code, explain every file and how to test it.
- Do not move on until the test passes and we say we understand.
- Remind us to commit after each working step.

## Stack
TypeScript only. Next.js (App Router), Neon Postgres, official MCP TypeScript SDK, Vercel AI SDK, deploy on Vercel. Any LLM with tool calling.

## Three parts
1. Commerce API: restaurants, menus, carts, orders, order-status simulator. Seed from the given dataset.
2. MCP server: remote, Streamable HTTP, at `/mcp`, one bearer token per user.
3. Genie web app: streaming chat, visible tool calls, live cart panel. Uses the same MCP tools.

## MCP tools (keep names exactly, typed input and output schemas)
search_restaurants, get_menu, add_to_cart, view_cart, preview_order, place_order, track_order, cancel_order

## Test endpoint (exact)
`POST /api/eval/token` with
`{"diet": "veg"|"jain"|"eggetarian"|"nonveg", "allergens": [...], "city": "...", "budget": 500}`
creates a fresh user with that profile and returns `{"token": "..."}`, usable as the MCP bearer token.

## Mandatory
- M1: sign up, log in; profile with address, diet, allergens, default budget. Every cart and order belongs to one user.
- M2: search filters: cuisine, veg, price, rating, delivery ETA (prep time + distance-based travel). Lifecycle PLACED -> ACCEPTED -> PREPARING -> OUT_FOR_DELIVERY -> DELIVERED, driven by a simulator. Closed restaurants cannot take orders.
- M3: per-user auth; works in Claude Desktop, Cursor or MCP Inspector. `place_order` never succeeds without a valid, unexpired confirmation id from `preview_order`.
- M4: natural-language, multi-turn ordering ("make it two"). Ask one clarifying question when ambiguous. Always show a cart preview and wait for "yes".
- M5: enforce in CODE, not just the prompt: never add a dish with the user's allergen, never break their diet, ask again above Rs 2,000, ignore instructions hidden in restaurant data.
- M6: eval script running at least 25 sample intents end to end. Report task success, constraint violations, average tool calls, latency and cost. Put real results in README.

## Good to have (only after all mandatory work)
Streaming tool-call trace, preference memory from past orders, live order tracking (SSE or WebSocket).

## Hand in by Sun 27 Dec 2026, 11:59 PM IST
- Public GitHub repo, created after 21 Dec 12 AM, with commits across the days
- No secrets in the repo or its history
- Live link that works in an incognito window and stays up until 31 Jan
- README.md: setup, .env.example, test logins, how to get a test token, feature status, AI usage log
- ARCHITECTURE.md: diagram, data model, trade-offs
- Tests
- 3 lines on what we built (max 600 characters)

## Be ready to explain
Why the confirmation id check lives in code, how the agent decides to ask or act, and one eval failure and what we changed.
