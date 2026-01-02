import { InputType, Field, PartialType } from '@nestjs/graphql';
import { CreateProductInput } from './create-product.input';
import { IsString, IsNumber, IsOptional } from 'class-validator';

@InputType()
export class UpdateProductInput extends PartialType(CreateProductInput) {
  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  name?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  description?: string;

  @Field({ nullable: true })
  @IsNumber()
  @IsOptional()
  price?: number;

  @Field({ nullable: true })
  @IsNumber()
  @IsOptional()
  quantity?: number;
}

