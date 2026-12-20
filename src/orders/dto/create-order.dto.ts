import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  PRODUCT_SIZES,
  type ProductSize,
} from '../../products/entities/product.entity.js';
import {
  PAYMENT_METHODS,
  SHIPPING_SERVICE_IDS,
  type PaymentMethod,
  type ShippingServiceId,
} from '../entities/order.entity.js';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateOrderItemDto {
  @IsString()
  @MinLength(1, { message: 'variantId wajib diisi.' })
  variantId: string;

  @IsIn(PRODUCT_SIZES, {
    message: 'Ukuran harus salah satu dari S, M, L, XL, XXL.',
  })
  size: ProductSize;

  @IsInt({ message: 'Jumlah harus berupa bilangan bulat.' })
  @Min(1, { message: 'Jumlah pembelian minimal 1.' })
  quantity: number;
}

export class CreateOrderDto {
  @Transform(trimString)
  @IsString()
  @MinLength(3, { message: 'Nama penerima minimal 3 karakter.' })
  @MaxLength(100)
  recipientName: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @Matches(/^(\+62|62|0)8[0-9]{7,12}$/, {
    message: 'Nomor HP harus nomor Indonesia yang valid, contoh 081234567890.',
  })
  phone?: string;

  @Transform(trimString)
  @IsString()
  @MinLength(10, { message: 'Alamat tujuan minimal 10 karakter.' })
  @MaxLength(500)
  address: string;

  @IsIn(SHIPPING_SERVICE_IDS, { message: 'Layanan pengiriman tidak valid.' })
  shippingServiceId: ShippingServiceId;

  @IsOptional()
  @IsIn(PAYMENT_METHODS, { message: 'Metode pembayaran tidak valid.' })
  paymentMethod?: PaymentMethod;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(500)
  note?: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'Pesanan minimal berisi 1 item.' })
  @ArrayMaxSize(50, { message: 'Pesanan maksimal berisi 50 baris item.' })
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}
