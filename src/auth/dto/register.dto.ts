import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class RegisterDto {
  @Transform(trimString)
  @IsString()
  @MinLength(2, { message: 'Nama minimal 2 karakter.' })
  @MaxLength(100)
  name: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @Matches(/^[a-z0-9_.]{3,30}$/, {
    message:
      'Username 3–30 karakter, hanya huruf, angka, titik, dan garis bawah.',
  })
  username: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'Format email tidak valid.' })
  @Matches(/@gmail\.com$/, {
    message: 'Gunakan alamat email @gmail.com yang valid.',
  })
  gmail: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @Matches(/^(\+62|62|0)8[0-9]{7,12}$/, {
    message: 'Nomor HP harus nomor Indonesia yang valid, contoh 081234567890.',
  })
  phone?: string;

  @IsString()
  @MinLength(8, { message: 'Password minimal 8 karakter.' })
  // bcrypt cuma baca 72 byte pertama
  @MaxLength(72, { message: 'Password maksimal 72 karakter.' })
  password: string;
}
