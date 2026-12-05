import { auth } from "@/services/auth/auth";

export type UserSession = typeof auth.$Infer.Session;

export type UserDTO = Pick<
  UserSession["user"],
  "id" | "name" | "image" | "phoneNumber" | "phoneNumberVerified" | "role"
>;
