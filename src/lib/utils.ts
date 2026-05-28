import prisma from "./prisma";

export async function createUniqueInviteCode(length: number = 6): Promise<string> {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const maxAttempts = 10;
    let inviteCode: string;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        inviteCode = Array.from({ length }, () => characters[Math.floor(Math.random() * characters.length)]).join("");

        const existingCode = await prisma.household.findUnique({
            where: { inviteCode },
            select: { id: true },
        });

        if (!existingCode) {
            return inviteCode;
        }
    }

    throw new Error("Failed to generate a unique invite code after multiple attempts.");
}