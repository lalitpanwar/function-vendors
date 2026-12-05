import { z } from "zod";

export const NOTIFICATION_TITLE_MAX = 80;
export const NOTIFICATION_MESSAGE_MAX = 500;

export const sendNotificationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { message: "Please add a short title." })
    .max(NOTIFICATION_TITLE_MAX, { message: `Keep the title under ${NOTIFICATION_TITLE_MAX} characters.` }),
  message: z
    .string()
    .trim()
    .min(1, { message: "Please write a message." })
    .max(NOTIFICATION_MESSAGE_MAX, { message: `Keep the message under ${NOTIFICATION_MESSAGE_MAX} characters.` }),
});
