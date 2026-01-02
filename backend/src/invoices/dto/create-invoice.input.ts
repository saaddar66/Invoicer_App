import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsNumber, IsOptional, IsDateString } from 'class-validator';

@InputType()
export class CreateInvoiceInput {
  @Field()
  @IsString()
  customerId: string;

  @Field({ nullable: true })
  @IsDateString()
  @IsOptional()
  date?: string;

  @Field()
  @IsNumber()
  total: number;
}

