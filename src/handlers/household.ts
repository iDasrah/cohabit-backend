import {Hono} from "hono";
import {createHouseholdSchema, joinHouseholdSchema, updateHouseholdSchema} from "../validation/household";
import prisma from "../lib/prisma";
import {createUniqueInviteCode} from "../lib/utils";
import type {HonoAppContext} from "../types/api";
import {authGuard} from "../middlewares/auth-guard";
import {PrismaClientKnownRequestError} from "@prisma/client/runtime/client";
import {z} from "zod";
import {memberGuard} from "../middlewares/member-guard";
import {adminGuard} from "../middlewares/admin-guard";

const householdRouter = new Hono<HonoAppContext>();

householdRouter.use("*", authGuard);

// get household details
householdRouter.get("/:householdId", memberGuard, async (c) => {
    const householdId = c.req.param('householdId');

    try {
        const household = await prisma.household.findUnique({
            where: { id: householdId },
        });

        if (!household) {
            return c.json({ error: "Household not found" }, 404);
        }

        return c.json(household);
    } catch (e) {
        console.error("Error fetching household:", e);
        return c.json({ error: "Failed to fetch household" }, 500);
    }
});

// create a new household
householdRouter.post("/", async (c) => {
    const body = await c.req.json();
    const user = c.get("user");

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

        await prisma.householdMember.create({
            data: {
                user: {
                    connect: { id: user?.id },
                },
                household: {
                    connect: { id: newHousehold.id },
                },
                role: "ADMIN"
            }
        });

        return c.json(newHousehold, 201);
    } catch (e) {
        if (e instanceof z.ZodError) {
            return c.json({ errors: e.issues }, 400);
        }

        console.error("Error creating household:", e);
        return c.json({ error: "Failed to create household" }, 500);
    }
});

// join a household using an invite code
householdRouter.post("/join", async (c) => {
    const body = await c.req.json();
    const user = c.get("user");

    try {
        const { inviteCode, role } = joinHouseholdSchema.parse(body);

        const household = await prisma.household.findUnique({
            where: { inviteCode },
        });

        if (!household) {
            return c.json({ error: "Invalid invite code" }, 400);
        }

        const newMember = await prisma.householdMember.create({
            data: {
                user: {
                    connect: { id: user?.id },
                },
                household: {
                    connect: { id: household.id },
                },
                role
            }
        });

        return c.json(newMember, 200);
    } catch (e) {
        if (e instanceof z.ZodError) {
            return c.json({ errors: e.issues }, 400);
        }

        if (e instanceof PrismaClientKnownRequestError && e.code === "P2002") {
            return c.json({ error: "You are already a member of this household" }, 400);
        }

        console.error("Error joining household:", e);
        return c.json({ error: "Failed to join household" }, 500);
    }
});

// get household members
householdRouter.get("/:householdId/members", memberGuard, async (c) => {
    const householdId = c.req.param('householdId');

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

// update household
householdRouter.put("/:householdId", adminGuard, async (c) => {
    const householdId = c.req.param('householdId');
    const user = c.get("user");
    const body = await c.req.json();

    try {
        const { name, mode } = updateHouseholdSchema.parse(body);

        const updatedHousehold = await prisma.household.update({
            where: { id: householdId },
            data: {
                name,
                mode,
            }
        });

        if (!updatedHousehold) {
            return c.json({ error: "Household not found" }, 404);
         }

        return c.json(updatedHousehold);
    } catch (e) {
        if (e instanceof z.ZodError) {
            return c.json({ errors: e.issues }, 400);
        }

        console.error("Error updating household:", e);
        return c.json({error: "Failed to update household"}, 500);
    }
});

// delete household
householdRouter.delete("/:householdId", adminGuard, async (c) => {
    const householdId = c.req.param('householdId');

    try {
        const deletedHousehold = await prisma.household.delete({
            where: { id: householdId },
        });

        if (!deletedHousehold) {
            return c.json({ error: "Household not found" }, 404);
        }

        return c.json({ message: "Household deleted successfully" });
    } catch (e) {
        console.error("Error deleting household:", e);
        return c.json({ error: "Failed to delete household" }, 500);
    }
});

export default householdRouter;