import { initTRPC, TRPCError } from "@trpc/server";
import z, { ZodError } from "zod";
import SuperJson from "superjson";
import { prisma } from "../prisma";

export const createTRPCContext = async () => {
  return {
    prisma,
  };
};

export type Context = Awaited<ReturnType<typeof createTRPCContext>>;

const t = initTRPC.context<Context>().create({
  transformer: SuperJson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

export const router = t.router;
export const publicProcedure = t.procedure;
