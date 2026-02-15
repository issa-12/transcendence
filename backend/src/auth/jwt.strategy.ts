import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService, JwtPayload } from './auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET', 'change-me-to-a-random-secret-in-production'),
    });
  }

  /**
   * Called by Passport after verifying the JWT signature.
   * Whatever we return here gets attached to `request.user`.
   */
  async validate(payload: JwtPayload) {
    const user = await this.authService.validateUserById(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    // Return a clean user object (this becomes req.user)
    return {
      userId: user.userId,
      email: user.email,
      name: user.name,
      profilePictureUrl: user.profilePictureUrl,
    };
  }
}
