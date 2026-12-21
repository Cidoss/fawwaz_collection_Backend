import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { type AuthRequest, type AuthUser } from '../auth.types.js';

/** ambil user dari token yang udah dicek guard */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser | undefined =>
    ctx.switchToHttp().getRequest<AuthRequest>().user,
);
