import { InputType, Field } from '@nestjs/graphql';
import { Role } from '../enums/role.enum';
import { IsString, IsEmail, MinLength, IsOptional, IsEnum } from 'class-validator';

@InputType()
export class CreateUserInput {
  @Field()
  @IsString()
  @MinLength(3, { message: 'Name must be at least 3 characters long' })
  name: string;

  @Field()
  @IsEmail({}, { message: 'Invalid email format' })
  email: string;

  @Field()
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password: string;

  @Field(() => String, { nullable: true })
  @IsEnum(Role, { message: 'Role must be one of: admin, librarian, member' })
  @IsOptional()
  role?: Role;
}

