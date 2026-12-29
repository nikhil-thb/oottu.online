import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Ananya Nair' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name: string;

  @ApiProperty({ example: 'contributor@example.org' })
  @IsEmail()
  @MaxLength(160)
  email: string;

  @ApiProperty({ example: 'StrongPassword123!' })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  @ApiProperty({ required: false, example: 'en' })
  @IsOptional()
  @IsString()
  @IsIn(['en', 'hi', 'ml'])
  preferredLang?: string;
}

export class LoginDto {
  @ApiProperty({ example: 'contributor@example.org' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'StrongPassword123!' })
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password: string;
}
