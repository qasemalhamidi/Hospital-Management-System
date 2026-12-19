import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { UserRole } from '../common/enums/user-role.enum';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: CreateUserDto) {
    // Public signup: the very first account becomes the admin (bootstrap), every
    // later public signup is forced to "patient" so nobody can self-assign a role.
    // Admins create staff accounts from the Users page (POST /users).
    const isFirstUser = (await this.usersService.count()) === 0;
    const user = await this.usersService.create({
      ...dto,
      role: isFirstUser ? UserRole.ADMIN : UserRole.PATIENT,
    });
    const { hashedPassword, ...safeUser } = user as any;
    return safeUser;
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmailWithPassword(dto.email);
    if (!user || !(await bcrypt.compare(dto.password, user.hashedPassword))) {
      throw new UnauthorizedException('Incorrect email or password');
    }
    if (!user.isActive) {
      throw new UnauthorizedException('Account is inactive');
    }
    await this.usersService.updateLastLogin(user.id);
    return this.issueTokens(user.id, user.role);
  }

  async refresh(refreshToken: string) {
    let payload: any;
    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: this.config.get<string>('jwt.secret'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid token type');
    }
    const user = await this.usersService.findOne(parseInt(payload.sub, 10));
    return this.issueTokens(user.id, user.role);
  }

  private issueTokens(userId: number, role: string) {
    const accessToken = this.jwtService.sign(
      { sub: String(userId), role: (role || '').toLowerCase(), type: 'access' },
      { expiresIn: this.config.get<string>('jwt.accessExpiresIn') },
    );
    const refreshToken = this.jwtService.sign(
      { sub: String(userId), type: 'refresh' },
      { expiresIn: this.config.get<string>('jwt.refreshExpiresIn') },
    );
    return {
      accessToken,
      refreshToken,
      tokenType: 'bearer',
    };
  }
}
