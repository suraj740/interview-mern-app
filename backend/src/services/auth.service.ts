import bcryptjs from 'bcryptjs';
import { UserRepository } from '../repositories/user.repository.js';
import { AppError } from '../utils/app-error.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import { Prisma } from '@prisma/client';
import { AuditLogRepository } from '../repositories/audit-log.repository.js';

const userRepository = new UserRepository();
const auditLogRepository = new AuditLogRepository();

export class AuthService {
  async register(data: Prisma.UserCreateInput) {
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new AppError('Email address is already in use.', 400);
    }

    const existingUsername = await userRepository.findByUsername(data.username);
    if (existingUsername) {
      throw new AppError('Username is already taken.', 400);
    }

    const hashedPassword = await bcryptjs.hash(data.password, 10);
    const user = await userRepository.create({
      ...data,
      password: hashedPassword,
    });

    const accessToken = generateAccessToken({ userId: user.id, role: user.role });
    const refreshToken = generateRefreshToken({ userId: user.id, role: user.role });

    await auditLogRepository.create('USER_REGISTRATION', `User ${user.email} registered successfully.`, user.id);

    return {
      user: { id: user.id, name: user.name, email: user.email, username: user.username, role: user.role },
      accessToken,
      refreshToken,
    };
  }

  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isPasswordValid = await bcryptjs.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password.', 401);
    }

    const accessToken = generateAccessToken({ userId: user.id, role: user.role });
    const refreshToken = generateRefreshToken({ userId: user.id, role: user.role });

    await auditLogRepository.create('USER_LOGIN', `User ${user.email} logged in.`, user.id);

    return {
      user: { id: user.id, name: user.name, email: user.email, username: user.username, role: user.role },
      accessToken,
      refreshToken,
    };
  }

  async refresh(token: string) {
    try {
      const decoded = verifyRefreshToken(token);
      const user = await userRepository.findById(decoded.userId);
      if (!user) {
        throw new AppError('User belonging to refresh token no longer exists.', 401);
      }

      const accessToken = generateAccessToken({ userId: user.id, role: user.role });
      const newRefreshToken = generateRefreshToken({ userId: user.id, role: user.role });

      return {
        accessToken,
        refreshToken: newRefreshToken,
        user,
      };
    } catch (error) {
      throw new AppError('Invalid or expired refresh token. Please log in again.', 401);
    }
  }
}
