import {serve} from "@hono/node-server";
import {Hono} from "hono";
import {cors} from "hono/cors";
import {auth} from "./lib/auth";
import householdRouter from "./handlers/household";
import type {HonoAppContext} from "./types/api";
import taskRouter from "./handlers/task";
import householdMemberRouter from "./handlers/household-member";
import userRouter from "./handlers/user";

const app = new Hono<HonoAppContext>().basePath("/api");

app.use("/auth/*", cors({
    origin: "*",
    allowMethods: ["POST", "GET", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
    credentials: true
}));

app.on(["POST", "GET"], "/auth/*", (c) => auth.handler(c.req.raw));

app.use("*", async (c, next) => {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });

    if (!session) {
        c.set("user", null);
        c.set("session", null);
    } else {
        c.set("user", session.user);
        c.set("session", session.session);
    }
    await next();
});

app.get("/", (c) => {
    return c.json({
        message: "hello cohabit!",
    });
});

app.get("/session", (c) => {
    const session = c.get("session")
    const user = c.get("user")

    if(!user) return c.body(null, 401);

    return c.json({
        session,
        user,
    });
});

app.route('/households/:householdId/tasks', taskRouter);
app.route('/households/:householdId/members', householdMemberRouter);
app.route('/households', householdRouter);
app.route('/me', userRouter);

const rawPort = (process.env.PORT ?? "").trim();
const parsedPort = rawPort.length > 0 ? Number(rawPort) : Number.NaN;
const port =
    Number.isInteger(parsedPort) && parsedPort >= 0 && parsedPort <= 65535 ? parsedPort : 3000;
serve({
    fetch: app.fetch,
    port,
});

console.log(`Server running at http://localhost:${port}`);
