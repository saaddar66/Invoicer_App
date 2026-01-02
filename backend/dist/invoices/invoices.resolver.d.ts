import { InvoicesService } from './invoices.service';
import { Invoice } from './entities/invoice.entity';
import { CreateInvoiceInput } from './dto/create-invoice.input';
import { UpdateInvoiceInput } from './dto/update-invoice.input';
export declare class InvoicesResolver {
    private readonly invoicesService;
    constructor(invoicesService: InvoicesService);
    createInvoice(createInvoiceInput: CreateInvoiceInput): Promise<Invoice>;
    findAll(): Promise<Invoice[]>;
    findOne(id: string): Promise<Invoice | null>;
    updateInvoice(id: string, updateInvoiceInput: UpdateInvoiceInput): Promise<Invoice | null>;
    removeInvoice(id: string): Promise<boolean>;
}
