import {Hono} from "hono";
import type {HonoAppContext} from "../types/api";
import {memberGuard} from "../middlewares/member-guard";
import prisma from "../lib/prisma";
import {adminGuard} from "../middlewares/admin-guard";

const householdMemberRouter = new Hono<HonoAppContext>();

// get household members
householdMemberRouter.get("/",  memberGuard, async (c) => {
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
                        image: true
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

// get household member details
householdMemberRouter.get("/:memberId", memberGuard, async (c) => {
    const householdId = c.req.param('householdId');
    const memberId = c.req.param('memberId');

    try {
        const member = await prisma.householdMember.findFirst({
            where: { householdId, id: memberId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true
                    }
                }
            }
        });

        if (!member) {
            return c.json({ error: "Household member not found" }, 404);
        }

        return c.json(member);
    } catch (e) {
        console.error("Error fetching household member:", e);
        return c.json({ error: "Failed to fetch household member" }, 500);
    }
});

// remove household member
householdMemberRouter.delete("/:memberId", adminGuard, async (c) => {
    const householdId = c.req.param('householdId');
    const memberId = c.req.param('memberId');

    try {
        const deletedMember = await prisma.householdMember.deleteMany({
            where: { householdId, id: memberId },
        });

        if (deletedMember.count === 0) {
            return c.json({ error: "Household member not found" }, 404);
        }

        return c.json({ message: "Household member removed successfully" });
    } catch (e) {
        console.error("Error removing household member:", e);
        return c.json({ error: "Failed to remove household member" }, 500);
    }
});

export default householdMemberRouter;
