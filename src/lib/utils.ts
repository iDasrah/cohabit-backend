import prisma from "./prisma";
import type {TaskRecurrence} from "../generated/prisma/enums";
import {addDays} from "date-fns";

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

export function getNextDueDate(currentDueDate: Date, recurrence: TaskRecurrence) {
    switch (recurrence) {
        case "DAILY":
            return addDays(currentDueDate, 1);
        case "WEEKLY":
            return addDays(currentDueDate, 7);
        case "MONTHLY":
            return addDays(currentDueDate, 30);
        default:
            throw new Error("Invalid task recurrence type");
    }
}

export function shuffleArray<T>(array: T[]): T[] {
    let currentIndex = array.length;

    while (currentIndex !== 0) {
        const randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;

        [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }

    return array;
}