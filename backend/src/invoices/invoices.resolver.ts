import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { InvoicesService } from './invoices.service';
import { Invoice } from './entities/invoice.entity';
import { CreateInvoiceInput } from './dto/create-invoice.input';
import { UpdateInvoiceInput } from './dto/update-invoice.input';

@Resolver(() => Invoice)
export class InvoicesResolver {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Mutation(() => Invoice)
  createInvoice(@Args('input') createInvoiceInput: CreateInvoiceInput) {
    return this.invoicesService.create(createInvoiceInput);
  }

  @Query(() => [Invoice], { name: 'invoices' })
  findAll() {
    return this.invoicesService.findAll();
  }

  @Query(() => Invoice, { name: 'invoice' })
  findOne(@Args('id', { type: () => ID }) id: string) {
    return this.invoicesService.findOne(id);
  }

  @Mutation(() => Invoice)
  updateInvoice(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') updateInvoiceInput: UpdateInvoiceInput,
  ) {
    return this.invoicesService.update(id, updateInvoiceInput);
  }

  @Mutation(() => Boolean)
  removeInvoice(@Args('id', { type: () => ID }) id: string) {
    return this.invoicesService.remove(id).then(() => true);
  }
}

