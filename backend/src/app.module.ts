import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CustomersModule } from './customers/customers.module';
import { ProductsModule } from './products/products.module';
import { InvoicesModule } from './invoices/invoices.module';

import { User } from './users/entities/user.entity';
import { Customer } from './customers/entities/customer.entity';
import { Product } from './products/entities/product.entity';
import { Invoice } from './invoices/entities/invoice.entity';

@Module({
  imports: [
    // GraphQL configuration
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: true,
      context: ({ req, res }) => ({ req, res }),
    }),

    // TypeORM configuration
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'postgres',
      database: 'invoicingfinal',
      entities: [User, Customer, Product, Invoice],
      synchronize: true, // auto-sync schema in development (set to false in production)
    }),

    UsersModule,
    AuthModule,
    CustomersModule,
    ProductsModule,
    InvoicesModule,
  ],
})
export class AppModule {}
