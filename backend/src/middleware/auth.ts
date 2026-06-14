import type { RequestHandler } from "express";
import { ACCESS_COOKIE, verifyAccessToken } from "../services/authService.js";
import { HttpError } from "./errorHandler.js";

/** Require a valid, allowlisted session. Attaches userId + jti to the request. */
export const requireAuth: RequestHandler = async (req, _res, next) => {
  try {
    const token = req.cookies?.[ACCESS_COOKIE] as string | undefined;
    if (!token) {
      throw new HttpError(401, "UNAUTHORIZED", "Not authenticated");
    }
    const payload = await verifyAccessToken(token);
    if (!payload) {
      throw new HttpError(401, "UNAUTHORIZED", "Not authenticated");
    }
    req.userId = payload.sub;
    req.jti = payload.jti;
    next();
  } catch (err) {
    next(err);
  }
};
