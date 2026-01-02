import { InputType, Field } from '@nestjs/graphql';
import { Role } from '../../users/enums/role.enum';
import { IsEmail, IsString, MinLength, IsOptional, IsEnum } from 'class-validator';

@InputType()
export class SignupInput {
  @Field()
  @IsEmail({}, { message: 'Invalid email format' })
  email: string;

  @Field()
  @IsString()
  @MinLength(3, { message: 'Name must be at least 3 characters long' })
  name: string;

  @Field()
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password: string;

  @Field(() => String, { nullable: true })
  @IsEnum(Role, { message: 'Role must be one of: admin, librarian, member' })
  @IsOptional()
  role?: Role;
}
