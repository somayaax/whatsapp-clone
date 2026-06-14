import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { search } from "../services/searchService.js";
import { HttpError } from "../middleware/errorHandler.js";

const searchSchema = z.object({
  q: z.string().min(1),
});

export const usersRouter = Router();

usersRouter.use(requireAuth);

usersRouter.get("/search", async (req, res, next) => {
  try {
    const parsed = searchSchema.safeParse(req.query);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", "Query parameter q is required");
    }
    const result = await search(req.userId!, parsed.data.q);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
