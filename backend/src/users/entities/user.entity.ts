import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Invoice } from 'src/invoices/entities/invoice.entity';
import { Role } from '../enums/role.enum';

@Entity()
@ObjectType()
export class User {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column({ unique: true })
  email: string;

  @Field()
  @Column()
  name: string;

  // @Field()
  @Column()
  password: string;

  @Field(() => String)
  @Column({
    type: 'enum',
    enum: Role,
    default: Role.MEMBER,
  })
  role: Role;

  //@OneToMany(() => Invoice, invoice => invoice.user)
  //invoices: Invoice[];
}
