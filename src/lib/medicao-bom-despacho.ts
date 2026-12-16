export const VALOR_HORA_PRODUTIVA_BOM_DESPACHO = 200;
export const VALOR_HORA_IMPRODUTIVA_BOM_DESPACHO = 72.5;

export interface IdentificacaoContratoBomDespacho {
  contratante?: string;
  numero?: string;
}

export interface DiaHorasBomDespacho {
  dataStr: string;
  diaSemana: string;
  manhaInicio: string;
  manhaFim: string;
  tardeInicio: string;
  tardeFim: string;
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

function textoDoContrato(
  contrato: IdentificacaoContratoBomDespacho | string | null | undefined,
): string {
  return textoNormalizado(
    typeof contrato === "string"
      ? contrato
      : `${contrato?.contratante ?? ""} ${contrato?.numero ?? ""}`,
  );
}

export function isContratoBomDespacho(
  contrato: IdentificacaoContratoBomDespacho | string | null | undefined,
): boolean {
  return textoDoContrato(contrato).includes("BOM DESPACHO");
}

export function isContratoCopasaVarginha(
  contrato: IdentificacaoContratoBomDespacho | string | null | undefined,
): boolean {
  const texto = textoDoContrato(contrato);
  return texto.includes("COPASA") && texto.includes("VARGINHA");
}

export function isContratoComHorasProdutivas(
  contrato: IdentificacaoContratoBomDespacho | string | null | undefined,
): boolean {
  return isContratoBomDespacho(contrato) || isContratoCopasaVarginha(contrato);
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

export function calcularMedicaoComHorasAnteriores(
  horasProdutivas: number | string | null | undefined,
  horasImprodutivas: number | string | null | undefined,
  horasAnteriores: number,
  valorHoraAnterior: number,
  permitirHorasAnteriores: boolean,
  valorHoraImprodutiva = VALOR_HORA_IMPRODUTIVA_BOM_DESPACHO,
) {
  const hpFoiLancado =
    horasProdutivas !== null && horasProdutivas !== undefined && horasProdutivas !== "";
  const hiFoiLancado =
    horasImprodutivas !== null && horasImprodutivas !== undefined && horasImprodutivas !== "";
  if (permitirHorasAnteriores && !hpFoiLancado && !hiFoiLancado) {
    const horas = horasValidas(horasAnteriores);
    return {
      hp: 0,
      hi: 0,
      totalHoras: horas,
      valorProdutivo: 0,
      valorImprodutivo: 0,
      valorTotal: horas * horasValidas(valorHoraAnterior),
    };
  }
  return calcularHorasBomDespacho(
    horasProdutivas,
    horasImprodutivas,
    VALOR_HORA_PRODUTIVA_BOM_DESPACHO,
    valorHoraImprodutiva,
  );
}
