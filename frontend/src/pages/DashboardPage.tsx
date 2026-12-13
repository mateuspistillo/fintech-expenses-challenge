import { useState } from 'react';
import styled from 'styled-components';
import { getErrorMessage } from '../api/client';
import { useDashboard } from '../hooks/useDashboard';
import { formatCurrency } from '../utils/format';

const Filters = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: end;
  margin-bottom: 20px;

  label {
    display: flex;
    flex-direction: column;
    font-size: 13px;
    gap: 4px;
  }

  input {
    padding: 8px 10px;
    border: 1px solid #cbd2d9;
    border-radius: 8px;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;

const Card = styled.div`
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
`;

const CardLabel = styled.span`
  font-size: 13px;
  color: #52606d;
`;

const CardValue = styled.p<{ $negative?: boolean }>`
  margin: 6px 0 0;
  font-size: 26px;
  font-weight: 700;
  color: ${({ $negative }) => ($negative ? '#b91c1c' : '#1f2933')};
`;

const RankList = styled.ol`
  margin: 12px 0 0;
  padding-left: 20px;

  li {
    display: flex;
    justify-content: space-between;
    padding: 6px 0;
  }
`;

export function DashboardPage() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const { data, isLoading, error } = useDashboard(startDate, endDate);

  return (
    <>
      <h1>Dashboard</h1>

      <Filters>
        <label>
          De
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </label>
        <label>
          Até
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </label>
      </Filters>

      {isLoading && <p>Carregando...</p>}
      {error && <p style={{ color: '#b91c1c' }}>{getErrorMessage(error)}</p>}

      {data && (
        <>
          <Grid>
            <Card>
              <CardLabel>Saldo atual</CardLabel>
              <CardValue $negative={data.balance < 0}>
                {formatCurrency(data.balance)}
              </CardValue>
            </Card>
            <Card>
              <CardLabel>Entradas no período</CardLabel>
              <CardValue>{formatCurrency(data.period.totalIncome)}</CardValue>
            </Card>
            <Card>
              <CardLabel>Saídas no período</CardLabel>
              <CardValue>{formatCurrency(data.period.totalExpense)}</CardValue>
            </Card>
          </Grid>

          <Card>
            <strong>Top 3 categorias de saída</strong>
            {data.topExpenseCategories.length === 0 ? (
              <p>Nenhuma saída no período.</p>
            ) : (
              <RankList>
                {data.topExpenseCategories.map((item) => (
                  <li key={item.categoryId}>
                    <span>{item.name}</span>
                    <strong>{formatCurrency(item.total)}</strong>
                  </li>
                ))}
              </RankList>
            )}
          </Card>
        </>
      )}
    </>
  );
}