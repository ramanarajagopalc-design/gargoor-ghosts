import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { askGuide, checkPhoto } from "./ai.server";

const guideInput = z.object({
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().min(1).max(2000) }))
    .min(1)
    .max(16),
  context: z.string().max(2500),
});

export const guideReply = createServerFn({ method: "POST" })
  .inputValidator((d) => guideInput.parse(d))
  .handler(async ({ data }) => askGuide(data.history, data.context));

const photoInput = z.object({
  image: z
    .string()
    .max(900_000)
    .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/),
  expected: z.string().min(3).max(300),
});

export const verifyPhoto = createServerFn({ method: "POST" })
  .inputValidator((d) => photoInput.parse(d))
  .handler(async ({ data }) => checkPhoto(data.image, data.expected));
