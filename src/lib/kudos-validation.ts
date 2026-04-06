import { z } from "zod";
import { MESSAGE_MAX } from "./constants";

export const createKudosSchema = z.object({
  to_user_id: z.string().min(1, "Recipient is required"),
  message: z
    .string()
    .trim()
    .min(1, "Message is required")
    .max(MESSAGE_MAX, `Message must be at most ${MESSAGE_MAX} characters`),
});
