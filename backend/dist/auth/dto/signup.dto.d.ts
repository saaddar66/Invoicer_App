import { Role } from '../../users/enums/role.enum';
export declare class SignupDto {
    email: string;
    name: string;
    password: string;
    role?: Role;
}
