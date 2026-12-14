import { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { getErrorMessage } from '../api/client';
import { TransactionFilters } from '../components/TransactionFilters';
import { TransactionForm } from '../components/TransactionForm';
import { Button, Card, Notice } from '../components/ui';
import { useCategories } from '../hooks/useCategories';
import {
  useDeleteTransaction,
  useTransactions,
  type TransactionFilters as Filters,
} from '../hooks/useTransactions';
import type { Transaction } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const TableWrap = styled.div`
  overflow-x: auto;

  table {
    width: 100%;
    border-collapse: collapse;
  }

  th,
  td {
    text-align: left;
    padding: 10px 8px;
    border-bottom: 1px solid #e4e7eb;
    white-space: nowrap;
  }

  td.actions {
    display: flex;
    gap: 6px;
  }
`;

const Amount = styled.span<{ $income: boolean }>`
  color: ${({ $income }) => ($income ? '#166534' : '#b91c1c')};
  font-weight: 600;
`;

const Pager = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
`;

interface NoticeState {
  kind: 'success' | 'error';
  text: string;
}

const initialFilters: Filters = {
  page: 1,
  type: '',
  categoryId: '',
  startDate: '',
  endDate: '',
};

export function TransactionsPage() {
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const categories = useCategories();
  const transactions = useTransactions(filters);
  const remove = useDeleteTransaction();

  const list = transactions.data;

  function changeFilters(partial: Partial<Filters>) {
    setFilters((prev) => ({ ...prev, ...partial, page: partial.page ?? 1 }));
  }

  function openForm(transaction: Transaction | null) {
    setEditing(transaction);
    setFormOpen(true);
    setNotice(null);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
  }

  async function handleDelete(transaction: Transaction) {
    if (!window.confirm(`Excluir "${transaction.description}"?`)) return;
    try {
      await remove.mutateAsync(transaction.id);
      setNotice({ kind: 'success', text: 'Transação excluída.' });
    } catch (err) {
      setNotice({ kind: 'error', text: getErrorMessage(err) });
    }
  }

  const noCategories = categories.data?.length === 0;

  return (
    <>
      <Header>
        <h1>Transações</h1>
        {!formOpen && !noCategories && (
          <Button onClick={() => openForm(null)}>Nova transação</Button>
        )}
      </Header>

      {noCategories && (
        <Notice $kind="error">
          Crie uma <Link to="/categories">categoria</Link> antes de lançar transações.
        </Notice>
      )}
      {notice && <Notice $kind={notice.kind}>{notice.text}</Notice>}

      {formOpen && categories.data && (
        <Card style={{ marginBottom: 20 }}>
          <TransactionForm
            key={editing?.id ?? 'new'}
            categories={categories.data}
            editing={editing}
            onDone={(text) => {
              setNotice({ kind: 'success', text });
              closeForm();
            }}
            onCancel={closeForm}
          />
        </Card>
      )}

      <Card style={{ marginBottom: 20 }}>
        <TransactionFilters
          filters={filters}
          categories={categories.data ?? []}
          onChange={changeFilters}
        />
      </Card>

      <Card>
        {transactions.isLoading && <p>Carregando...</p>}
        {transactions.error && (
          <Notice $kind="error">{getErrorMessage(transactions.error)}</Notice>
        )}
        {list?.data.length === 0 && <p>Nenhuma transação encontrada.</p>}

        {list && list.data.length > 0 && (
          <TableWrap>
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Descrição</th>
                  <th>Categoria</th>
                  <th>Valor</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.data.map((t) => (
                  <tr key={t.id}>
                    <td>{formatDate(t.date)}</td>
                    <td>{t.description}</td>
                    <td>{t.category.name}</td>
                    <td>
                      <Amount $income={t.type === 'INCOME'}>
                        {t.type === 'INCOME' ? '+' : '-'} {formatCurrency(t.amount)}
                      </Amount>
                    </td>
                    <td className="actions">
                      <Button $variant="ghost" onClick={() => openForm(t)}>
                        Editar
                      </Button>
                      <Button $variant="danger" onClick={() => handleDelete(t)}>
                        Excluir
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}

        {list && list.meta.totalPages > 1 && (
          <Pager>
            <Button
              $variant="ghost"
              disabled={filters.page <= 1}
              onClick={() => changeFilters({ page: filters.page - 1 })}
            >
              Anterior
            </Button>
            <span>
              Página {list.meta.page} de {list.meta.totalPages}
            </span>
            <Button
              $variant="ghost"
              disabled={filters.page >= list.meta.totalPages}
              onClick={() => changeFilters({ page: filters.page + 1 })}
            >
              Próxima
            </Button>
          </Pager>
        )}
      </Card>
    </>
  );
}