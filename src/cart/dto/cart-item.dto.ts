import { IsIn, IsInt, IsString, Max, Min, MinLength } from 'class-validator';
import {
  PRODUCT_SIZES,
  type ProductSize,
} from '../../products/entities/product.entity.js';

/** Sama dengan bentuk cartLines di frontend: { variantId, size, quantity }. */
export class AddCartItemDto {
  @IsString()
  @MinLength(1, { message: 'variantId wajib diisi.' })
  variantId: string;

  @IsIn(PRODUCT_SIZES, {
    message: 'Ukuran harus salah satu dari S, M, L, XL, XXL.',
  })
  size: ProductSize;

  @IsInt({ message: 'Jumlah harus berupa bilangan bulat.' })
  @Min(1, { message: 'Jumlah pembelian minimal 1.' })
  @Max(100, { message: 'Jumlah per baris maksimal 100.' })
  quantity: number;
}

/**
 * quantity 0 = hapus baris (sama dengan perilaku tombol − di frontend).
 * Sengaja tidak mewarisi AddCartItemDto: aturan @Min(1) induk akan ikut terbawa.
 */
export class UpdateCartItemDto {
  @IsString()
  @MinLength(1, { message: 'variantId wajib diisi.' })
  variantId: string;

  @IsIn(PRODUCT_SIZES, {
    message: 'Ukuran harus salah satu dari S, M, L, XL, XXL.',
  })
  size: ProductSize;

  @IsInt({ message: 'Jumlah harus berupa bilangan bulat.' })
  @Min(0, { message: 'Jumlah tidak boleh negatif.' })
  @Max(100, { message: 'Jumlah per baris maksimal 100.' })
  quantity: number;
}
