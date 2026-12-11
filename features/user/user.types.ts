import { auth } from "@/services/auth/auth";

export type UserSession = typeof auth.$Infer.Session;

export type UserDTO = Pick<
  UserSession["user"],
  "id" | "name" | "image" | "phoneNumber" | "phoneNumberVerified" | "role"
>;

export type AdminUserRole = NonNullable<UserDTO["role"]>;

export type AdminUserDTO = {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  phoneNumberVerified: boolean;
  role: AdminUserRole;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateAdminUserInput = {
  name: string;
  phoneNumber: string;
  email?: string;
  role: AdminUserRole;
};

export type UpdateAdminUserInput = {
  id: string;
  name: string;
  phoneNumber: string;
  email?: string;
  role: AdminUserRole;
};

export type AdminUsersSummaryDTO = {
  totalUsers: number;
  adminCount: number;
  regularUserCount: number;
};
