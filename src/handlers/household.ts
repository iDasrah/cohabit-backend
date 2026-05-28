import {Hono} from "hono";
import {createHouseholdSchema, joinHouseholdSchema} from "../validation/household";
import prisma from "../lib/prisma";
import {createUniqueInviteCode} from "../lib/utils";
import type {HonoAppContext} from "../types/api";

const householdRouter = new Hono<HonoAppContext>();

// create a new household
householdRouter.post("/", async (c) => {
    const body = await c.req.json();

    try {
        const { name, mode } = createHouseholdSchema.parse(body);
        const uniqueCode = await createUniqueInviteCode();

        const newHousehold = await prisma.household.create({
            data: {
                name,
                mode,
                inviteCode: uniqueCode,
            }
        });

        return c.json(newHousehold, 201);
    } catch (e) {
        console.error("Error creating household:", e);
        return c.json({ error: "Failed to create household" }, 500);
    }
});

// join a household using an invite code
householdRouter.post("/join", async (c) => {
    const body = await c.req.json();
    const session = c.get("session");
    const user = c.get("user");

    if (!session || !user) {
        return c.json({ error: "Unauthorized" }, 401);
    }

    try {
        const { inviteCode, role } = joinHouseholdSchema.parse({
            sessionToken: session.token,
            inviteCode: body.inviteCode,
            role: body.role
        });

        const household = await prisma.household.findUnique({
            where: { inviteCode },
        });

        if (!household) {
            return c.json({ error: "Invalid invite code" }, 400);
        }

        const newMember = await prisma.householdMember.create({
            data: {
                user: {
                    connect: { id: user.id },
                },
                household: {
                    connect: { id: household.id },
                },
                role
            }
        });

        return c.json(newMember, 200);
    } catch (e) {
        console.error("Error joining household:", e);
        return c.json({ error: "Failed to join household" }, 500);
    }
});

// get household members
householdRouter.get("/:householdId/members", async (c) => {
    const session = c.get("session");
    const user = c.get("user");
    const householdId = c.req.param('householdId');

    if (!session || !user) {
        return c.json({ error: "Unauthorized" }, 401);
    }

    try {
        const members = await prisma.householdMember.findMany({
            where: { householdId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    }
                }
            }
        });

        return c.json(members);
    } catch (e) {
        console.error("Error fetching household members:", e);
        return c.json({ error: "Failed to fetch household members" }, 500);
    }
});

export default householdRouter;