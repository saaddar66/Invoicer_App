import { InvoicesService } from './invoices.service';
import { CreateInvoiceInput } from './dto/create-invoice.input';
import { UpdateInvoiceInput } from './dto/update-invoice.input';
export declare class InvoicesController {
    private readonly invoicesService;
    constructor(invoicesService: InvoicesService);
    create(createInvoiceInput: CreateInvoiceInput): Promise<import("./entities/invoice.entity").Invoice>;
    findAll(): Promise<import("./entities/invoice.entity").Invoice[]>;
    findOne(id: string): Promise<import("./entities/invoice.entity").Invoice | null>;
    update(id: string, updateInvoiceInput: UpdateInvoiceInput): Promise<import("./entities/invoice.entity").Invoice | null>;
    remove(id: string): Promise<import("typeorm").DeleteResult>;
}
