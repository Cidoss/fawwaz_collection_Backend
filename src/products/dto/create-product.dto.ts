import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  Max,
  IsString,
  Matches,
  Min,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import {
  PRODUCT_GROUPS,
  PRODUCT_STATUSES,
  type ProductGroup,
  type ProductStatus,
} from '../entities/product.entity.js';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateProductDto {
  @Transform(trimString)
  @IsString()
  @MinLength(3, { message: 'Nama produk minimal 3 karakter.' })
  name: string;

  @IsString()
  @IsIn(PRODUCT_GROUPS, { message: 'Grup produk tidak valid.' })
  group: ProductGroup;

  @Transform(trimString)
  @IsString()
  @MinLength(2, { message: 'Subjudul motif/warna minimal 2 karakter.' })
  motifSubtitle: string;

  @IsInt({ message: 'Harga harus berupa bilangan bulat.' })
  @Min(50000, { message: 'Harga minimal Rp 50.000.' })
  @Max(100000000, { message: 'Harga maksimal Rp 100.000.000.' })
  price: number;

  @IsOptional()
  @IsInt({ message: 'Harga modal harus berupa bilangan bulat.' })
  @Min(0, { message: 'Harga modal tidak boleh negatif.' })
  costPrice?: number | null;

  /** Opsional, default 10 (form tambah produk di frontend tidak mengirim stok). */
  @IsOptional()
  @IsInt({ message: 'Stok harus berupa bilangan bulat.' })
  @Min(0, { message: 'Stok tidak boleh negatif.' })
  @Max(100000, { message: 'Stok maksimal 100.000.' })
  stock?: number;

  @IsOptional()
  @IsInt({ message: 'Batas stok menipis harus berupa bilangan bulat.' })
  @Min(0, { message: 'Batas stok menipis tidak boleh negatif.' })
  lowStockThreshold?: number;

  @IsOptional()
  @IsBoolean({ message: 'isRecommended harus berupa boolean.' })
  isRecommended?: boolean;

  @IsOptional()
  @IsIn(PRODUCT_STATUSES, { message: 'Status produk tidak valid.' })
  status?: ProductStatus;

  @Transform(trimString)
  @IsString()
  @Matches(/^\/images\/(?!.*\.\.)[a-zA-Z0-9/_\-.]+$/, {
    message: 'Path image harus dimulai dengan /images/ tanpa "..".',
  })
  image: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @Matches(/^\/images\/(?!.*\.\.)[a-zA-Z0-9/_\-.]+$/, {
    message: 'Path modelImage harus dimulai dengan /images/ tanpa "..".',
  })
  modelImage?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  shortTitle?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  groupSubtitle?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  materialMeta?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  description?: string;
}
