import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  IsPhoneNumber,
  IsEnum,
  IsOptional,
  Matches,
} from 'class-validator'
import { Transform } from 'class-transformer'
import { UserRole } from '../../users/schemas/user.schema'

export class RegisterDto {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @Transform(({ value }: { value: string }) => value?.toLowerCase()?.trim())
  email: string

  @IsString({ message: 'Password must be a string' })
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(50, { message: 'Password must not exceed 50 characters' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character',
  })
  password: string

  @IsString({ message: 'First name must be a string' })
  @MinLength(2, { message: 'First name must be at least 2 characters long' })
  @MaxLength(30, { message: 'First name must not exceed 30 characters' })
  @Transform(({ value }: { value: string }) => value?.trim())
  firstName: string

  @IsString({ message: 'Last name must be a string' })
  @MinLength(2, { message: 'Last name must be at least 2 characters long' })
  @MaxLength(30, { message: 'Last name must not exceed 30 characters' })
  @Transform(({ value }: { value: string }) => value?.trim())
  lastName: string

  @IsPhoneNumber('IN', {
    message: 'Please provide a valid Indian phone number',
  })
  @Transform(({ value }: { value: string }) => value?.trim())
  phone: string

  @IsOptional()
  @IsEnum([UserRole.CUSTOMER], { message: 'Role must be customer' })
  role?: UserRole = UserRole.CUSTOMER
}
