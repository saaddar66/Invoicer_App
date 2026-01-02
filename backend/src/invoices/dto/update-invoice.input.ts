import { InputType, Field, PartialType } from '@nestjs/graphql';
import { CreateInvoiceInput } from './create-invoice.input';
import { IsString, IsNumber, IsOptional, IsDateString } from 'class-validator';

@InputType()
export class UpdateInvoiceInput extends PartialType(CreateInvoiceInput) {
  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  customerId?: string;

  @Field({ nullable: true })
  @IsDateString()
  @IsOptional()
  date?: string;

  @Field({ nullable: true })
  @IsNumber()
  @IsOptional()
  total?: number;
}

