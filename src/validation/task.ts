import {z} from "zod";
import {TaskRecurrence, TaskStatus} from "../generated/prisma/enums";

export const createTaskSchema = z.object({
    title: z.string().min(1, "Task title is required"),
    description: z.string().optional(),
    recurrence: z.enum(TaskRecurrence, {
        error: "Invalid task recurrence. Must be 'UNIQUE', 'DAILY', 'WEEKLY', or 'MONTHLY'",
    }).optional(),
    status: z.enum(TaskStatus, {
        error: "Invalid task status. Must be 'TODO', 'PENDING', or 'DONE'",
    }).optional(),
    rotationOrder: z.array(z.string()).optional(),
    currentAssigneeId: z.string().optional(),
    dueDate: z.iso.datetime()
});

export const updateTaskSchema = z.object({
    title: z.string().min(1, "Task title is required").optional(),
    description: z.string().optional(),
    recurrence: z.enum(TaskRecurrence, {
        error: "Invalid task recurrence. Must be 'UNIQUE', 'DAILY', 'WEEKLY', or 'MONTHLY'",
    }).optional(),
    status: z.enum(TaskStatus, {
        error: "Invalid task status. Must be 'TODO', 'PENDING', or 'DONE'",
    }).optional(),
    rotationOrder: z.array(z.string()).optional(),
    currentAssigneeId: z.string().optional(),
    dueDate: z.iso.datetime().optional()
});

export const assignTaskSchema = z.object({
    assigneeId: z.string().min(1, "Assignee ID is required"),
});

export const completeTaskSchema = z.object({
    photoBefore: z.string().optional(),
    photoAfter: z.string().optional(),
    comment: z.string().optional(),
});