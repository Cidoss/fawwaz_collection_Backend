import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { type UserRole } from '../../generated/prisma/enums.js';
import { type AuthRequest, type AuthUser } from '../auth.types.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { ROLES_KEY } from '../decorators/roles.decorator.js';

// dicek sebelum masuk controller: gak ada token / token salah = 401, role gak cocok = 403
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC_KEY,
      targets,
    );
    const roles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      targets,
    );

    const request = context.switchToHttp().getRequest<AuthRequest>();
    const token = this.extractBearerToken(request);

    if (token) {
      try {
        request.user = await this.jwtService.verifyAsync<AuthUser>(token);
      } catch {
        // token palsu atau expired
        if (!isPublic) {
          throw new UnauthorizedException(
            'Sesi tidak valid atau sudah kedaluwarsa. Silakan login ulang.',
          );
        }
      }
    }

    if (isPublic) return true;

    if (!request.user) {
      throw new UnauthorizedException('Silakan login terlebih dahulu.');
    }
    if (roles?.length && !roles.includes(request.user.role)) {
      throw new ForbiddenException(
        'Anda tidak memiliki akses untuk tindakan ini.',
      );
    }
    return true;
  }

  private extractBearerToken(request: AuthRequest): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' && token ? token : undefined;
  }
}
