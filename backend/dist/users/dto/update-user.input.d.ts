import { CreateUserInput } from './create-user.input';
import { Role } from '../enums/role.enum';
declare const UpdateUserInput_base: import("@nestjs/common").Type<Partial<CreateUserInput>>;
export declare class UpdateUserInput extends UpdateUserInput_base {
    name?: string;
    email?: string;
    password?: string;
    role?: Role;
}
export {};
