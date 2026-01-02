import { Repository } from 'typeorm';
import { Invoice } from './entities/invoice.entity';
import { CreateInvoiceInput } from './dto/create-invoice.input';
import { UpdateInvoiceInput } from './dto/update-invoice.input';
export declare class InvoicesService {
    private repo;
    constructor(repo: Repository<Invoice>);
    create(createInvoiceInput: CreateInvoiceInput): Promise<Invoice>;
    findAll(): Promise<Invoice[]>;
    findOne(id: string): Promise<Invoice | null>;
    update(id: string, updateInvoiceInput: UpdateInvoiceInput): Promise<Invoice | null>;
    remove(id: string): Promise<import("typeorm").DeleteResult>;
}
