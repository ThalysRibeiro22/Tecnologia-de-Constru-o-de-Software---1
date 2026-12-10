import React, { useState } from 'react';

const blank = { titulo: '', clienteId: '', ambiente: '', descricao: '', status: 'orcamento' };
export default function ProjectForm({ project, clients, onSave, onCancel }) {
  const [form, setForm] = useState(project ? { titulo: project.titulo, clienteId: project.clienteId, ambiente: project.ambiente, descricao: project.descricao, status: project.status } : blank);
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const update = (event) => setForm((old) => ({ ...old, [event.target.name]: event.target.value }));
  async function submit(event) {
    event.preventDefault(); setError('');
    if (!form.titulo.trim() || !form.clienteId || !form.descricao.trim()) { setError('Preencha o título, o cliente e a descrição.'); return; }
    setBusy(true);
    try { await onSave({ ...form, titulo: form.titulo.trim(), descricao: form.descricao.trim(), ambiente: form.ambiente.trim() }); }
    catch (e) { setError(e.message || 'Não foi possível salvar as informações.'); }
    finally { setBusy(false); }
  }
  return <form className="form-stack" onSubmit={submit}>
    {error && <div className="notice error" role="alert">{error}</div>}
    <label>Título do projeto<input name="titulo" value={form.titulo} onChange={update} maxLength="120" required autoFocus /></label>
    <label>Cliente<select name="clienteId" value={form.clienteId} onChange={update} required><option value="">Selecione um cliente</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
    <label>Ambiente<input name="ambiente" value={form.ambiente} onChange={update} maxLength="100" placeholder="Ex.: Cozinha" /></label>
    <label>Descrição<textarea name="descricao" value={form.descricao} onChange={update} rows="4" maxLength="2000" required /></label>
    <label>Status<select name="status" value={form.status} onChange={update}><option value="orcamento">Orçamento</option><option value="aprovado">Aprovado</option><option value="producao">Em produção</option><option value="pronto">Pronto</option><option value="entregue">Entregue</option></select></label>
    <div className="form-actions"><button className="secondary" type="button" onClick={onCancel} disabled={busy}>Cancelar</button><button type="submit" disabled={busy}>{busy ? 'Salvando alterações...' : project ? 'Salvar alterações' : 'Cadastrar projeto'}</button></div>
  </form>;
}
