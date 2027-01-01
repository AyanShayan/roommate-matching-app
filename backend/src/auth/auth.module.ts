import { Body, Controller, Headers, HttpCode, Module, Post } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Transform } from 'class-transformer';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { AuthGuard, bearerToken, Public } from './auth.guard.js';
import { BodyValidationPipe } from '../http/validation.pipe.js';
import { AuthService } from './auth.service.js';

class Credentials {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @Matches(/^[^\s@\0]+@[^\s@\0]+\.[^\s@\0]+$/) // the rule of the Mobile App, without the zero byte
  @MaxLength(254)
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}

@Controller('auth')
class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('register')
  register(@Body(new BodyValidationPipe()) body: Credentials) {
    return this.auth.register(body.email, body.password);
  }

  @Public()
  @Post('sign-in')
  @HttpCode(200)
  signIn(@Body(new BodyValidationPipe()) body: Credentials) {
    return this.auth.signIn(body.email, body.password);
  }

  @Post('sign-out')
  @HttpCode(204)
  signOut(@Headers('authorization') header: string) {
    return this.auth.signOut(bearerToken(header));
  }
}

@Module({
  controllers: [AuthController],
  providers: [AuthService, { provide: APP_GUARD, useClass: AuthGuard }],
})
export class AuthModule {}
