import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/jwt";
import { Role } from "../config/roles";

export function authorize(allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {

    if (!req.user) {
      res.status(401).json({
        status:  401,
        error:   "Unauthorized",
        message: "Authentication required.",
      });
      return;
    }

    if (!req.user.role) {
      res.status(403).json({
        status:  403,
        error:   "Forbidden",
        message: "User has no role assigned.",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {  
      res.status(403).json({
        status:  403,
        error:   "Forbidden",
        message: `Role '${req.user.role}' is not permitted.`,
        required: allowedRoles,
      });
      return;
    }

   
    next();
  };
}