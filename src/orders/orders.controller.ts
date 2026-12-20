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

const ORDER_STATUS_ENUM = Object.fromEntries(ORDER_STATUSES.map((s) => [s, s]));

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post() // POST /orders
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @Get() // GET /orders?status=BARU
  findAll(
    @Query('status', new ParseEnumPipe(ORDER_STATUS_ENUM, { optional: true }))
    status?: OrderStatus,
  ) {
    return this.ordersService.findAll(status);
  }

  // Harus di atas ':id' agar "stats" tidak dianggap sebagai id pesanan
  @Get('stats') // GET /orders/stats
  getStats() {
    return this.ordersService.getStats();
  }

  @Get(':id') // GET /orders/ORD-20261220-0001
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id/status') // PATCH /orders/ORD-20261220-0001/status
  updateStatus(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.ordersService.updateStatus(id, dto);
  }
}
