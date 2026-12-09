import type { UserDTO } from "@/features/user/user.types";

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
