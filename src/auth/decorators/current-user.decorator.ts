import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { type AuthRequest, type AuthUser } from '../auth.types.js';

/** Mengambil user dari token yang sudah diverifikasi guard: @CurrentUser() user: AuthUser */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser | undefined =>
    ctx.switchToHttp().getRequest<AuthRequest>().user,
);
