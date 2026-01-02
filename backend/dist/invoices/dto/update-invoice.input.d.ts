import { CreateInvoiceInput } from './create-invoice.input';
declare const UpdateInvoiceInput_base: import("@nestjs/common").Type<Partial<CreateInvoiceInput>>;
export declare class UpdateInvoiceInput extends UpdateInvoiceInput_base {
    customerId?: string;
    date?: string;
    total?: number;
}
export {};
