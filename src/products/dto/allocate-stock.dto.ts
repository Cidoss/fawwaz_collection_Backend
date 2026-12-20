import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min, ValidateNested } from 'class-validator';

export class SizeAllocationMapDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  S?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  M?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  L?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  XL?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  XXL?: number;
}

export class AllocateStockDto {
  @ValidateNested()
  @Type(() => SizeAllocationMapDto)
  allocations: SizeAllocationMapDto;
}
