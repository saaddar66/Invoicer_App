import { Customer } from '../../customers/entities/customer.entity';
export declare class Invoice {
    id: string;
    customerId: string;
    customer?: Customer;
    date?: string;
    total: number;
}
