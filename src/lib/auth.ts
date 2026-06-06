import {betterAuth} from "better-auth";
import {prismaAdapter} from "@better-auth/prisma-adapter";
import prisma from "./prisma";
import {expo} from "@better-auth/expo";
import {bearer} from "better-auth/plugins";

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: 'postgresql'
    }),
    plugins: [expo(), bearer()],
    emailAndPassword: {
        enabled: true
    },
    trustedOrigins: ["cohabit://"]
});