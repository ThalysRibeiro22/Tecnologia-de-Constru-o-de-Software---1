export class ApiError extends Error {
  constructor(message, status = 0, code = 'REDE') { super(message); this.name = 'ApiError'; this.status = status; this.code = code; }
}

export async function request(path, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Não foi possível se comunicar com o servidor. Verifique a conexão e tente novamente.');
  }
  if (response.status === 204) return null;
  let payload;
  try { payload = await response.json(); }
  catch { throw new ApiError('A resposta do servidor não pôde ser interpretada.', response.status, 'RESPOSTA_INVALIDA'); }
  if (!response.ok) {
    throw new ApiError(payload?.erro?.mensagem || 'Não foi possível concluir a operação.', response.status, payload?.erro?.codigo || 'ERRO_API');
  }
  return payload.dados;
}

export const projetosApi = {
  listar: () => request('/projetos'),
  obter: (id) => request(`/projetos/${encodeURIComponent(id)}`),
  criar: (dados) => request('/projetos', { method: 'POST', body: dados }),
  atualizar: (id, dados) => request(`/projetos/${encodeURIComponent(id)}`, { method: 'PUT', body: dados }),
  excluir: (id) => request(`/projetos/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

export const clientesApi = {
  listar: () => request('/clientes'),
  criar: (dados) => request('/clientes', { method: 'POST', body: dados }),
  atualizar: (id, dados) => request(`/clientes/${encodeURIComponent(id)}`, { method: 'PUT', body: dados }),
  excluir: (id) => request(`/clientes/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
