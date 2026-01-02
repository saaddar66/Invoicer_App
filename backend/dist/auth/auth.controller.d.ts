import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import type { Response, Request } from 'express';
import { LoginInput } from './dto/login.input';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    signup(body: SignupDto): Promise<import("../users/entities/user.entity").User>;
    login(body: LoginInput, res: Response): Promise<{
        message: string;
        user: import("../users/entities/user.entity").User;
    }>;
    me(req: Request): Promise<{
        userId: string;
        email: string;
        role: string;
    } | undefined>;
    logout(res: Response): {
        message: string;
    };
}
