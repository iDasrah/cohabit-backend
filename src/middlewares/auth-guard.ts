import { createMiddleware} from "hono/factory";
import type {HonoAppContext} from "../types/api";

export const authGuard = createMiddleware<HonoAppContext>(async (c, next) => {
    const user = c.get("user");
    const session = c.get("session");

    if (!user || !session) {
        return c.json({ error: "Unauthorized" }, 401);
    }

    await next();
});