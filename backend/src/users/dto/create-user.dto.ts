import { IsString, IsEmail, MinLength, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../enums/role.enum';

export class CreateUserDto {
  @ApiProperty({
    example: 'Saad Ahmed',
    description: 'Full name of the user',
    minLength: 3,
  })
  @IsString()
  @MinLength(3, { message: 'Name must be at least 3 characters long' })
  name!: string;

  @ApiProperty({
    example: 'example@gmail.com',
    description: 'Email address of the user',
  })
  @IsEmail({}, { message: 'Invalid email format' })
  email!: string;

  @ApiProperty({
    example: 'mypassword123',
    description: 'User password (will be hashed before saving)',
    minLength: 6,
  })
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password!: string;

  @ApiProperty({
    example: Role.MEMBER,
    description: 'Role assigned to the user',
    enum: Role,
    default: Role.MEMBER,
  })
  @IsEnum(Role, { message: 'Role must be one of: admin, librarian, member' })
  @IsOptional()
  role?: Role;
}
