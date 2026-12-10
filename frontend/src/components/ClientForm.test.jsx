import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import ClientForm from './ClientForm.jsx';
import { formatarTelefone } from '../utils/telefone.js';

afterEach(cleanup);

describe('máscara de telefone', () => {
  it('formata celular e fixo, limita a 11 dígitos e aceita +55', () => {
    expect(formatarTelefone('62')).toBe('(62');
    expect(formatarTelefone('62999')).toBe('(62) 999');
    expect(formatarTelefone('6233334444')).toBe('(62) 3333-4444');
    expect(formatarTelefone('62999998888')).toBe('(62) 99999-8888');
    expect(formatarTelefone('629999988889999')).toBe('(62) 99999-8888');
    expect(formatarTelefone('+55 62 99999-8888')).toBe('(62) 99999-8888');
    expect(formatarTelefone('')).toBe('');
  });

  it('digitando só números o campo já fica com () e espaço e o envio é aceito', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue();
    render(<ClientForm onSave={onSave} onCancel={() => {}} />);
    const campo = screen.getByLabelText('Telefone');
    await user.type(screen.getByLabelText('Nome'), 'Maria');
    await user.type(campo, '62999998888');
    expect(campo).toHaveValue('(62) 99999-8888');
    await user.click(screen.getByRole('button', { name: 'Cadastrar cliente' }));
    expect(onSave).toHaveBeenCalledWith({ nome: 'Maria', telefone: '(62) 99999-8888', email: '' });
  });

  it('Backspace apaga normalmente mesmo sobre os símbolos', async () => {
    const user = userEvent.setup();
    render(<ClientForm onSave={vi.fn()} onCancel={() => {}} />);
    const campo = screen.getByLabelText('Telefone');
    await user.type(campo, '629999');
    expect(campo).toHaveValue('(62) 9999');
    await user.type(campo, '{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}');
    expect(campo).toHaveValue('(6');
  });

  it('telefone incompleto mostra erro e não envia', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<ClientForm onSave={onSave} onCancel={() => {}} />);
    await user.type(screen.getByLabelText('Nome'), 'Maria');
    await user.type(screen.getByLabelText('Telefone'), '6299');
    await user.click(screen.getByRole('button', { name: 'Cadastrar cliente' }));
    expect(screen.getByRole('alert')).toHaveTextContent('telefone completo');
    expect(onSave).not.toHaveBeenCalled();
  });
});
