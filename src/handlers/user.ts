import {Hono} from "hono";
import type {HonoAppContext} from "../types/api";
import {authGuard} from "../middlewares/auth-guard";
import prisma from "../lib/prisma";

const userRouter = new Hono<HonoAppContext>();

userRouter.use("*", authGuard);

userRouter.get("/households", async (c) => {
    const user = c.get("user");

    try {
        const households = await prisma.household.findMany({
            where: {
                members: {
                    some: {
                        userId: user!.id,
                    },
                },
            },
            select: {
                id: true,
                name: true,
            },
        });

        return c.json(households);
    } catch (e) {
        console.error("Error fetching user's households:", e);
        return c.json({ error: "Failed to fetch user's households" }, 500);
    }
});

export default userRouter;