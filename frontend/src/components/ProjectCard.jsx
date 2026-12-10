import React from 'react';

const statuses = { orcamento: 'Orçamento', aprovado: 'Aprovado', producao: 'Em produção', pronto: 'Pronto', entregue: 'Entregue' };
export function StatusBadge({ status }) { return <span className={`badge badge-${status}`}>{statuses[status] || status}</span>; }

export default function ProjectCard({ project, onView, onEdit, onDelete }) {
  return <article className="project-card">
    <div className="project-card-top"><span className="eyebrow">{project.ambiente || 'Projeto sob medida'}</span><StatusBadge status={project.status} /></div>
    <h3>{project.titulo}</h3><p className="client-name">{project.clienteNome}</p>
    <p className="project-description">{project.descricao}</p>
    <div className="card-meta"><span>Aberto em {project.dataCriacao}</span><span className="mono">{project.id.slice(-8)}</span></div>
    <div className="card-actions"><button className="secondary" onClick={() => onView(project)}>Ver detalhes</button><button className="quiet" onClick={() => onEdit(project)}>Editar</button><button className="quiet danger-text" onClick={() => onDelete(project)}>Excluir</button></div>
  </article>;
}
