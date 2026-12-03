const formatoDuasCasas = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formata apenas a apresentação; os cálculos e valores salvos permanecem inalterados. */
export function formatarDuasCasas(valor: number): string {
  return formatoDuasCasas.format(valor);
}
