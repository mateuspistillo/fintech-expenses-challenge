import styled from 'styled-components';
import { Input, Select } from './ui';
import type { TransactionFilters as Filters } from '../hooks/useTransactions';
import type { Category, TransactionType } from '../types';

const Row = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: end;

  label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 13px;
  }
`;

interface Props {
  filters: Filters;
  categories: Category[];
  onChange: (partial: Partial<Filters>) => void;
}

export function TransactionFilters({ filters, categories, onChange }: Props) {
  return (
    <Row>
      <label>
        Tipo
        <Select
          value={filters.type}
          onChange={(e) => onChange({ type: e.target.value as TransactionType | '' })}
        >
          <option value="">Todos</option>
          <option value="INCOME">Entrada</option>
          <option value="EXPENSE">Saída</option>
        </Select>
      </label>
      <label>
        Categoria
        <Select
          value={filters.categoryId}
          onChange={(e) => onChange({ categoryId: e.target.value })}
        >
          <option value="">Todas</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </label>
      <label>
        De
        <Input
          type="date"
          value={filters.startDate}
          onChange={(e) => onChange({ startDate: e.target.value })}
        />
      </label>
      <label>
        Até
        <Input
          type="date"
          value={filters.endDate}
          onChange={(e) => onChange({ endDate: e.target.value })}
        />
      </label>
    </Row>
  );
}