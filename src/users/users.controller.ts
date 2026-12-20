import { Controller, Get, ParseEnumPipe, Query } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { UserRole } from '../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller('users')
@Roles('OWNER', 'ADMIN')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get() // GET /users?role=CUSTOMER (jumlah pelanggan di dashboard)
  findAll(
    @Query('role', new ParseEnumPipe(UserRole, { optional: true }))
    role?: UserRole,
  ) {
    return this.usersService.findAll(role);
  }
}
