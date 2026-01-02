import { Resolver, Mutation, Query, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupInput } from './dto/signup.input';
import { LoginInput } from './dto/login.input';
import { LoginResponse } from './dto/login.dto';
import { User } from '../users/entities/user.entity';
import { JwtAuthGuard } from './jwt.guard';

@Resolver()
export class AuthResolver {
  constructor(private authService: AuthService) {}

  @Mutation(() => User)
  async signup(@Args('input') input: SignupInput) {
    return this.authService.signup(input.email, input.name, input.password, input.role);
  }

  @Mutation(() => LoginResponse)
  async login(
    @Args('input') input: LoginInput,
    @Context() ctx,
  ) {
    const user = await this.authService.validateUser(input.email, input.password);
    if (!user) throw new Error('Invalid credentials');

    const token = await this.authService.generateToken(user);

    // Set JWT cookie
    ctx.res.cookie('jid', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false, // true in production
      maxAge: 1000 * 60 * 60 * 24,
    });

    return { accessToken: token, user };
  }

  @Query(() => User)
  @UseGuards(JwtAuthGuard)
  async me(@Context() ctx) {
    return ctx.req.user;
  }

  @Mutation(() => String)
  logout(@Context() ctx) {
    ctx.res.clearCookie('jid');
    return 'Logged out';
  }
}
