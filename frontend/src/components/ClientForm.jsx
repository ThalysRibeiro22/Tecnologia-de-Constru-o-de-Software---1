import React, { useState } from 'react';
import { formatarTelefone, proximoTelefone } from '../utils/telefone.js';

export default function ClientForm({ client, onSave, onCancel }) {
  const [form, setForm] = useState({ nome: client?.nome || '', telefone: formatarTelefone(client?.telefone || ''), email: client?.email || '' });
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const update = (e) => { const { name, value } = e.target; setForm((old) => ({ ...old, [name]: name === 'telefone' ? proximoTelefone(value, old.telefone) : value })); };
  async function submit(e) {
    e.preventDefault(); setError('');
    if (!form.nome.trim()) { setError('Informe o nome do cliente.'); return; }
    if (!/^\(\d{2}\)\s?\d{4,5}-\d{4}$/.test(form.telefone.trim())) { setError('Informe o telefone completo com DDD, por exemplo (62) 99999-9999.'); return; }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setError('Informe um e-mail válido.'); return; }
    setBusy(true);
    try { await onSave({ nome: form.nome.trim(), telefone: form.telefone.trim(), email: form.email.trim() }); }
    catch (err) { setError(err.message || 'Não foi possível salvar as informações.'); }
    finally { setBusy(false); }
  }
  return <form className="form-stack" onSubmit={submit}>
    {error && <div className="notice error" role="alert">{error}</div>}
    <label>Nome<input name="nome" value={form.nome} onChange={update} required autoFocus /></label>
    <label>Telefone<input name="telefone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength="15" value={form.telefone} onChange={update} placeholder="(00) 00000-0000" required /></label>
    <label>E-mail<input name="email" type="email" value={form.email} onChange={update} /></label>
    <div className="form-actions"><button className="secondary" type="button" onClick={onCancel} disabled={busy}>Cancelar</button><button disabled={busy}>{busy ? 'Salvando...' : client ? 'Salvar alterações' : 'Cadastrar cliente'}</button></div>
  </form>;
}
