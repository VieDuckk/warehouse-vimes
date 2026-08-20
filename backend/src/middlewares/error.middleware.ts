import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors/app-error";

export function errorMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  console.error(error);

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      error: {
        message: error.message,
      },
    });
  }

  if (error instanceof ZodError) {
    const message = (error.issues || []).map((e) => e.message).join(", ");
    return res.status(400).json({
      success: false,
      error: {
        message,
        details: error.issues,
      },
    });
  }

  return res.status(500).json({
    success: false,
    error: {
      message: "Internal server error",
    },
  });
}
