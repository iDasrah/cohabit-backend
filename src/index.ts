import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { prisma } from "./lib/prisma";
import {auth} from "./lib/auth";

const app = new Hono().basePath("/api");

app.on(["POST", "GET"], "/auth/**", (c) => auth.handler(c.req.raw));

app.get("/", (c) => {
  return c.json({
    message: "hello cohabit!",
  });
});

app.get("/users", async (c) => {
  const users = await prisma.user.findMany({
    take: 10,
    orderBy: {
      createdAt: "desc",
    },
  });

  return c.json(users);
});

const rawPort = (process.env.PORT ?? "").trim();
const parsedPort = rawPort.length > 0 ? Number(rawPort) : Number.NaN;
const port =
  Number.isInteger(parsedPort) && parsedPort >= 0 && parsedPort <= 65535 ? parsedPort : 3000;
serve({
  fetch: app.fetch,
  port,
});

console.log(`Server running at http://localhost:${port}`);
