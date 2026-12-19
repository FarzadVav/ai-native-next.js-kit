import { auth } from "@/services/auth/auth";

export type UserSession = typeof auth.$Infer.Session;

export type UserDTO = Pick<
  UserSession["user"],
  | "id"
  | "name"
  | "image"
  | "phoneNumber"
  | "phoneNumberVerified"
  | "firstName"
  | "lastName"
  | "nationalCode"
  | "isBlocked"
  | "role"
>;

export type UserKycDTO = {
  firstName: string | null;
  lastName: string | null;
  nationalCode: string | null;
};

export type UpdateUserKycInput = {
  firstName: string;
  lastName: string;
  nationalCode: string;
};

export type AdminUserRole = NonNullable<UserDTO["role"]>;

export type AdminUserDTO = {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  phoneNumberVerified: boolean;
  firstName: string | null;
  lastName: string | null;
  nationalCode: string | null;
  isBlocked: boolean;
  role: AdminUserRole;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateAdminUserInput = {
  name: string;
  phoneNumber: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  nationalCode?: string;
  role: AdminUserRole;
};

export type UpdateAdminUserInput = {
  id: string;
  name: string;
  phoneNumber: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  nationalCode?: string;
  role: AdminUserRole;
};

export type AdminUsersSummaryDTO = {
  totalUsers: number;
  adminCount: number;
  regularUserCount: number;
  blockedUserCount: number;
};
