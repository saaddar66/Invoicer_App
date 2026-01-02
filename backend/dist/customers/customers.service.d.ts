import { Repository } from 'typeorm';
import { Customer } from './entities/customer.entity';
import { CreateCustomerInput } from './dto/create-customer.input';
import { UpdateCustomerInput } from './dto/update-customer.input';
export declare class CustomersService {
    private repo;
    constructor(repo: Repository<Customer>);
    create(createCustomerInput: CreateCustomerInput): Promise<Customer>;
    findAll(): Promise<Customer[]>;
    findOne(id: string): Promise<Customer | null>;
    update(id: string, updateCustomerInput: UpdateCustomerInput): Promise<Customer | null>;
    remove(id: string): Promise<import("typeorm").DeleteResult>;
}
