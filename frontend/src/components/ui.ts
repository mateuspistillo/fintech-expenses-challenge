import styled from 'styled-components';

export const Card = styled.div`
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
`;

export const Input = styled.input`
  padding: 9px 12px;
  border: 1px solid #cbd2d9;
  border-radius: 8px;
  font-size: 15px;
`;

export const Select = styled.select`
  padding: 9px 12px;
  border: 1px solid #cbd2d9;
  border-radius: 8px;
  font-size: 15px;
  background: #fff;
`;

export const Button = styled.button<{ $variant?: 'primary' | 'ghost' | 'danger' }>`
  padding: 9px 14px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  border: 1px solid
    ${({ $variant }) =>
      $variant === 'danger' ? '#b91c1c' : $variant === 'ghost' ? '#cbd2d9' : '#2563eb'};
  background: ${({ $variant }) => ($variant === 'primary' || !$variant ? '#2563eb' : '#fff')};
  color: ${({ $variant }) =>
    $variant === 'danger' ? '#b91c1c' : $variant === 'ghost' ? '#1f2933' : '#fff'};

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const Notice = styled.p<{ $kind: 'success' | 'error' }>`
  margin: 0 0 16px;
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 14px;
  background: ${({ $kind }) => ($kind === 'success' ? '#dcfce7' : '#fee2e2')};
  color: ${({ $kind }) => ($kind === 'success' ? '#166534' : '#b91c1c')};
`;