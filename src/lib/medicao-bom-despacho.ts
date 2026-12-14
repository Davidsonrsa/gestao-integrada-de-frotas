export const VALOR_HORA_PRODUTIVA_BOM_DESPACHO = 200;
export const VALOR_HORA_IMPRODUTIVA_BOM_DESPACHO = 72.5;

export interface IdentificacaoContratoBomDespacho {
  contratante?: string;
  numero?: string;
}

export interface DiaHorasBomDespacho {
  dataStr: string;
  diaSemana: string;
  horasProdutivas: string;
  horasImprodutivas: string;
  observacao: string;
}

function textoNormalizado(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
}

export function isContratoBomDespacho(
  contrato: IdentificacaoContratoBomDespacho | string | null | undefined,
): boolean {
  const texto =
    typeof contrato === "string"
      ? contrato
      : `${contrato?.contratante ?? ""} ${contrato?.numero ?? ""}`;
  return textoNormalizado(texto).includes("BOM DESPACHO");
}

function horasValidas(valor: number | string | null | undefined): number {
  const numero = Number(typeof valor === "string" ? valor.replace(",", ".") : valor);
  return Number.isFinite(numero) ? Math.max(0, numero) : 0;
}

export function calcularHorasBomDespacho(
  horasProdutivas: number | string | null | undefined,
  horasImprodutivas: number | string | null | undefined,
  valorHoraProdutiva = VALOR_HORA_PRODUTIVA_BOM_DESPACHO,
  valorHoraImprodutiva = VALOR_HORA_IMPRODUTIVA_BOM_DESPACHO,
) {
  const hp = horasValidas(horasProdutivas);
  const hi = horasValidas(horasImprodutivas);
  const valorProdutivo = hp * valorHoraProdutiva;
  const valorImprodutivo = hi * valorHoraImprodutiva;

  return {
    hp,
    hi,
    totalHoras: hp + hi,
    valorProdutivo,
    valorImprodutivo,
    valorTotal: valorProdutivo + valorImprodutivo,
  };
}
