import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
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
  price: number;

  @IsInt({ message: 'Stok harus berupa bilangan bulat.' })
  @Min(0, { message: 'Stok tidak boleh negatif.' })
  stock: number;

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
