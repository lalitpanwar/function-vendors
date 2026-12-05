import { z } from "zod";

export const REVIEW_MAX_LENGTH = 1000;

export const submitReviewSchema = z.object({
  rating: z.coerce
    .number({ message: "Please choose a rating." })
    .int({ message: "Please choose a rating." })
    .min(1, { message: "Please choose a rating." })
    .max(5, { message: "Rating can be at most 5 stars." }),
  review: z
    .string()
    .trim()
    .max(REVIEW_MAX_LENGTH, { message: `Please keep your review under ${REVIEW_MAX_LENGTH} characters.` })
    .optional()
    .transform((value) => value || null),
});
