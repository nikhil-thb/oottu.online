import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  ServiceUnavailableException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/auth.decorators';
import { JwtAuthGuard } from '../common/guards/auth.guards';
import { LoginDto, RegisterDto } from './auth.dto';
import { AuthService } from './auth.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Post('register')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'Register a new contributor account' })
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { user, token } = await this.authService.register(dto);
    this.setSessionCookie(res, token);
    return { user };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @ApiOperation({ summary: 'Log in with email and password' })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { user, token } = await this.authService.login(dto);
    this.setSessionCookie(res, token);
    return { user };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log out and clear session cookie' })
  logout(@Res({ passthrough: true }) res: Response) {
    const cookieName = this.config.get<string>('app.cookieName') || 'annamap_session';
    res.clearCookie(cookieName, {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.config.get<boolean>('app.cookieSecure') || false,
      path: '/',
    });
    return { success: true };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get currently authenticated user profile' })
  async me(@CurrentUser() user: AuthenticatedUser) {
    return { user: await this.authService.getMe(user.id) };
  }

  @Get('providers')
  @ApiOperation({ summary: 'Check which authentication providers are enabled' })
  providers() {
    return {
      email: true,
      google: this.authService.isGoogleOAuthEnabled(),
    };
  }

  @Get('google')
  @ApiOperation({ summary: 'Initiate Google OAuth sign-in' })
  googleAuth(@Req() req: Request, @Res() res: Response) {
    if (!this.authService.isGoogleOAuthEnabled()) {
      throw new ServiceUnavailableException('Google OAuth is not configured on this server.');
    }
    const guard = new (AuthGuard('google'))();
    return guard.canActivate({
      switchToHttp: () => ({ getRequest: () => req, getResponse: () => res }),
    } as never);
  }

  @Get('google/callback')
  @ApiOperation({ summary: 'Google OAuth callback' })
  async googleCallback(
    @Req() req: Request & { user?: { googleId: string; email: string; name: string } },
    @Res() res: Response,
  ) {
    if (!this.authService.isGoogleOAuthEnabled()) {
      throw new ServiceUnavailableException('Google OAuth is not configured on this server.');
    }
    const guard = new (AuthGuard('google'))();
    await guard.canActivate({
      switchToHttp: () => ({ getRequest: () => req, getResponse: () => res }),
    } as never);
    const siteUrl = this.config.get<string>('app.siteUrl') || 'https://oottu.online';
    if (!req.user?.email) {
      return res.redirect(`${siteUrl}/login?error=oauth_failed`);
    }
    const { token } = await this.authService.findOrCreateGoogleUser(req.user);
    this.setSessionCookie(res, token);
    return res.redirect(`${siteUrl}/dashboard`);
  }

  private setSessionCookie(res: Response, token: string) {
    const cookieName = this.config.get<string>('app.cookieName') || 'annamap_session';
    const secure = this.config.get<boolean>('app.cookieSecure') || false;
    res.cookie(cookieName, token, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }
}
