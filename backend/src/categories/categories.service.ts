import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Category } from './category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category) private readonly repo: Repository<Category>,
  ) {}

  findAll(userId: string): Promise<Category[]> {
    return this.repo.find({ where: { userId }, order: { name: 'ASC' } });
  }

  async findOne(id: string, userId: string): Promise<Category> {
    const category = await this.repo.findOne({ where: { id, userId } });
    if (!category) throw new NotFoundException('Categoria não encontrada');
    return category;
  }

  create(userId: string, dto: CreateCategoryDto): Promise<Category> {
    return this.repo.save(
      this.repo.create({ ...dto, description: dto.description ?? null, userId }),
    );
  }

  async update(id: string, userId: string, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id, userId);
    Object.assign(category, dto);
    return this.repo.save(category);
  }

  async remove(id: string, userId: string): Promise<void> {
    const category = await this.findOne(id, userId);
    try {
        await this.repo.remove(category);
    } catch (error) {
        const code = (error as { driverError?: { code?: string} }).driverError?.code;
        if (error instanceof QueryFailedError && code === '23503') {
            throw new ConflictException (
                'Categoria possui transações e não pode ser excluída',
            );
        }
        throw error;
    }
  }
}