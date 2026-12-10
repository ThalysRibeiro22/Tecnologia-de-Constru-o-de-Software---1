import React from 'react';
import { Feedback, Loading } from './Feedback.jsx';

export default function ClientsPage({ clients, projects, loading, error, retry, onCreate, onEdit, onDelete }) {
  return <><section className="hero"><div><p className="eyebrow">RELACIONAMENTO · CADASTROS</p><h1>Clientes</h1><p>Contatos vinculados aos projetos da oficina.</p></div><button onClick={onCreate}>＋ Novo cliente</button></section>
    <section className="toolbar"><div><h2>Seus clientes</h2><p>{clients.length} registros na base de dados</p></div></section>
    {loading ? <Loading>Carregando clientes...</Loading> : error ? <Feedback action="Tentar novamente" onAction={retry}>{error}</Feedback> : clients.length ? <div className="client-list">{clients.map((client) => <article className="client-row" key={client.id}><div className="avatar">{client.nome.trim().charAt(0).toUpperCase()}</div><div className="client-data"><h3>{client.nome}</h3><p>{client.telefone}{client.email ? ` · ${client.email}` : ''}</p></div><span className="client-projects">{projects.filter((p) => p.clienteId === client.id).length} projetos</span><div className="row-actions"><button className="quiet" onClick={() => onEdit(client)}>Editar</button><button className="quiet danger-text" onClick={() => onDelete(client)}>Excluir</button></div></article>)}</div> : <div className="empty-state"><h3>Nenhum cliente cadastrado</h3><p>Cadastre clientes para associá-los aos projetos.</p><button onClick={onCreate}>Cadastrar cliente</button></div>}
  </>;
}
