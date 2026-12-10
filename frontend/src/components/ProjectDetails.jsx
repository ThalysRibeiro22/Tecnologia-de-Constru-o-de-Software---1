import React, { useEffect, useState } from 'react';
import { StatusBadge } from './ProjectCard.jsx';
import { Feedback, Loading } from './Feedback.jsx';
import { projetosApi } from '../services/api.js';

export default function ProjectDetails({ project, onClose, onEdit }) {
  const [details, setDetails] = useState(null); const [error, setError] = useState(''); const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    setDetails(null); setError('');
    projetosApi.obter(project.id).then((data) => { if (current) setDetails(data); }).catch((e) => { if (current) setError(e.message || 'Não foi possível carregar o projeto.'); });
    return () => { current = false; };
  }, [project.id, attempt]);
  if (error) return <Feedback action="Tentar novamente" onAction={() => setAttempt((value) => value + 1)}>{error}</Feedback>;
  if (!details) return <Loading>Carregando detalhes do projeto...</Loading>;
  return <div className="detail-view"><div className="detail-title"><h3>{details.titulo}</h3><StatusBadge status={details.status} /></div><dl><div><dt>Cliente</dt><dd>{details.clienteNome}</dd></div><div><dt>Ambiente</dt><dd>{details.ambiente || 'Não informado'}</dd></div><div><dt>Data de criação</dt><dd>{details.dataCriacao}</dd></div><div className="detail-description"><dt>Descrição</dt><dd>{details.descricao}</dd></div></dl><div className="form-actions"><button className="secondary" onClick={onClose}>Fechar</button><button onClick={() => onEdit(details)}>Editar projeto</button></div></div>;
}
