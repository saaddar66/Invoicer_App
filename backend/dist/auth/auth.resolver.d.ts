import { AuthService } from './auth.service';
import { SignupInput } from './dto/signup.input';
import { LoginInput } from './dto/login.input';
import { User } from '../users/entities/user.entity';
export declare class AuthResolver {
    private authService;
    constructor(authService: AuthService);
    signup(input: SignupInput): Promise<User>;
    login(input: LoginInput, ctx: any): Promise<{
        accessToken: string;
        user: User;
    }>;
    me(ctx: any): Promise<any>;
    logout(ctx: any): string;
}
