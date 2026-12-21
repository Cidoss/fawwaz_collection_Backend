import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { MAX_RECOMMENDED_PRODUCTS } from '../../products/entities/product.entity.js';

// rapikan spasi & buang penanda <<< >>> yang dipakai di prompt
const cleanUserText = ({ value }: { value: unknown }) =>
  typeof value === 'string'
    ? value
        .replace(/<<<|>>>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    : value;

export class CreateRecommendationDto {
  @Transform(cleanUserText)
  @IsString({ message: 'Arahan tren wajib berupa teks.' })
  @MinLength(10, {
    message:
      'Ceritakan tren yang kamu lihat minimal 10 karakter, misalnya model atau motif yang lagi dicari.',
  })
  @MaxLength(300, { message: 'Arahan tren maksimal 300 karakter.' })
  brief: string;
}

export class ApproveRecommendationDto {
  @IsArray({ message: 'Pilih produk yang mau disetujui.' })
  @ArrayMinSize(1, { message: 'Pilih minimal 1 produk untuk disetujui.' })
  @ArrayMaxSize(MAX_RECOMMENDED_PRODUCTS, {
    message: `Maksimal ${MAX_RECOMMENDED_PRODUCTS} produk di Pilihan Toko.`,
  })
  @ArrayUnique({ message: 'Produk yang dipilih tidak boleh dobel.' })
  @IsString({ each: true })
  productIds: string[];
}

export class ProductFinderDto {
  @Transform(cleanUserText)
  @IsString({ message: 'Tulis kebutuhanmu dalam bentuk teks.' })
  @MinLength(5, { message: 'Ceritakan kebutuhanmu minimal 5 karakter.' })
  @MaxLength(300, { message: 'Tulisan maksimal 300 karakter.' })
  message: string;
}
