import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { QueryTransactionsDto } from './dto/query-transactions.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { Transaction } from './transaction.entity';
import { DashboardQueryDto } from './dto/dashboard-query.dto';
import { TransactionType } from './transaction-type.enum';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction) private readonly repo: Repository<Transaction>,
    private readonly categories: CategoriesService,
  ) {}

  async findAll(userId: string, query: QueryTransactionsDto) {
    const { page, limit, type, categoryId, startDate, endDate } = query;

    const qb = this.repo
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.category', 'c')
      .where('t.userId = :userId', { userId })
      .orderBy('t.date', 'DESC')
      .addOrderBy('t.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (type) qb.andWhere('t.type = :type', { type });
    if (categoryId) qb.andWhere('t.categoryId = :categoryId', { categoryId });
    if (startDate) qb.andWhere('t.date >= :startDate', { startDate });
    if (endDate) qb.andWhere('t.date <= :endDate', { endDate });

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string, userId: string): Promise<Transaction> {
    const transaction = await this.repo.findOne({
      where: { id, userId },
      relations: { category: true },
    });
    if (!transaction) throw new NotFoundException('Transação não encontrada');
    return transaction;
  }

  async create(userId: string, dto: CreateTransactionDto): Promise<Transaction> {
    await this.categories.findOne(dto.categoryId, userId);
    return this.repo.save(this.repo.create({ ...dto, userId }));
  }

  async update(id: string, userId: string, dto: UpdateTransactionDto): Promise<Transaction> {
    const transaction = await this.findOne(id, userId);
    if (dto.categoryId) await this.categories.findOne(dto.categoryId, userId);
    Object.assign(transaction, dto);
    return this.repo.save(transaction);
  }

  async remove(id: string, userId: string): Promise<void> {
    const transaction = await this.findOne(id, userId);
    await this.repo.remove(transaction);
  }

    async getDashboard(userId: string, query: DashboardQueryDto) {
    const { startDate, endDate } = query;
    const params = {
      userId,
      income: TransactionType.INCOME,
      expense: TransactionType.EXPENSE,
    };

    const balanceQb = this.repo
      .createQueryBuilder('t')
      .select(
        'COALESCE(SUM(CASE WHEN t.type = :income THEN t.amount ELSE -t.amount END), 0)',
        'balance',
      )
      .where('t.userId = :userId')
      .setParameters(params);

    const periodQb = this.repo
      .createQueryBuilder('t')
      .select(
        'COALESCE(SUM(CASE WHEN t.type = :income THEN t.amount ELSE 0 END), 0)',
        'income',
      )
      .addSelect(
        'COALESCE(SUM(CASE WHEN t.type = :expense THEN t.amount ELSE 0 END), 0)',
        'expense',
      )
      .where('t.userId = :userId')
      .setParameters(params);

    const topQb = this.repo
      .createQueryBuilder('t')
      .innerJoin('t.category', 'c')
      .select('c.id', 'categoryId')
      .addSelect('c.name', 'name')
      .addSelect('SUM(t.amount)', 'total')
      .where('t.userId = :userId')
      .andWhere('t.type = :expense')
      .setParameters(params)
      .groupBy('c.id')
      .addGroupBy('c.name')
      .orderBy('total', 'DESC')
      .limit(3);

    for (const qb of [periodQb, topQb]) {
      if (startDate) qb.andWhere('t.date >= :startDate', { startDate });
      if (endDate) qb.andWhere('t.date <= :endDate', { endDate });
    }

    const [balance, period, top] = await Promise.all([
      balanceQb.getRawOne<{ balance: string }>(),
      periodQb.getRawOne<{ income: string; expense: string }>(),
      topQb.getRawMany<{ categoryId: string; name: string; total: string }>(),
    ]);

    return {
      balance: Number(balance?.balance ?? 0),
      period: {
        totalIncome: Number(period?.income ?? 0),
        totalExpense: Number(period?.expense ?? 0),
      },
      topExpenseCategories: top.map((row) => ({
        categoryId: row.categoryId,
        name: row.name,
        total: Number(row.total),
      })),
    };
  }
}