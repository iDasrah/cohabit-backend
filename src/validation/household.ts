import {z} from "zod";
import {HouseholdMemberRole, HouseholdMode} from "../generated/prisma/enums";

export const createHouseholdSchema = z.object({
    name: z.string().min(1, "Household name is required"),
    mode: z.enum(HouseholdMode, {
        error: "Invalid household mode. Must be either 'TRUST' or 'STRICT'",
    }).optional()
});

export const joinHouseholdSchema = z.object({
    sessionToken: z.string().min(1, "Session token is required"),
    inviteCode: z.string().min(1, "Invite code is required"),
    role: z.enum(HouseholdMemberRole, {
        error: "Invalid household member role. Must be either 'ADMIN' or 'MEMBER'",
    }).optional()
});