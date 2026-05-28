import {Hono} from "hono";
import type {HonoAppContext} from "../types/api";
import prisma from "../lib/prisma";
import {assignTaskSchema, completeTaskSchema, createTaskSchema} from "../validation/task";

const taskRouter = new Hono<HonoAppContext>();

// get all tasks for a household
taskRouter.get('/', async (c) => {
    const householdId = c.req.param('householdId');
    const session = c.get("session");
    const user = c.get("user");

    if (!session || !user) {
        return c.json({ error: "Unauthorized" }, 401);
    }

    const tasks = await prisma.task.findMany({
        where: {
            householdId,
        },
    });

    return c.json(tasks);
});

// get a specific task by id
taskRouter.get('/:taskId', async (c) => {
    const householdId = c.req.param('householdId');
    const taskId = c.req.param('taskId');
    const session = c.get("session");
    const user = c.get("user");

    if (!session || !user) {
        return c.json({ error: "Unauthorized" }, 401);
    }

    const task = await prisma.task.findFirst({
        where: {
            id: taskId,
            householdId,
        },
    });

    if (!task) {
        return c.json({ error: "Task not found" }, 404);
    }

    return c.json(task);
});

// create a new task
taskRouter.post('/', async (c) => {
    const body = await c.req.json();
    const session = c.get("session");
    const user = c.get("user");

    if (!session || !user) {
        return c.json({ error: "Unauthorized" }, 401);
    }

    try {
        const data = createTaskSchema.parse(body);

        const newTask = await prisma.task.create({
            data: {
                ...data,
            },
        });

        return c.json(newTask, 201);
    } catch (e) {
        console.error("Error creating task:", e);
        return c.json({ error: "Error creating task" }, 500);
    }
});

// update a task by id
taskRouter.put('/:taskId', async (c) => {
    const body = await c.req.json();
    const session = c.get("session");
    const user = c.get("user");
    const taskId = c.req.param('taskId');

    if (!session || !user) {
        return c.json({ error: "Unauthorized" }, 401);
    }

    try {
        const data = createTaskSchema.partial().parse(body);

        const updatedTask = await prisma.task.update({
            where: {
                id: taskId,
            },
            data: {
                ...data,
            },
        });

        return c.json(updatedTask);
    } catch (e) {
        console.error("Error updating task:", e);
        return c.json({ error: "Error updating task" }, 500);
    }
});

// delete a task by id
taskRouter.delete('/:taskId', async (c) => {
    const session = c.get("session");
    const user = c.get("user");
    const taskId = c.req.param('taskId');

    if (!session || !user) {
        return c.json({ error: "Unauthorized" }, 401);
    }

    try {
        const household = await prisma.task.findUnique({
           where: {
               id: taskId,
           },
           select: {
               householdId: true,
           }
        });

        const userRole = await prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId: user.id,
                    householdId: household?.householdId ?? "",
                }
            }
        });

        if (!userRole || userRole.role !== "ADMIN") {
            return c.json({ error: "Forbidden" }, 403);
        }

        await prisma.task.delete({
            where: {
                id: taskId,
            },
        });

        return c.json({ message: "Task deleted successfully" });
    } catch (e) {
        console.error("Error deleting task:", e);
        return c.json({ error: "Error deleting task" }, 500);
    }
});

// assign a task
taskRouter.put('/:taskId/assign', async (c) => {
    const body = await c.req.json();
    const session = c.get("session");
    const user = c.get("user");
    const taskId = c.req.param('taskId');

    if (!session || !user) {
        return c.json({ error: "Unauthorized" }, 401);
    }

    try {
        const {assigneeId} = assignTaskSchema.parse(body);

        const updatedTask = await prisma.task.update({
            where: {
                id: taskId,
            },
            data: {
                currentAssignee: {
                    connect: {
                        id: assigneeId,
                    }
                }
            }
        });

        return c.json(updatedTask);
    } catch (e) {
        console.error("Error assigning task:", e);
        return c.json({ error: "Error assigning task" }, 500);
    }
});

// complete a task
taskRouter.put('/:taskId/complete', async (c) => {
    const body = await c.req.json();
    const session = c.get("session");
    const user = c.get("user");
    const taskId = c.req.param('taskId');

    if (!session || !user) {
        return c.json({ error: "Unauthorized" }, 401);
    }

    try {
        const data = completeTaskSchema.parse(body);

        const household = await prisma.task.findUnique({
            where: {
                id: taskId,
            },
            select: {
                householdId: true,
            }
        });

        const member = await prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId: user.id,
                    householdId: household?.householdId ?? "",
                }
            }
        });

        const updatedTask = await prisma.task.update({
            where: {
                id: taskId,
            },
            data: {
                status: "DONE",
            }
        });

        const taskCompletion = await prisma.taskCompletion.create({
            data: {
                task: {
                    connect: {
                        id: taskId,
                    }
                },
                member: {
                    connect: {
                        id: member?.id ?? "",
                    }
                },
                ...data
            }
        });

        return c.json({updatedTask, taskCompletion});
    } catch (e) {
        console.error("Error completing task:", e);
        return c.json({ error: "Error completing task" }, 500);
    }
});

export default taskRouter;