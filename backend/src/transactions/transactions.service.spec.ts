import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionType } from './transaction-type.enum';
import { Transaction } from './transaction.entity';
import { TransactionsService } from './transactions.service';

describe('TransactionsService', () => {
  let service: TransactionsService;
  const repo = { create: jest.fn(), save: jest.fn(), findOne: jest.fn() };
  const categories = { findOne: jest.fn() };

  const dto: CreateTransactionDto = {
    description: 'Almoço',
    amount: 35.5,
    type: TransactionType.EXPENSE,
    categoryId: 'cat-1',
    date: '2026-12-12',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new TransactionsService(
      repo as unknown as Repository<Transaction>,
      categories as unknown as CategoriesService,
    );
  });

  it('não cria transação com categoria de outro usuário', async () => {
    categories.findOne.mockRejectedValue(new NotFoundException());

    await expect(service.create('user-1', dto)).rejects.toThrow(
      NotFoundException,
    );
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('cria a transação associada ao usuário autenticado', async () => {
    categories.findOne.mockResolvedValue({ id: 'cat-1' });
    repo.create.mockImplementation((data) => data);
    repo.save.mockImplementation(async (data) => ({ id: 't-1', ...data }));

    const result = await service.create('user-1', dto);

    expect(categories.findOne).toHaveBeenCalledWith('cat-1', 'user-1');
    expect(result.userId).toBe('user-1');
  });

  it('não encontra transação de outro usuário', async () => {
    repo.findOne.mockResolvedValue(null);

    await expect(service.findOne('t-1', 'user-1')).rejects.toThrow(
      NotFoundException,
    );
    expect(repo.findOne).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 't-1', userId: 'user-1' } }),
    );
  });
});