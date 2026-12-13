import { NavLink, Outlet } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../auth/AuthContext';

const Header = styled.header`
  background: #fff;
  border-bottom: 1px solid #e4e7eb;
  padding: 12px 24px;
  display: flex;
  align-items: center;
  gap: 24px;
`;

const Nav = styled.nav`
  display: flex;
  gap: 16px;
  flex: 1;

  a {
    color: #52606d;
    text-decoration: none;
    padding: 6px 0;
  }

  a.active {
    color: #2563eb;
    font-weight: 600;
    border-bottom: 2px solid #2563eb;
  }
`;

const LogoutButton = styled.button`
  border: 1px solid #cbd2d9;
  background: #fff;
  border-radius: 8px;
  padding: 6px 12px;
  cursor: pointer;
`;

const Main = styled.main`
  max-width: 1000px;
  margin: 0 auto;
  padding: 24px 16px;
`;

export function Layout() {
  const { logout } = useAuth();

  return (
    <>
      <Header>
        <strong>Finanças</strong>
        <Nav>
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/transactions">Transações</NavLink>
          <NavLink to="/categories">Categorias</NavLink>
        </Nav>
        <LogoutButton onClick={logout}>Sair</LogoutButton>
      </Header>
      <Main>
        <Outlet />
      </Main>
    </>
  );
}