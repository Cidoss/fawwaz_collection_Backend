import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @MinLength(1, { message: 'Username wajib diisi.' })
  @MaxLength(30)
  username: string;

  @IsString()
  @MinLength(1, { message: 'Password wajib diisi.' })
  @MaxLength(72)
  password: string;
}
