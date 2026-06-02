import {createMiddleware} from "hono/factory";
import type {HonoAppContext} from "../types/api";
import prisma from "../lib/prisma";

export const adminGuard = createMiddleware<HonoAppContext>(async (c, next) => {
    const user = c.get("user");
    const householdId = c.req.param('householdId');

    const member = await prisma.householdMember.findUnique({
        where: {
            userId_householdId: {
                userId: user!.id,
                householdId: householdId!,
            }
        }
    });

    if (!member || member.role !== "ADMIN") {
        return c.json({ error: "Forbidden" }, 403);
    }

    await next();
});