import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService, type PublicUser } from '../users/users.service.js';
import { type AuthUser } from './auth.types.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { verifyPassword } from './password.util.js';

export interface AuthResult {
  accessToken: string;
  tokenType: 'Bearer';
  user: PublicUser;
}

/**
 * Hash palsu untuk username yang tidak terdaftar, supaya waktu respons login
 * sama saja dengan username yang ada (penyerang tidak bisa menebak username dari selisih waktu).
 */
const DUMMY_HASH =
  '$2b$10$CwTycUXWue0Thq9StjUM0uJ8.1Zpq2mJ9eX6s0lW3Qy8tO7q1G3hS';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  /** Registrasi publik selalu membuat akun CUSTOMER (tidak bisa mendaftar sebagai admin). */
  async register(dto: RegisterDto): Promise<AuthResult> {
    // Field ditulis satu per satu: role selalu CUSTOMER, apa pun yang dikirim client
    const user = await this.usersService.create({
      name: dto.name,
      username: dto.username,
      gmail: dto.gmail,
      phone: dto.phone,
      password: dto.password,
      role: 'CUSTOMER',
    });
    return this.issueToken(user);
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const found = await this.usersService.findForLogin(dto.username);
    const passwordOk = await verifyPassword(
      dto.password,
      found?.passwordHash ?? DUMMY_HASH,
    );

    // Pesan sama untuk username salah maupun password salah
    if (!found || !passwordOk) {
      throw new UnauthorizedException(
        'Login ditolak. Username atau password tidak sesuai.',
      );
    }

    const { passwordHash: _hash, ...user } = found;
    return this.issueToken(user);
  }

  me(userId: string): Promise<PublicUser> {
    return this.usersService.findById(userId);
  }

  /** Menerbitkan JWT yang ditandatangani dengan JWT_SECRET. */
  private async issueToken(user: PublicUser): Promise<AuthResult> {
    const payload: AuthUser = {
      sub: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
    };
    return {
      accessToken: await this.jwtService.signAsync(payload),
      tokenType: 'Bearer',
      user,
    };
  }
}
