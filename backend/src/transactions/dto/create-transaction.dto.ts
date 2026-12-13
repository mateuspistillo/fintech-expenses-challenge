import {
  IsDateString, IsEnum, IsNotEmpty, IsNumber, IsPositive, IsUUID,
} from 'class-validator';
import { TransactionType } from '../transaction-type.enum';

export class CreateTransactionDto {
  @IsNotEmpty()
  description: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amount: number;

  @IsEnum(TransactionType)
  type: TransactionType;

  @IsUUID()
  categoryId: string;

  @IsDateString()
  date: string;
}