import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto.js';
import { ORDER_STATUSES, type OrderStatus } from './entities/order.entity.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { type AuthUser } from '../auth/auth.types.js';

const ORDER_STATUS_ENUM = Object.fromEntries(ORDER_STATUSES.map((s) => [s, s]));

// Semua rute pesanan wajib login (tidak ada @Public)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post() // POST /orders — dicatat atas nama user yang login
  create(
    @Body() createOrderDto: CreateOrderDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.ordersService.create(createOrderDto, user);
  }

  @Get() // GET /orders?status=BARU — staf: semua; pelanggan: miliknya
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('status', new ParseEnumPipe(ORDER_STATUS_ENUM, { optional: true }))
    status?: OrderStatus,
  ) {
    return this.ordersService.findAllFor(user, status);
  }

  // Harus di atas ':id' agar "stats" tidak dianggap sebagai id pesanan
  @Get('stats') // GET /orders/stats (staf)
  @Roles('OWNER', 'ADMIN')
  getStats() {
    return this.ordersService.getStats();
  }

  @Get(':id') // GET /orders/ORD-20261220-0001
  findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.ordersService.findOne(id, user);
  }

  @Patch(':id/status') // PATCH /orders/ORD-20261220-0001/status
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.ordersService.updateStatus(id, dto, user);
  }
}
