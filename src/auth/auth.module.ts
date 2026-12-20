import { Logger, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

const DEV_SECRET = 'fawwaz-dev-secret-JANGAN-dipakai-di-produksi';

@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      global: true,
      useFactory: () => {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
          if (process.env.NODE_ENV === 'production') {
            throw new Error('JWT_SECRET wajib di-set di environment produksi.');
          }
          new Logger('AuthModule').warn(
            'JWT_SECRET belum di-set, memakai secret pengembangan. Wajib diganti sebelum online.',
          );
        }
        return {
          secret: secret || DEV_SECRET,
          signOptions: {
            expiresIn: (process.env.JWT_EXPIRES_IN || '1d') as '1d',
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
