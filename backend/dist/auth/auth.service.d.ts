import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { Role } from '../users/enums/role.enum';
export declare class AuthService {
    private usersService;
    private jwt;
    constructor(usersService: UsersService, jwt: JwtService);
    signup(email: string, name: string, password: string, role?: Role): Promise<import("../users/entities/user.entity").User>;
    validateUser(email: string, password: string): Promise<import("../users/entities/user.entity").User | null>;
    generateToken(user: any): Promise<string>;
}
