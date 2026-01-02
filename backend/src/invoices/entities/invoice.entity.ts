import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { ObjectType, Field, ID, Float } from '@nestjs/graphql';
import { Customer } from '../../customers/entities/customer.entity';

@ObjectType()
@Entity()
export class Invoice {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field(() => ID)
  @Column('uuid')
  customerId: string;

  @Field(() => Customer, { nullable: true })
  @ManyToOne(() => Customer)
  customer?: Customer;

  @Field({ nullable: true })
  @Column({ type: 'date', nullable: true })
  date?: string;

  @Field(() => Float)
  @Column('decimal')
  total: number;
}
