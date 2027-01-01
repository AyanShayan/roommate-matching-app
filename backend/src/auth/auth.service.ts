import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const BCRYPT_ROUNDS = 12;

const sha256 = (text: string) => createHash('sha256').update(text);
// bcrypt reads only 72 bytes, so it gets a digest of fixed length and long passwords are not cut.
const digest = (password: string) => sha256(password).digest('base64');
// Only the hash is stored, so a copy of the database contains no usable token.
const tokenHashOf = (token: string) => sha256(token).digest('hex');

// Compared when the email is unknown, so that the answer takes as long as for a known one.
const UNKNOWN_USER_HASH = bcrypt.hashSync(randomBytes(16).toString('hex'), BCRYPT_ROUNDS);

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(email: string, password: string): Promise<{ id: string }> {
    const passwordHash = await bcrypt.hash(digest(password), BCRYPT_ROUNDS);
    try {
      return await this.prisma.user.create({ data: { email, passwordHash }, select: { id: true } });
    } catch (error) {
      // The unique constraint decides, so equal requests at the same moment create one account.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    }
  }

  async signIn(email: string, password: string): Promise<{ token: string; expiresAt: string }> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    const matches = await bcrypt.compare(digest(password), user?.passwordHash ?? UNKNOWN_USER_HASH);
    if (!user || !matches) throw new UnauthorizedException('Wrong email or password');
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + SESSION_MS);
    await this.prisma.session.create({ data: { userId: user.id, tokenHash: tokenHashOf(token), expiresAt } });
    return { token, expiresAt: expiresAt.toISOString() };
  }

  async signOut(token: string): Promise<void> {
    await this.prisma.session.deleteMany({ where: { tokenHash: tokenHashOf(token) } });
  }

  async userIdOf(token: string): Promise<string> {
    const session = await this.prisma.session.findUnique({ where: { tokenHash: tokenHashOf(token) } });
    if (!session || session.expiresAt <= new Date()) throw new UnauthorizedException('Sign in first');
    return session.userId;
  }
}
