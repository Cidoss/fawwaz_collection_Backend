import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { ORDER_STATUSES, type OrderStatus } from '../entities/order.entity.js';

export class UpdateOrderStatusDto {
  @IsIn(ORDER_STATUSES, { message: 'Status pesanan tidak valid.' })
  status: OrderStatus;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(300)
  reason?: string;
}
