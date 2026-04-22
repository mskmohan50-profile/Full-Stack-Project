import { Role } from "../config/roles";
import bcrypt from "bcryptjs";

export const users = [
  {
    id: "1",
    email: "admin@test.com",
    password: bcrypt.hashSync("admin123", 10),
    role: Role.ADMIN
  },
  {
    id: "2",
    email: "editor@test.com",
    password: bcrypt.hashSync("editor123", 10),
    role: Role.EDITOR
  }
];