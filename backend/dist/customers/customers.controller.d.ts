import { CustomersService } from './customers.service';
import { CreateCustomerInput } from './dto/create-customer.input';
import { UpdateCustomerInput } from './dto/update-customer.input';
export declare class CustomersController {
    private readonly customersService;
    constructor(customersService: CustomersService);
    create(createCustomerInput: CreateCustomerInput): Promise<import("./entities/customer.entity").Customer>;
    findAll(): Promise<import("./entities/customer.entity").Customer[]>;
    findOne(id: string): Promise<import("./entities/customer.entity").Customer | null>;
    update(id: string, updateCustomerInput: UpdateCustomerInput): Promise<import("./entities/customer.entity").Customer | null>;
    remove(id: string): Promise<import("typeorm").DeleteResult>;
}
