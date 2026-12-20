import { SetMetadata } from '@nestjs/common';
import { type UserRole } from '../../generated/prisma/enums.js';

export const ROLES_KEY = 'roles';

/** Membatasi rute untuk role tertentu, contoh: @Roles('OWNER', 'ADMIN'). */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
