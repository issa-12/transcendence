import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { User } from './user.entity';
import { UserAuthMethod } from './user-auth-method.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectRepository(UserAuthMethod)
    private readonly authMethodsRepo: Repository<UserAuthMethod>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepo.findOne({
      where: { email, deletedAt: IsNull() },
    });
  }

  async findById(userId: string): Promise<User | null> {
    return this.usersRepo.findOne({
      where: { userId, deletedAt: IsNull() },
    });
  }

  async createUser(data: {
    email: string;
    passwordHash: string;
    name: string;
  }): Promise<User> {
    const user = this.usersRepo.create({
      email: data.email,
      passwordHash: data.passwordHash,
      name: data.name,
    });
    const savedUser = await this.usersRepo.save(user);

    // Create email auth method record
    const authMethod = this.authMethodsRepo.create({
      userId: savedUser.userId,
      authType: 'email',
      authIdentifier: data.email,
    });
    await this.authMethodsRepo.save(authMethod);

    return savedUser;
  }

  async findByGoogleId(googleId: string): Promise<User | null> {
    const authMethod = await this.authMethodsRepo.findOne({
      where: { authType: 'google', authIdentifier: googleId },
      relations: ['user'],
    });
    return authMethod?.user ?? null;
  }

  async createGoogleUser(data: {
    email: string;
    name: string;
    googleId: string;
    profilePictureUrl?: string;
  }): Promise<User> {
    const user = this.usersRepo.create({
      email: data.email,
      passwordHash: 'GOOGLE_AUTH', // No password for Google users
      name: data.name,
      profilePictureUrl: data.profilePictureUrl || null,
    });
    const savedUser = await this.usersRepo.save(user);

    const authMethod = this.authMethodsRepo.create({
      userId: savedUser.userId,
      authType: 'google',
      authIdentifier: data.googleId,
    });
    await this.authMethodsRepo.save(authMethod);

    return savedUser;
  }
}
