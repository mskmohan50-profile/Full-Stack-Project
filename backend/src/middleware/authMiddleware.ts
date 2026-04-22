import type { Request, Response, NextFunction } from "express";
import { Role } from "../config/roles";

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      status: 401,
      error: "Unauthorized",
      message: "Missing or malformed Authorization header. Expected: Bearer <token>",
    });
    return;
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    res.status(401).json({
      status: 401,
      error: "Unauthorized",
      message: "Token is empty.",
    });
    return;
  }

  let role: Role;

  if (token === "admin") {
    role = Role.ADMIN;
  } else if (token === "editor") {
    role = Role.EDITOR;
  } else {
    role = Role.CONTRIBUTOR;
  }

  req.user = {
    id: "user-002",
    role,
  };

  next();
}