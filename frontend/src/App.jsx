import React, { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import ProjectCard from './components/ProjectCard.jsx';
import ProjectForm from './components/ProjectForm.jsx';
import ClientForm from './components/ClientForm.jsx';
import ClientsPage from './components/ClientsPage.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import ProjectDetails from './components/ProjectDetails.jsx';
import Stat from './components/Stat.jsx';
import { Feedback, Loading, Modal } from './components/Feedback.jsx';
import { projetosApi, clientesApi } from './services/api.js';

const ANDAMENTO = ['aprovado', 'producao', 'pronto'];
const initial = { projects: [], clients: [], loading: true, error: '', action: '' };
function reducer(state, action) {
  switch (action.type) {
    case 'loaded': return { ...state, projects: action.projects, clients: action.clients, loading: false, error: '' };
    case 'loading': return { ...state, loading: true, error: '' };
    case 'failed': return { ...state, loading: false, error: action.message };
    case 'action': return { ...state, action: action.value };
    default: return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initial);
  const [page, setPage] = useState('projetos'); const [search, setSearch] = useState(''); const [filter, setFilter] = useState('');
  const [modal, setModal] = useState(null); const [toast, setToast] = useState('');
  const load = useCallback(async () => {
    dispatch({ type: 'loading' });
    try { const [projects, clients] = await Promise.all([projetosApi.listar(), clientesApi.listar()]); dispatch({ type: 'loaded', projects, clients }); }
    catch (e) { dispatch({ type: 'failed', message: e.message || 'Não foi possível carregar os dados.' }); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const matchesFilter = (p) => !filter || (filter === 'andamento' ? ANDAMENTO.includes(p.status) : p.status === filter);
  const visibleProjects = useMemo(() => state.projects.filter((p) => matchesFilter(p) && (!search || `${p.titulo} ${p.clienteNome}`.toLowerCase().includes(search.toLowerCase()))), [state.projects, filter, search]); // eslint-disable-line react-hooks/exhaustive-deps
  const counts = useMemo(() => { const all = state.projects.reduce((acc, p) => { acc[p.status] = (acc[p.status] || 0) + 1; return acc; }, {}); all.andamento = ANDAMENTO.reduce((sum, st) => sum + (all[st] || 0), 0); return all; }, [state.projects]);
  const toggleFilter = (value) => setFilter((current) => (current === value ? '' : value));

  async function refreshAndNotify(message) { await load(); setModal(null); setToast(message); window.setTimeout(() => setToast(''), 3500); }
  async function saveProject(data) { dispatch({ type: 'action', value: 'salvando' }); try { if (modal.project) await projetosApi.atualizar(modal.project.id, data); else await projetosApi.criar(data); } finally { dispatch({ type: 'action', value: '' }); } await refreshAndNotify(modal.project ? 'Projeto atualizado com sucesso.' : 'Projeto cadastrado com sucesso.'); }
  async function deleteProject() { dispatch({ type: 'action', value: 'excluindo' }); try { await projetosApi.excluir(modal.project.id); } catch (e) { setModal({ ...modal, error: e.message }); return; } finally { dispatch({ type: 'action', value: '' }); } await refreshAndNotify('Projeto excluído com sucesso.'); }
  async function saveClient(data) { if (modal.client) await clientesApi.atualizar(modal.client.id, data); else await clientesApi.criar(data); await refreshAndNotify(modal.client ? 'Cliente atualizado com sucesso.' : 'Cliente cadastrado com sucesso.'); }
  async function deleteClient() { dispatch({ type: 'action', value: 'excluindo' }); try { await clientesApi.excluir(modal.client.id); } catch (e) { setModal({ ...modal, error: e.message }); return; } finally { dispatch({ type: 'action', value: '' }); } await refreshAndNotify('Cliente excluído com sucesso.'); }

  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#inicio" onClick={(e) => { e.preventDefault(); setPage('projetos'); }}><span className="brand-mark">M</span><span>Madeira<span>Flow</span><small>GESTÃO DE MARCENARIA</small></span></a>
      <nav aria-label="Navegação principal"><button className={page === 'projetos' ? 'nav-active' : ''} onClick={() => setPage('projetos')}>Projetos</button><button className={page === 'clientes' ? 'nav-active' : ''} onClick={() => setPage('clientes')}>Clientes</button></nav>
      <div className="topbar-note"><span className="online-dot" /> API conectada</div>
    </header>
    <main className="main-content">
      {page === 'projetos' ? <>
        <section className="hero"><div><p className="eyebrow">OFICINA · VISÃO GERAL</p><h1>Projetos que ganham forma.</h1><p>Acompanhe cada trabalho, do orçamento à entrega.</p></div><button onClick={() => setModal({ type: 'project-form' })}>＋ Novo projeto</button></section>
        <section className="stats" aria-label="Resumo dos projetos">
          <Stat value={counts.andamento} label="Em andamento" active={filter === 'andamento'} onClick={() => toggleFilter('andamento')} />
          <Stat value={counts.orcamento || 0} label="Orçamento" active={filter === 'orcamento'} onClick={() => toggleFilter('orcamento')} />
          <Stat value={counts.aprovado || 0} label="Aprovado" active={filter === 'aprovado'} onClick={() => toggleFilter('aprovado')} />
          <Stat value={counts.producao || 0} label="Em produção" active={filter === 'producao'} onClick={() => toggleFilter('producao')} />
          <Stat value={counts.pronto || 0} label="Pronto para entrega" highlight active={filter === 'pronto'} onClick={() => toggleFilter('pronto')} />
        </section>
        <p className="stats-note">{counts.entregue || 0} entregues · <button type="button" className="text-button" onClick={() => toggleFilter('entregue')}>{filter === 'entregue' ? 'Mostrar todos' : 'Ver entregues'}</button></p>
        <section className="toolbar"><div><h2>Seus projetos</h2><p>{state.projects.length} registros na base de dados</p></div><div className="filters"><label className="sr-only" htmlFor="search">Buscar projeto ou cliente</label><input id="search" type="search" placeholder="Buscar projeto ou cliente" value={search} onChange={(e) => setSearch(e.target.value)} /><label className="sr-only" htmlFor="status-filter">Filtrar por status</label><select id="status-filter" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="">Todos os status</option><option value="andamento">Em andamento</option><option value="orcamento">Orçamento</option><option value="aprovado">Aprovado</option><option value="producao">Em produção</option><option value="pronto">Pronto</option><option value="entregue">Entregue</option></select></div></section>
        {state.loading ? <Loading>Carregando projetos...</Loading> : state.error ? <Feedback action="Tentar novamente" onAction={load}>{state.error}</Feedback> : visibleProjects.length ? <section className="project-grid" aria-label="Lista de projetos">{visibleProjects.map((project) => <ProjectCard key={project.id} project={project} onView={(p) => setModal({ type: 'detail', project: p })} onEdit={(p) => setModal({ type: 'project-form', project: p })} onDelete={(p) => setModal({ type: 'delete-project', project: p })} />)}</section> : <div className="empty-state"><span>⌂</span><h3>{state.projects.length ? 'Nenhum projeto encontrado' : 'Sua oficina começa aqui'}</h3><p>{state.projects.length ? 'Ajuste os filtros e tente novamente.' : 'Cadastre o primeiro projeto para acompanhar o trabalho.'}</p>{!state.projects.length && <button onClick={() => setModal({ type: 'project-form' })}>Cadastrar projeto</button>}</div>}
      </> : <ClientsPage clients={state.clients} projects={state.projects} loading={state.loading} error={state.error} retry={load} onCreate={() => setModal({ type: 'client-form' })} onEdit={(c) => setModal({ type: 'client-form', client: c })} onDelete={(c) => setModal({ type: 'delete-client', client: c })} />}
    </main>
    <footer className="footer"><span>MadeiraFlow <i>•</i> Feito para acompanhar o trabalho bem feito.</span><span>Dados persistidos na API e no SQLite</span></footer>
    {toast && <div className="toast" role="status">✓ {toast}</div>}
    {modal?.type === 'project-form' && <Modal title={modal.project ? 'Editar projeto' : 'Novo projeto'} onClose={() => setModal(null)}><ProjectForm project={modal.project} clients={state.clients} onSave={saveProject} onCancel={() => setModal(null)} /></Modal>}
    {modal?.type === 'client-form' && <Modal title={modal.client ? 'Editar cliente' : 'Novo cliente'} onClose={() => setModal(null)}><ClientForm client={modal.client} onSave={saveClient} onCancel={() => setModal(null)} /></Modal>}
    {modal?.type === 'detail' && <Modal title="Detalhes do projeto" onClose={() => setModal(null)}><ProjectDetails project={modal.project} onClose={() => setModal(null)} onEdit={(project) => setModal({ type: 'project-form', project })} /></Modal>}
    {modal?.type === 'delete-project' && <ConfirmModal item={modal.project.titulo} error={modal.error} busy={state.action === 'excluindo'} onCancel={() => setModal(null)} onConfirm={deleteProject} />}
    {modal?.type === 'delete-client' && <ConfirmModal item={modal.client.nome} error={modal.error} busy={state.action === 'excluindo'} onCancel={() => setModal(null)} onConfirm={deleteClient} />}
  </div>;
}
