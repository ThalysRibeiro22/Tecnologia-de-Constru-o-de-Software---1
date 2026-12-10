import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import App from './App.jsx';

const cliente = { id: 'c1', nome: 'Ana', telefone: '(62) 99999-8888', email: '' };
const mk = (id, status) => ({ id, titulo: `Projeto ${id}`, clienteId: 'c1', clienteNome: 'Ana', ambiente: '', descricao: 'd', status, dataCriacao: '01/12/2026', link: '' });
const projetos = [mk('p1', 'orcamento'), mk('p2', 'aprovado'), mk('p3', 'producao'), mk('p4', 'producao'), mk('p5', 'pronto'), mk('p6', 'entregue')];

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('resumo de projetos', () => {
  it('mostra os cinco indicadores, soma correta e filtra ao clicar', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url) => ({ ok: true, status: 200, json: async () => ({ dados: String(url).endsWith('/clientes') ? [cliente] : projetos }) })));
    const user = userEvent.setup();
    render(<App />);
    const resumo = await screen.findByRole('region', { name: 'Resumo dos projetos' });
    const card = (nome) => within(resumo).getByRole('button', { name: new RegExp(`^${nome}:`) });
    expect(card('Em andamento')).toHaveTextContent('4');
    expect(card('Orçamento')).toHaveTextContent('1');
    expect(card('Aprovado')).toHaveTextContent('1');
    expect(card('Em produção')).toHaveTextContent('2');
    expect(card('Pronto para entrega')).toHaveTextContent('1');
    expect(screen.getByText(/1 entregues/)).toBeInTheDocument();

    const lista = () => screen.getByRole('region', { name: 'Lista de projetos' });
    expect(within(lista()).getAllByRole('article')).toHaveLength(6);
    await user.click(card('Em produção'));
    expect(within(lista()).getAllByRole('article')).toHaveLength(2);
    await user.click(card('Em andamento'));
    expect(within(lista()).getAllByRole('article')).toHaveLength(4);
    await user.click(card('Em andamento'));
    expect(within(lista()).getAllByRole('article')).toHaveLength(6);
    await user.click(screen.getByRole('button', { name: 'Ver entregues' }));
    expect(within(lista()).getAllByRole('article')).toHaveLength(1);
  });
});
