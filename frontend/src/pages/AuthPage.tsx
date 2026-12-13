import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';

const Page = styled.div`
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 16px;
`;

const Card = styled.form`
  width: 100%;
  max-width: 380px;
  background: #fff;
  padding: 32px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const Input = styled.input`
  padding: 10px 12px;
  border: 1px solid #cbd2d9;
  border-radius: 8px;
  font-size: 15px;
`;

const Button = styled.button`
  padding: 11px;
  border: 0;
  border-radius: 8px;
  background: #2563eb;
  color: #fff;
  font-size: 15px;
  cursor: pointer;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ErrorText = styled.p`
  margin: 0;
  color: #b91c1c;
  font-size: 14px;
`;

interface Props {
  mode: 'login' | 'register';
}

export function AuthPage({ mode }: Props) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const isLogin = mode === 'login';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) await login(email, password);
      else await register(name, email, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Page>
      <Card onSubmit={handleSubmit}>
        <h2 style={{ margin: 0 }}>{isLogin ? 'Entrar' : 'Criar conta'}</h2>
        {!isLogin && (
          <Input
            placeholder="Nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        )}
        <Input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <ErrorText>{error}</ErrorText>}
        <Button type="submit" disabled={loading}>
          {loading ? 'Aguarde...' : isLogin ? 'Entrar' : 'Cadastrar'}
        </Button>
        <Link to={isLogin ? '/register' : '/login'}>
          {isLogin ? 'Não tenho conta' : 'Já tenho conta'}
        </Link>
      </Card>
    </Page>
  );
}