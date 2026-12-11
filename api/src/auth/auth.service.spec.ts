import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';
import argon2 from 'argon2';
import { aUser } from '../testing/fixtures.js';
import { UnauthorizedException, ConflictException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaMock;
  // A fake JwtService: we test our code, not the jsonwebtoken library
  const jwt = { signAsync: vi.fn().mockResolvedValue('signed.token.here') };
  let passwordHash: string;

  beforeAll(async () => {
    passwordHash = await argon2.hash('student-pass');
  });

  beforeEach(async () => {
    prisma = createPrismaMock();
    jwt.signAsync.mockClear();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  it('can be created', () => {
    expect(service).toBeDefined();
  });

  // TODO A4. Tip: argon2.hash('student-pass') in a beforeAll gives a real hash to log in with.
 
describe('register', () => {
  it('stores a lower-case email and an argon2 hash, never the password', async () => {
    // Arrange
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue(
      aUser({ passwordHash }),
    );

    // Act
    const result = await service.register({
      email: 'DARA@EXAMPLE.EDU',
      name: 'Dara',
      password: 'student-pass',
    });

    // Assert
    expect(prisma.user.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        email: 'dara@example.edu',
        name: 'Dara',
        passwordHash: expect.any(String),
      }),
    });

    const savedData = prisma.user.create.mock.calls[0][0].data;

    expect(savedData.passwordHash).not.toBe('student-pass');
    expect(
      await argon2.verify(savedData.passwordHash, 'student-pass'),
    ).toBe(true);

    expect(result).not.toHaveProperty('passwordHash');
  });

  it('409 if the email is taken, in any letter case', async () => {
    // Arrange
    prisma.user.findUnique.mockResolvedValue(aUser());

    // Act & Assert
    await expect(
      service.register({
        email: 'DARA@EXAMPLE.EDU',
        name: 'Dara',
        password: 'student-pass',
      }),
    ).rejects.toThrow(ConflictException);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'dara@example.edu' },
    });

    expect(prisma.user.create).not.toHaveBeenCalled();
  });
});

describe('login', () => {
  it('signs a token with the user id as `sub`, and returns the user without the hash', async () => {
    // Arrange
    const user = aUser({ passwordHash });
    prisma.user.findUnique.mockResolvedValue(user);

    // Act
    const result = await service.login({
      email: 'DARA@EXAMPLE.EDU',
      password: 'student-pass',
    });

    // Assert
    expect(result.accessToken).toBe('signed.token.here');

    expect(jwt.signAsync).toHaveBeenCalledWith({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    expect(result.user).not.toHaveProperty('passwordHash');
    expect(result.user.id).toBe(user.id);
  });

  it('the same 401 for a wrong password and for an unknown email', async () => {
    // Arrange
    prisma.user.findUnique
      .mockResolvedValueOnce(aUser({ passwordHash }))
      .mockResolvedValueOnce(null);

    // Act & Assert: wrong password
    await expect(
      service.login({
        email: 'dara@example.edu',
        password: 'wrong-password',
      }),
    ).rejects.toThrow('Invalid email or password');

    // Act & Assert: unknown email
    await expect(
      service.login({
        email: 'unknown@example.edu',
        password: 'student-pass',
      }),
    ).rejects.toThrow('Invalid email or password');

    expect(jwt.signAsync).not.toHaveBeenCalled();
  });
});

describe('me', () => {
  it('returns the user without the hash', async () => {
    // Arrange
    prisma.user.findUnique.mockResolvedValue(aUser());

    // Act
    const result = await service.me(3);

    // Assert
    expect(result.id).toBe(3);
    expect(result).not.toHaveProperty('passwordHash');

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: 3 },
    });
  });

  it('401 if the account was deleted after the token was issued', async () => {
    // Arrange
    prisma.user.findUnique.mockResolvedValue(null);

    // Act & Assert
    await expect(
      service.me(3),
    ).rejects.toThrow(UnauthorizedException);
  });
});

});
