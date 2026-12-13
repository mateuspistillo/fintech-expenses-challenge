import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  const users = { findByEmail: jest.fn(), create: jest.fn() };
  const jwt = { sign: jest.fn().mockReturnValue('token-falso') };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(
      users as unknown as UsersService,
      jwt as unknown as JwtService,
    );
  });

  it('registra o usuário guardando a senha com hash e sem devolvê-la', async () => {
    users.findByEmail.mockResolvedValue(null);
    users.create.mockImplementation(async (data) => ({ id: '1', ...data }));

    const result = await service.register({
      name: 'Mateus',
      email: 'm@teste.com',
      password: '123456',
    });

    const saved = users.create.mock.calls[0][0];
    expect(saved.password).not.toBe('123456');
    expect(await bcrypt.compare('123456', saved.password)).toBe(true);
    expect(result).not.toHaveProperty('password');
  });

  it('não registra um e-mail que já existe', async () => {
    users.findByEmail.mockResolvedValue({ id: '1' });

    await expect(
      service.register({ name: 'A', email: 'm@teste.com', password: '123456' }),
    ).rejects.toThrow(ConflictException);
    expect(users.create).not.toHaveBeenCalled();
  });

  it('rejeita login com senha errada', async () => {
    users.findByEmail.mockResolvedValue({
      id: '1',
      email: 'm@teste.com',
      password: await bcrypt.hash('123456', 10),
    });

    await expect(
      service.login({ email: 'm@teste.com', password: 'errada' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('devolve o token quando as credenciais estão certas', async () => {
    users.findByEmail.mockResolvedValue({
      id: '1',
      email: 'm@teste.com',
      password: await bcrypt.hash('123456', 10),
    });

    const result = await service.login({
      email: 'm@teste.com',
      password: '123456',
    });

    expect(result).toEqual({ accessToken: 'token-falso' });
  });
});