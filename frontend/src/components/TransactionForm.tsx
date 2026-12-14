import { useState, type FormEvent } from 'react';
import styled from 'styled-components';
import { getErrorMessage } from '../api/client';
import { useSaveTransaction } from '../hooks/useTransactions';
import type { Category, Transaction, TransactionType } from '../types';
import { Button, Input, Notice, Select } from './ui';

const Form = styled.form`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  align-items: end;

  label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 13px;
  }

  .actions {
    display: flex;
    gap: 8px;
  }
`;

interface Props {
  categories: Category[];
  editing: Transaction | null;
  onDone: (message: string) => void;
  onCancel: () => void;
}

const today = () => new Date().toLocaleDateString('en-CA');

export function TransactionForm({ categories, editing, onDone, onCancel }: Props) {
  const save = useSaveTransaction();
  const [description, setDescription] = useState(editing?.description ?? '');
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '');
  const [type, setType] = useState<TransactionType>(editing?.type ?? 'EXPENSE');
  const [categoryId, setCategoryId] = useState(editing?.categoryId ?? '');
  const [date, setDate] = useState(editing?.date ?? today());
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await save.mutateAsync({
        id: editing?.id,
        input: { description, amount: Number(amount), type, categoryId, date },
      });
      onDone(editing ? 'Transação atualizada.' : 'Transação criada.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <>
      {error && <Notice $kind="error">{error}</Notice>}
      <Form onSubmit={handleSubmit}>
        <label>
          Descrição
          <Input value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <label>
          Valor
          <Input
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
        <label>
          Tipo
          <Select value={type} onChange={(e) => setType(e.target.value as TransactionType)}>
            <option value="EXPENSE">Saída</option>
            <option value="INCOME">Entrada</option>
          </Select>
        </label>
        <label>
          Categoria
          <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Selecione</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </label>
        <label>
          Data
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <div className="actions">
          <Button type="submit" disabled={save.isPending}>
            {editing ? 'Salvar' : 'Adicionar'}
          </Button>
          <Button type="button" $variant="ghost" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </Form>
    </>
  );
}