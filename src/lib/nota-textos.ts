type TextosNota = { descricao_produto?: string | null; observacao?: string | null };

const limparTexto = (texto?: string | null) => texto?.trim() === "—" ? "" : texto?.trim() || "";

export function textosNota(nota: TextosNota) {
  const descricao = limparTexto(nota.descricao_produto);
  const observacao = limparTexto(nota.observacao);
  return { descricao, observacao, principal: descricao || observacao };
}

// A edição usa a mesma origem do texto apresentado, sem copiar dados entre campos.
export function salvarTextosNota(nota: TextosNota, principal: string, observacao: string) {
  const { descricao } = textosNota(nota);
  return descricao
    ? { descricao_produto: principal.trim() || null, observacao: observacao.trim() || null }
    : { descricao_produto: null, observacao: principal.trim() || null };
}