import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-google-oauth20';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(config: ConfigService) {
    const clientID = config.get<string>('app.googleClientId') || 'disabled';
    const clientSecret = config.get<string>('app.googleClientSecret') || 'disabled';
    const callbackURL =
      config.get<string>('app.googleCallbackUrl') ||
      'https://oottu.online/api/v1/auth/google/callback';
    super({
      clientID,
      clientSecret,
      callbackURL,
      scope: ['email', 'profile'],
    });
  }

  validate(_accessToken: string, _refreshToken: string, profile: Profile) {
    const email = profile.emails?.[0]?.value;
    return {
      googleId: profile.id,
      email: email || '',
      name: profile.displayName || 'Contributor',
    };
  }
}
