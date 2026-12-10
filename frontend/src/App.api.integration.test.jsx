import React from 'react';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import Database from 'better-sqlite3';
import App from './App.jsx';

const projectRoot = process.cwd();
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'madeiraflow-react-api-'));
const databasePath = path.join(tempDir, 'integracao.sqlite');
let serverProcess;
let origin;
let originalFetch;

function listen(server, port = 0) {
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server.address().port));
  });
}

function httpFetch(url, options = {}) {
  const target = new URL(url, origin);
  return new Promise((resolve, reject) => {
    const req = http.request(target, { method: options.method || 'GET', headers: options.headers || {} }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, json: async () => JSON.parse(text) });
      });
    });
    req.once('error', reject);
    if (options.body !== undefined) req.write(options.body);
    req.end();
  });
}

async function waitForApi() {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (serverProcess.exitCode !== null) throw new Error('O servidor de teste encerrou antes de iniciar.');
    try { const result = await httpFetch('/api/clientes'); if (result.ok) return; } catch { /* aguarda a porta */ }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error('O servidor de teste não iniciou no tempo esperado.');
}

beforeAll(async () => {
  originalFetch = globalThis.fetch;
  const probe = http.createServer();
  const port = await listen(probe);
  await new Promise((resolve) => probe.close(resolve));
  origin = `http://127.0.0.1:${port}`;
  serverProcess = spawn(process.execPath, [path.join(projectRoot, 'servidor', 'servidor.js'), `--porta=${port}`, '--atraso=0'], {
    cwd: projectRoot,
    env: { ...process.env, PORT: String(port), ATRASO_MS: '0', DATABASE_PATH: databasePath, LEGACY_JSON_PATH: path.join(tempDir, 'legacy-absent.json') },
    stdio: 'ignore',
  });
  globalThis.fetch = httpFetch;
  await waitForApi();
}, 15000);

afterAll(async () => {
  cleanup();
  globalThis.fetch = originalFetch;
  if (serverProcess && serverProcess.exitCode === null) {
    await new Promise((resolve) => { serverProcess.once('exit', resolve); serverProcess.kill(); });
  }
  fs.rmSync(tempDir, { recursive: true, force: true });
});

describe('integração React + API + SQLite', () => {
  it('consulta, abre detalhes, cria, edita e exclui um projeto persistido', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByRole('button', { name: /Novo projeto/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Novo projeto/ }));
    await user.type(screen.getByLabelText('Título do projeto'), 'Projeto da jornada integrada');
    const clientSelect = screen.getByLabelText('Cliente');
    await waitFor(() => expect(clientSelect.querySelectorAll('option').length).toBeGreaterThan(1));
    await user.selectOptions(clientSelect, clientSelect.querySelectorAll('option')[1].value);
    await user.type(screen.getByLabelText('Ambiente'), 'Oficina de teste');
    await user.type(screen.getByLabelText('Descrição'), 'Registro gravado pela interface React na API real.');
    await user.click(screen.getByRole('button', { name: 'Cadastrar projeto' }));
    expect(await screen.findByText('Projeto da jornada integrada')).toBeInTheDocument();

    let db = new Database(databasePath, { readonly: true });
    let saved = db.prepare('SELECT id, titulo, ambiente, descricao FROM projetos WHERE titulo = ?').get('Projeto da jornada integrada');
    db.close();
    expect(saved).toBeTruthy();
    expect(saved).toMatchObject({ titulo: 'Projeto da jornada integrada', ambiente: 'Oficina de teste', descricao: 'Registro gravado pela interface React na API real.' });

    let card = screen.getByText('Projeto da jornada integrada').closest('article');
    await user.click(within(card).getByRole('button', { name: 'Ver detalhes' }));
    expect(await within(screen.getByRole('dialog')).findByText('Registro gravado pela interface React na API real.')).toBeInTheDocument();

    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Editar projeto' }));
    const title = screen.getByLabelText('Título do projeto');
    await user.clear(title); await user.type(title, 'Projeto integrado atualizado');
    await user.selectOptions(screen.getByLabelText('Status'), 'aprovado');
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));
    expect(await screen.findByText('Projeto integrado atualizado')).toBeInTheDocument();

    db = new Database(databasePath, { readonly: true });
    saved = db.prepare('SELECT id, titulo, status FROM projetos WHERE titulo = ?').get('Projeto integrado atualizado');
    db.close();
    expect(saved).toBeTruthy();
    expect(saved).toMatchObject({ titulo: 'Projeto integrado atualizado', status: 'aprovado' });

    card = screen.getByText('Projeto integrado atualizado').closest('article');
    await user.click(within(card).getByRole('button', { name: 'Excluir' }));
    await user.click(screen.getByRole('button', { name: 'Excluir registro' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Projeto excluído com sucesso.'));
    expect(screen.queryByText('Projeto integrado atualizado')).not.toBeInTheDocument();
    db = new Database(databasePath, { readonly: true });
    const remaining = db.prepare('SELECT COUNT(*) AS total FROM projetos WHERE id = ?').get(saved.id).total;
    db.close();
    expect(remaining).toBe(0);
  }, 20000);
});
