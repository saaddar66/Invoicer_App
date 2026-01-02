import { CreateCustomerInput } from './create-customer.input';
declare const UpdateCustomerInput_base: import("@nestjs/common").Type<Partial<CreateCustomerInput>>;
export declare class UpdateCustomerInput extends UpdateCustomerInput_base {
    name?: string;
    contact?: string;
    email?: string;
    address?: string;
}
export {};
