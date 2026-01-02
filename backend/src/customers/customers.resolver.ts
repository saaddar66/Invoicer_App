import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { CustomersService } from './customers.service';
import { Customer } from './entities/customer.entity';
import { CreateCustomerInput } from './dto/create-customer.input';
import { UpdateCustomerInput } from './dto/update-customer.input';

@Resolver(() => Customer)
export class CustomersResolver {
  constructor(private readonly customersService: CustomersService) {}

  @Mutation(() => Customer)
  createCustomer(@Args('input') createCustomerInput: CreateCustomerInput) {
    return this.customersService.create(createCustomerInput);
  }

  @Query(() => [Customer], { name: 'customers' })
  findAll() {
    return this.customersService.findAll();
  }

  @Query(() => Customer, { name: 'customer' })
  findOne(@Args('id', { type: () => ID }) id: string) {
    return this.customersService.findOne(id);
  }

  @Mutation(() => Customer)
  updateCustomer(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') updateCustomerInput: UpdateCustomerInput,
  ) {
    return this.customersService.update(id, updateCustomerInput);
  }

  @Mutation(() => Boolean)
  removeCustomer(@Args('id', { type: () => ID }) id: string) {
    return this.customersService.remove(id).then(() => true);
  }
}

