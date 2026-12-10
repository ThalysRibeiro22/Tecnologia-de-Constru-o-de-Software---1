// Formata telefone brasileiro enquanto o usuário digita: (00) 0000-0000 ou (00) 00000-0000.
export function formatarTelefone(valor) {
  let digitos = String(valor ?? '').replace(/\D/g, '');
  if (digitos.length > 11 && digitos.startsWith('55')) digitos = digitos.slice(2); // colagem com +55
  digitos = digitos.slice(0, 11);
  if (digitos.length === 0) return '';
  if (digitos.length <= 2) return `(${digitos}`;
  if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  if (digitos.length <= 10) return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

// Calcula o novo valor do campo. Se o usuário apagou só um símbolo — "(", ")", espaço ou "-" —
// remove o último dígito, para o Backspace não ficar preso na máscara.
export function proximoTelefone(novoValor, valorAnterior = '') {
  const digitosNovo = String(novoValor ?? '').replace(/\D/g, '');
  const digitosAntigo = String(valorAnterior ?? '').replace(/\D/g, '');
  const apagouSimbolo = novoValor.length < valorAnterior.length && digitosNovo === digitosAntigo;
  return formatarTelefone(apagouSimbolo ? digitosNovo.slice(0, -1) : novoValor);
}
