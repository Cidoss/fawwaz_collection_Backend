import { type Request } from 'express';
import { type UserRole } from '../generated/prisma/enums.js';

/** isi token, sub = id user */
export interface AuthUser {
  sub: string;
  username: string;
  name: string;
  role: UserRole;
}

export type AuthRequest = Request & { user?: AuthUser };

export const STAFF_ROLES: readonly UserRole[] = ['OWNER', 'ADMIN'];

export const isStaff = (role?: UserRole): boolean =>
  role !== undefined && STAFF_ROLES.includes(role);
