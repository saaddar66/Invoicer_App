import { Role } from '../../users/enums/role.enum';
export declare class SignupInput {
    email: string;
    name: string;
    password: string;
    role?: Role;
}
