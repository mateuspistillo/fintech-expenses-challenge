import { useState, type FormEvent } from 'react';
import styled from 'styled-components';
import { getErrorMessage } from '../api/client';
import { Button, Card, Input, Notice } from '../components/ui';
import {
  useCategories,
  useDeleteCategory,
  useSaveCategory,
} from '../hooks/useCategories';
import type { Category } from '../types';

const Form = styled.form`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 20px;

  input {
    flex: 1;
    min-width: 180px;
  }
`;

const Item = styled.li`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 0;
  border-bottom: 1px solid #e4e7eb;

  &:last-child {
    border-bottom: 0;
  }

  .info {
    flex: 1;
  }

  small {
    color: #52606d;
  }
`;

const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

interface NoticeState {
  kind: 'success' | 'error';
  text: string;
}

export function CategoriesPage() {
  const { data, isLoading, error } = useCategories();
  const save = useSaveCategory();
  const remove = useDeleteCategory();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [notice, setNotice] = useState<NoticeState | null>(null);

  function resetForm() {
    setEditingId(null);
    setName('');
    setDescription('');
  }

  function startEdit(category: Category) {
    setEditingId(category.id);
    setName(category.name);
    setDescription(category.description ?? '');
    setNotice(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    try {
      await save.mutateAsync({
        id: editingId ?? undefined,
        input: { name, description },
      });
      setNotice({
        kind: 'success',
        text: editingId ? 'Categoria atualizada.' : 'Categoria criada.',
      });
      resetForm();
    } catch (err) {
      setNotice({ kind: 'error', text: getErrorMessage(err) });
    }
  }

  async function handleDelete(category: Category) {
    if (!window.confirm(`Excluir a categoria "${category.name}"?`)) return;
    setNotice(null);
    try {
      await remove.mutateAsync(category.id);
      setNotice({ kind: 'success', text: 'Categoria excluída.' });
    } catch (err) {
      setNotice({ kind: 'error', text: getErrorMessage(err) });
    }
  }

  return (
    <>
      <h1>Categorias</h1>

      {notice && <Notice $kind={notice.kind}>{notice.text}</Notice>}

      <Card style={{ marginBottom: 20 }}>
        <Form onSubmit={handleSubmit}>
          <Input
            placeholder="Nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            placeholder="Descrição (opcional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Button type="submit" disabled={save.isPending}>
            {editingId ? 'Salvar' : 'Adicionar'}
          </Button>
          {editingId && (
            <Button type="button" $variant="ghost" onClick={resetForm}>
              Cancelar
            </Button>
          )}
        </Form>
      </Card>

      <Card>
        {isLoading && <p>Carregando...</p>}
        {error && <Notice $kind="error">{getErrorMessage(error)}</Notice>}
        {data?.length === 0 && <p>Nenhuma categoria ainda.</p>}
        <List>
          {data?.map((category) => (
            <Item key={category.id}>
              <div className="info">
                <strong>{category.name}</strong>
                {category.description && (
                  <>
                    <br />
                    <small>{category.description}</small>
                  </>
                )}
              </div>
              <Button $variant="ghost" onClick={() => startEdit(category)}>
                Editar
              </Button>
              <Button $variant="danger" onClick={() => handleDelete(category)}>
                Excluir
              </Button>
            </Item>
          ))}
        </List>
      </Card>
    </>
  );
}