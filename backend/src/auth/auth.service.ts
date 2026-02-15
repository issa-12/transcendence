import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

export interface JwtPayload {
  sub: string;    // user_id
  email: string;
}

export interface AuthResponse {
  accessToken: string;
  user: {
    userId: string;
    email: string;
    name: string;
    profilePictureUrl: string | null;
  };
}

@Injectable()
export class AuthService {
  private readonly SALT_ROUNDS = 12;

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async signup(dto: SignupDto): Promise<AuthResponse> {
    // Check if user already exists
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(dto.password, this.SALT_ROUNDS);

    // Create user
    const user = await this.usersService.createUser({
      email: dto.email,
      passwordHash,
      name: dto.name,
    });

    // Generate JWT
    const accessToken = this.generateToken(user.userId, user.email);

    return {
      accessToken,
      user: {
        userId: user.userId,
        email: user.email,
        name: user.name,
        profilePictureUrl: user.profilePictureUrl,
      },
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    // Find user by email
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Don't allow login with password for Google-only accounts
    if (user.passwordHash === 'GOOGLE_AUTH') {
      throw new UnauthorizedException(
        'This account uses Google sign-in. Please use the Google button.',
      );
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate JWT
    const accessToken = this.generateToken(user.userId, user.email);

    return {
      accessToken,
      user: {
        userId: user.userId,
        email: user.email,
        name: user.name,
        profilePictureUrl: user.profilePictureUrl,
      },
    };
  }

  async validateUserById(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return user;
  }

  private generateToken(userId: string, email: string): string {
    const payload: JwtPayload = { sub: userId, email };
    return this.jwtService.sign(payload);
  }
}
