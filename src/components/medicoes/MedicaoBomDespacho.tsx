import {
  calcularMedicaoComHorasAnteriores,
  type DiaHorasBomDespacho,
} from "@/lib/medicao-bom-despacho";
import { formatarDuasCasas } from "@/lib/medicao-formatacao";

interface MaquinaBomDespacho {
  id: string;
  codigo: string;
  tipo: string;
  operador: string;
  valorHora: number;
  valorHoraImprodutiva?: number | null;
  dataAprovacao: string;
  dias: DiaHorasBomDespacho[];
}

type CampoDia =
  | "manhaInicio"
  | "manhaFim"
  | "tardeInicio"
  | "tardeFim"
  | "horasProdutivas"
  | "horasImprodutivas"
  | "observacao";

interface MedicaoBomDespachoProps {
  contratante: string;
  numeroContrato: string;
  mesNome: string;
  ano: number;
  maquina: MaquinaBomDespacho;
  maquinasDoMes: MaquinaBomDespacho[];
  mostrarHorarios: boolean;
  onAtualizarTarifa: (campo: "valorHora" | "valorHoraImprodutiva", valor: string) => void;
  onAtualizarDia: (indice: number, campo: CampoDia, valor: string) => void;
  onAtualizarDataAprovacao: (valor: string) => void;
}

function calcularSubtotal(inicio: string, fim: string): number {
  if (!inicio || !fim) return 0;
  const [horaInicio = 0, minutoInicio = 0] = inicio.split(":").map(Number);
  const [horaFim = 0, minutoFim = 0] = fim.split(":").map(Number);
  const minutos = horaFim * 60 + minutoFim - (horaInicio * 60 + minutoInicio);
  return minutos > 0 ? minutos / 60 : 0;
}

function formatarHoraInput(valor: string): string {
  const limpo = valor.replace(/\D/g, "");
  if (!limpo) return "";
  if (limpo.length <= 2) return `${limpo.padStart(2, "0")}:00`;
  if (limpo.length === 3) return `${limpo.slice(0, 1).padStart(2, "0")}:${limpo.slice(1, 3)}`;
  return `${limpo.slice(0, 2)}:${limpo.slice(2, 4)}`;
}

export function MedicaoBomDespacho({
  contratante,
  numeroContrato,
  mesNome,
  ano,
  maquina,
  maquinasDoMes,
  mostrarHorarios,
  onAtualizarTarifa,
  onAtualizarDia,
  onAtualizarDataAprovacao,
}: MedicaoBomDespachoProps) {
  let totalHp = 0;
  let totalHi = 0;
  let totalValorHp = 0;
  let totalValorHi = 0;
  let totalGeral = 0;
  let totalHorasGeral = 0;

  const calcularDia = (item: MaquinaBomDespacho, dia: DiaHorasBomDespacho) => {
    const horasAnteriores =
      calcularSubtotal(dia.manhaInicio, dia.manhaFim) +
      calcularSubtotal(dia.tardeInicio, dia.tardeFim);
    return calcularMedicaoComHorasAnteriores(
      dia.horasProdutivas,
      dia.horasImprodutivas,
      horasAnteriores,
      item.valorHora,
      mostrarHorarios,
      item.valorHoraImprodutiva ?? 0,
    );
  };

  const totalContrato = maquinasDoMes.reduce(
    (totais, item) => {
      item.dias.forEach((dia) => {
        const calculo = calcularDia(item, dia);
        totais.hp += calculo.hp;
        totais.hi += calculo.hi;
        totais.valor += calculo.valorTotal;
      });
      return totais;
    },
    { hp: 0, hi: 0, valor: 0 },
  );

  const campoHorario = (
    dia: DiaHorasBomDespacho,
    indice: number,
    campo: "manhaInicio" | "manhaFim" | "tardeInicio" | "tardeFim",
    placeholder: string,
  ) => (
    <input
      aria-label={`${campo} do dia ${indice + 1}`}
      type="text"
      value={dia[campo]}
      placeholder={placeholder}
      onChange={(event) => onAtualizarDia(indice, campo, event.target.value)}
      onBlur={(event) => onAtualizarDia(indice, campo, formatarHoraInput(event.target.value))}
      className="w-11 rounded border bg-white p-0.5 text-center text-[10px] print:border-none print:bg-transparent"
    />
  );

  return (
    <div className="medicao-documento space-y-2 print:space-y-1">
      <div className="border border-gray-800 text-[10px] print:text-[8px]">
        <div className="border-b border-gray-800 bg-gray-200 py-1 text-center font-bold uppercase">
          CONTROLE DE HORAS PRODUTIVAS E IMPRODUTIVAS - {mesNome.toUpperCase()} / {ano}
        </div>
        <div className="grid grid-cols-2 border-b border-gray-800 p-1 font-semibold">
          <div>CONTRATANTE: {contratante.toUpperCase()}</div>
          <div>CONTRATO Nº: {numeroContrato}</div>
        </div>
        <div className="grid grid-cols-1 gap-1 p-1 font-semibold md:grid-cols-3">
          <div>
            EQUIPAMENTO: {maquina.tipo.toUpperCase()} ({maquina.codigo})
          </div>
          <div>OPERADOR: {maquina.operador.toUpperCase()}</div>
          <div className="md:text-right">
            <label>HP (R$): <input aria-label="Tarifa HP (R$)" type="number" min="0" step="0.01" value={maquina.valorHora || ""} onChange={(event) => onAtualizarTarifa("valorHora", event.target.value)} className="w-20 rounded border p-0.5 print:border-none print:bg-transparent" /></label>{" "}
            <label>HI (R$): <input aria-label="Tarifa HI (R$)" type="number" min="0" step="0.01" value={maquina.valorHoraImprodutiva ?? ""} onChange={(event) => onAtualizarTarifa("valorHoraImprodutiva", event.target.value)} className="w-20 rounded border p-0.5 print:border-none print:bg-transparent" /></label>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto border border-gray-800">
        <table className="w-full border-collapse text-left text-[10px] print:text-[8px]">
          <thead>
            <tr className="border-b border-gray-800 bg-gray-200 text-center font-bold text-gray-900">
              <th className="border-r border-gray-800 p-1" rowSpan={2}>
                Data
              </th>
              <th className="border-r border-gray-800 p-1" rowSpan={2}>
                Dia
              </th>
              {mostrarHorarios && (
                <>
                  <th className="border-r border-gray-800 p-1" colSpan={3}>
                    MANHÃ
                  </th>
                  <th className="border-r border-gray-800 p-1" colSpan={3}>
                    TARDE
                  </th>
                </>
              )}
              <th className="border-r border-gray-800 p-1" colSpan={2}>
                HORAS PRODUTIVAS
              </th>
              <th className="border-r border-gray-800 p-1" colSpan={2}>
                HORAS IMPRODUTIVAS
              </th>
              <th className="border-r border-gray-800 p-1" rowSpan={2}>
                TOTAL HORAS
              </th>
              <th className="border-r border-gray-800 p-1" rowSpan={2}>
                VALOR TOTAL
              </th>
              <th className="p-1" rowSpan={2}>
                OBSERVAÇÃO
              </th>
            </tr>
            <tr className="border-b border-gray-800 bg-gray-100 text-center font-semibold text-gray-800">
              {mostrarHorarios && (
                <>
                  <th className="border-r border-gray-800 p-0.5">INI</th>
                  <th className="border-r border-gray-800 p-0.5">FIM</th>
                  <th className="border-r border-gray-800 p-0.5">SUB</th>
                  <th className="border-r border-gray-800 p-0.5">INI</th>
                  <th className="border-r border-gray-800 p-0.5">FIM</th>
                  <th className="border-r border-gray-800 p-0.5">SUB</th>
                </>
              )}
              <th className="border-r border-gray-800 p-0.5">HP</th>
              <th className="border-r border-gray-800 p-0.5">
                Valor HP (R$)
              </th>
              <th className="border-r border-gray-800 p-0.5">HI</th>
              <th className="border-r border-gray-800 p-0.5">
                Valor HI (R$)
              </th>
            </tr>
          </thead>
          <tbody>
            {maquina.dias.map((dia, indice) => {
              const calculo = calcularDia(maquina, dia);
              const subManha = calcularSubtotal(dia.manhaInicio, dia.manhaFim);
              const subTarde = calcularSubtotal(dia.tardeInicio, dia.tardeFim);
              totalHp += calculo.hp;
              totalHi += calculo.hi;
              totalValorHp += calculo.valorProdutivo;
              totalValorHi += calculo.valorImprodutivo;
              totalGeral += calculo.valorTotal;
              totalHorasGeral += calculo.totalHoras;
              const isFDS = dia.diaSemana === "sábado" || dia.diaSemana === "domingo";

              return (
                <tr
                  key={dia.dataStr}
                  className={`border-b border-gray-300 text-center ${isFDS ? "bg-gray-100" : ""}`}
                >
                  <td className="border-r border-gray-300 p-0.5">{dia.dataStr}</td>
                  <td className="border-r border-gray-300 p-0.5">{dia.diaSemana}</td>
                  {mostrarHorarios && (
                    <>
                      <td className="border-r border-gray-300 p-0.5">
                        {campoHorario(dia, indice, "manhaInicio", "07:00")}
                      </td>
                      <td className="border-r border-gray-300 p-0.5">
                        {campoHorario(dia, indice, "manhaFim", "12:00")}
                      </td>
                      <td className="border-r border-gray-300 p-0.5">
                        {subManha > 0 ? formatarDuasCasas(subManha) : ""}
                      </td>
                      <td className="border-r border-gray-300 p-0.5">
                        {campoHorario(dia, indice, "tardeInicio", "13:00")}
                      </td>
                      <td className="border-r border-gray-300 p-0.5">
                        {campoHorario(dia, indice, "tardeFim", "18:00")}
                      </td>
                      <td className="border-r border-gray-300 p-0.5">
                        {subTarde > 0 ? formatarDuasCasas(subTarde) : ""}
                      </td>
                    </>
                  )}
                  <td className="border-r border-gray-300 p-0.5">
                    <input
                      aria-label={`HP do dia ${indice + 1}`}
                      type="number"
                      min="0"
                      step="0.25"
                      value={dia.horasProdutivas}
                      onChange={(event) =>
                        onAtualizarDia(indice, "horasProdutivas", event.target.value)
                      }
                      className="w-12 rounded border bg-white p-0.5 text-center text-[10px] print:border-none print:bg-transparent"
                      placeholder="0"
                    />
                  </td>
                  <td className="border-r border-gray-300 p-0.5 text-green-700">
                    {calculo.valorProdutivo > 0
                      ? `R$ ${formatarDuasCasas(calculo.valorProdutivo)}`
                      : ""}
                  </td>
                  <td className="border-r border-gray-300 p-0.5">
                    <input
                      aria-label={`HI do dia ${indice + 1}`}
                      type="number"
                      min="0"
                      step="0.25"
                      value={dia.horasImprodutivas}
                      onChange={(event) =>
                        onAtualizarDia(indice, "horasImprodutivas", event.target.value)
                      }
                      className="w-12 rounded border bg-white p-0.5 text-center text-[10px] print:border-none print:bg-transparent"
                      placeholder="0"
                    />
                  </td>
                  <td className="border-r border-gray-300 p-0.5 text-green-700">
                    {calculo.valorImprodutivo > 0
                      ? `R$ ${formatarDuasCasas(calculo.valorImprodutivo)}`
                      : ""}
                  </td>
                  <td className="border-r border-gray-300 p-0.5 font-bold">
                    {calculo.totalHoras > 0 ? formatarDuasCasas(calculo.totalHoras) : ""}
                  </td>
                  <td className="border-r border-gray-300 p-0.5 font-bold text-green-800">
                    {calculo.valorTotal > 0 ? `R$ ${formatarDuasCasas(calculo.valorTotal)}` : ""}
                  </td>
                  <td className="p-0.5">
                    <input
                      aria-label={`Observação do dia ${indice + 1}`}
                      type="text"
                      value={dia.observacao}
                      onChange={(event) => onAtualizarDia(indice, "observacao", event.target.value)}
                      className="w-full rounded border bg-white p-0.5 text-[10px] print:border-none print:bg-transparent"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t border-gray-800 bg-gray-200 text-center text-[10px] font-bold">
              <td className="border-r border-gray-800 p-1" colSpan={mostrarHorarios ? 8 : 2}>
                TOTAL GERAL
              </td>
              <td className="border-r border-gray-800 p-1">{formatarDuasCasas(totalHp)}</td>
              <td className="border-r border-gray-800 p-1 text-green-800">
                R$ {formatarDuasCasas(totalValorHp)}
              </td>
              <td className="border-r border-gray-800 p-1">{formatarDuasCasas(totalHi)}</td>
              <td className="border-r border-gray-800 p-1 text-green-800">
                R$ {formatarDuasCasas(totalValorHi)}
              </td>
              <td className="border-r border-gray-800 p-1">{formatarDuasCasas(totalHorasGeral)}</td>
              <td className="border-r border-gray-800 p-1 text-green-800">
                R$ {formatarDuasCasas(totalGeral)}
              </td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex flex-wrap justify-end gap-4 border border-gray-800 bg-orange-50 p-2 text-xs font-bold text-gray-900 print:hidden">
        <span>
          Total do contrato no mês: HP {formatarDuasCasas(totalContrato.hp)}h | HI{" "}
          {formatarDuasCasas(totalContrato.hi)}h | R$ {formatarDuasCasas(totalContrato.valor)}
        </span>
      </div>

      <div className="medicao-assinaturas space-y-4 border border-gray-800 bg-white p-3 text-xs print:mt-4 print:space-y-0">
        <div className="flex items-center gap-2 print:hidden">
          <span className="font-bold">DATA DE APROVAÇÃO:</span>
          <input
            type="date"
            value={maquina.dataAprovacao || ""}
            onChange={(event) => onAtualizarDataAprovacao(event.target.value)}
            className="rounded border p-1 text-xs"
          />
        </div>
        <div className="medicao-assinaturas-linhas grid grid-cols-2 gap-8 pt-12 text-center">
          <div className="border-t border-gray-800 pt-1 font-semibold">
            Responsável pela Medição / Executante
          </div>
          <div className="border-t border-gray-800 pt-1 font-semibold">
            Fiscal / Gestor do Contrato
          </div>
        </div>
      </div>
    </div>
  );
}
