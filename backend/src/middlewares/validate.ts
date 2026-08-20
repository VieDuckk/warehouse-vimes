import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";
import { AppError } from "../errors/app-error";
import { CreateProductSchema } from "../modules/products/product.types";
import { idParamSchema } from "../common/schemas/common.schema";

export interface ValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

export function validate(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query) as any;
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as any;
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const firstIssue = error.issues?.[0];
        const message = firstIssue?.message || "Validation error";
        return next(new AppError(400, message));
      }
      next(error);
    }
  };
}

export function validateBody(schema: ZodSchema) {
  return validate({ body: schema });
}

export function validateParams(schema: ZodSchema) {
  return validate({ params: schema });
}

export function validateQuery(schema: ZodSchema) {
  return validate({ query: schema });
}

// Backward-compatible helpers for existing routes and tests
export function validateCreateProduct(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  return validateBody(CreateProductSchema)(req, res, next);
}

export function validateId(req: Request, res: Response, next: NextFunction) {
  return validateParams(idParamSchema)(req, res, next);
}
