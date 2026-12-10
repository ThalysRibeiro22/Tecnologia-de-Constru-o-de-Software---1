import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

const client = { id: 'cliente-1', nome: 'Ana Madeira', telefone: '(11) 99999-1111', email: 'ana@example.com' };
const project = { id: 'projeto-1', titulo: 'Cozinha planejada', clienteId: client.id, clienteNome: client.nome, ambiente: 'Cozinha', descricao: 'Armários em madeira clara', status: 'producao', statusLabel: 'Em produção', dataCriacao: '01/12/2026', link: '' };
let projects;
let clients;
let requests;

function json(data, status = 200) { return { ok: status >= 200 && status < 300, status, json: async () => ({ dados: data }) }; }
beforeEach(() => {
  projects = [{ ...project }]; clients = [{ ...client }]; requests = [];
  global.fetch = vi.fn(async (url, options = {}) => {
    requests.push([url, options]); const method = options.method || 'GET'; const id = decodeURIComponent(String(url).split('/').pop());
    if (url.endsWith('/projetos') && method === 'GET') return json([...projects]);
    if (url.includes('/projetos/') && method === 'GET') { const found = projects.find((p) => p.id === id); return found ? json(found) : json({ erro: { mensagem: 'Projeto não encontrado' } }, 404); }
    if (url.endsWith('/clientes') && method === 'GET') return json([...clients]);
    if (url.endsWith('/projetos') && method === 'POST') { const data = JSON.parse(options.body); const created = { ...data, id: 'projeto-2', clienteNome: clients[0].nome, statusLabel: 'Orçamento', dataCriacao: '08/12/2026', link: '' }; projects.unshift(created); return json(created, 201); }
    if (url.includes('/projetos/') && method === 'PUT') { const data = JSON.parse(options.body); projects = projects.map((p) => p.id === id ? { ...p, ...data, clienteNome: clients[0].nome } : p); return json(projects[0]); }
    if (url.includes('/projetos/') && method === 'DELETE') { projects = projects.filter((p) => p.id !== id); return { ok: true, status: 204 }; }
    if (url.endsWith('/clientes') && method === 'POST') { const created = { ...JSON.parse(options.body), id: 'cliente-2' }; clients.unshift(created); return json(created, 201); }
    if (url.includes('/clientes/') && method === 'PUT') { clients = clients.map((c) => c.id === id ? { ...c, ...JSON.parse(options.body) } : c); return json(clients.find((c) => c.id === id)); }
    if (url.includes('/clientes/') && method === 'DELETE') { clients = clients.filter((c) => c.id !== id); return { ok: true, status: 204 }; }
    return json({ erro: { mensagem: 'Falha de teste' } }, 500);
  });
});
afterEach(() => cleanup());

describe('jornada de projetos', () => {
  it('consulta, visualiza, cria, edita e exclui usando os endpoints da API', async () => {
    const user = userEvent.setup(); render(<App />);
    expect(await screen.findByText('Cozinha planejada')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ver detalhes' }));
    const detailDialog = screen.getByRole('dialog');
    expect(within(detailDialog).getByText('Armários em madeira clara')).toBeInTheDocument();
    await user.click(within(detailDialog).getByRole('button', { name: 'Editar projeto' }));
    const title = screen.getByLabelText('Título do projeto');
    await user.clear(title); await user.type(title, 'Cozinha renovada');
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Projeto atualizado com sucesso.');
    expect(await screen.findByText('Cozinha renovada')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Novo projeto/ }));
    await user.type(screen.getByLabelText('Título do projeto'), 'Mesa de jantar');
    await user.selectOptions(screen.getByLabelText('Cliente'), client.id);
    await user.type(screen.getByLabelText('Ambiente'), 'Sala de jantar');
    await user.type(screen.getByLabelText('Descrição'), 'Mesa de madeira maciça');
    await user.click(screen.getByRole('button', { name: 'Cadastrar projeto' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Projeto cadastrado com sucesso.');
    expect(await screen.findByText('Mesa de jantar')).toBeInTheDocument();
    const card = screen.getByText('Mesa de jantar').closest('article');
    await user.click(within(card).getByRole('button', { name: 'Excluir' }));
    await user.click(screen.getByRole('button', { name: 'Excluir registro' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Projeto excluído com sucesso.');
    await waitFor(() => expect(screen.queryByText('Mesa de jantar')).not.toBeInTheDocument());
    expect(requests.some(([url, options]) => url === '/api/projetos' && (options.method || 'GET') === 'GET')).toBe(true);
    expect(requests.some(([url, options]) => url === '/api/projetos/projeto-1' && (options.method || 'GET') === 'GET')).toBe(true);
    expect(requests.some(([url, options]) => url === '/api/projetos' && options.method === 'POST')).toBe(true);
    expect(requests.some(([url, options]) => url === '/api/projetos/projeto-1' && options.method === 'PUT')).toBe(true);
    expect(requests.some(([url, options]) => url === '/api/projetos/projeto-2' && options.method === 'DELETE')).toBe(true);
  });

  it('mostra carregamento e permite tentar novamente após erro de rede', async () => {
    let fail = true;
    global.fetch = vi.fn(async (url) => { if (fail) throw new TypeError('offline'); return url.endsWith('/projetos') ? json([project]) : json([client]); });
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível se comunicar');
    fail = false; await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findByText('Cozinha planejada')).toBeInTheDocument();
  });

  it('mantém cadastro, edição e exclusão de clientes pela API', async () => {
    const user = userEvent.setup(); render(<App />);
    await user.click(await screen.findByRole('button', { name: 'Clientes' }));
    await user.click(screen.getByRole('button', { name: /Novo cliente/ }));
    await user.type(screen.getByLabelText('Nome'), 'Bruno Carvalho');
    await user.type(screen.getByLabelText('Telefone'), '(21) 98888-2222');
    await user.click(screen.getByRole('button', { name: 'Cadastrar cliente' }));
    expect(await screen.findByText('Bruno Carvalho')).toBeInTheDocument();
    const row = screen.getByText('Bruno Carvalho').closest('article');
    await user.click(within(row).getByRole('button', { name: 'Editar' }));
    const name = screen.getByLabelText('Nome'); await user.clear(name); await user.type(name, 'Bruno Carvalho Lima');
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));
    expect(await screen.findByText('Bruno Carvalho Lima')).toBeInTheDocument();
    const editedRow = screen.getByText('Bruno Carvalho Lima').closest('article');
    await user.click(within(editedRow).getByRole('button', { name: 'Excluir' }));
    await user.click(screen.getByRole('button', { name: 'Excluir registro' }));
    await waitFor(() => expect(screen.queryByText('Bruno Carvalho Lima')).not.toBeInTheDocument());
    expect(requests.some(([url, options]) => url === '/api/clientes' && options.method === 'POST')).toBe(true);
    expect(requests.some(([url, options]) => url === '/api/clientes/cliente-2' && options.method === 'PUT')).toBe(true);
    expect(requests.some(([url, options]) => url === '/api/clientes/cliente-2' && options.method === 'DELETE')).toBe(true);
  });
});
