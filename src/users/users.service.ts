import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma, type UserRole } from '../generated/prisma/client.js';
import { hashPassword } from '../auth/password.util.js';

/** Field yang aman dikirim ke client. passwordHash sengaja tidak pernah dipilih. */
export const publicUserSelect = {
  id: true,
  name: true,
  username: true,
  gmail: true,
  phone: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export type PublicUser = Prisma.UserGetPayload<{
  select: typeof publicUserSelect;
}>;

export interface CreateUserInput {
  name: string;
  username: string;
  gmail: string;
  phone?: string | null;
  password: string;
  role: UserRole;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateUserInput): Promise<PublicUser> {
    const username = input.username.trim().toLowerCase();
    const gmail = input.gmail.trim().toLowerCase();

    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ username }, { gmail }] },
      select: { username: true },
    });
    if (existing) {
      throw new ConflictException(
        existing.username === username
          ? 'Username sudah digunakan. Silakan pilih username lain.'
          : 'Email sudah terdaftar.',
      );
    }

    try {
      return await this.prisma.user.create({
        data: {
          name: input.name.trim(),
          username,
          gmail,
          phone: input.phone ?? null,
          role: input.role,
          // Yang disimpan hanya hash bcrypt, bukan password asli
          passwordHash: await hashPassword(input.password),
        },
        select: publicUserSelect,
      });
    } catch (error) {
      // Dua pendaftaran bersamaan dengan username/email yang sama
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Username atau email sudah terdaftar.');
      }
      throw error;
    }
  }

  /** Dipakai saat login: satu-satunya tempat passwordHash dibaca dari database. */
  findForLogin(username: string) {
    return this.prisma.user.findUnique({
      where: { username: username.trim().toLowerCase() },
      select: { ...publicUserSelect, passwordHash: true },
    });
  }

  async findById(id: string): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: publicUserSelect,
    });
    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan.');
    }
    return user;
  }

  findAll(role?: UserRole): Promise<PublicUser[]> {
    return this.prisma.user.findMany({
      where: { role },
      select: publicUserSelect,
      orderBy: { createdAt: 'desc' },
    });
  }
}
