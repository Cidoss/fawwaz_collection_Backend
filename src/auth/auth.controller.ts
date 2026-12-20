import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { Public } from './decorators/public.decorator.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { type AuthUser } from './auth.types.js';

/** Batas percobaan dibaca saat request masuk, agar bisa diatur lewat .env. */
const loginLimit = () => Number(process.env.LOGIN_RATE_LIMIT || 5);
const registerLimit = () => Number(process.env.REGISTER_RATE_LIMIT || 10);
const ONE_MINUTE = 60_000;

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  // Rate limiting: maksimal 10 registrasi per menit per alamat IP
  @Throttle({ default: { limit: registerLimit, ttl: ONE_MINUTE } })
  @Post('register') // POST /auth/register
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Public()
  // Rate limiting: maksimal 5 percobaan login per menit per alamat IP → lebih dari itu 429
  @Throttle({ default: { limit: loginLimit, ttl: ONE_MINUTE } })
  @Post('login') // POST /auth/login
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('me') // GET /auth/me (endpoint privat: wajib Authorization: Bearer <token>)
  me(@CurrentUser() user: AuthUser) {
    return this.authService.me(user.sub);
  }
}
