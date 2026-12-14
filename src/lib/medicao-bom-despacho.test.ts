import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calcularHorasBomDespacho,
  isContratoBomDespacho,
  VALOR_HORA_IMPRODUTIVA_BOM_DESPACHO,
  VALOR_HORA_PRODUTIVA_BOM_DESPACHO,
} from "./medicao-bom-despacho";

test("Bom Despacho usa R$ 200,00 para cada hora produtiva", () => {
  assert.equal(VALOR_HORA_PRODUTIVA_BOM_DESPACHO, 200);
  assert.equal(calcularHorasBomDespacho(8, 0).valorProdutivo, 1600);
});

test("Bom Despacho usa R$ 72,50 para cada hora improdutiva", () => {
  assert.equal(VALOR_HORA_IMPRODUTIVA_BOM_DESPACHO, 72.5);
  assert.equal(calcularHorasBomDespacho(0, 2).valorImprodutivo, 145);
});

test("o valor diário soma HP e HI com suas tarifas próprias", () => {
  const resultado = calcularHorasBomDespacho(8, 2);
  assert.equal(resultado.totalHoras, 10);
  assert.equal(resultado.valorTotal, 1745);
});

test("somente o contrato de Bom Despacho usa o formulário de HP e HI", () => {
  assert.equal(
    isContratoBomDespacho({ contratante: "Prefeitura Municipal de Bom Despacho" }),
    true,
  );
  assert.equal(
    isContratoBomDespacho('{"contratante":"Prefeitura Municipal de Bom Despacho"}'),
    true,
  );
  assert.equal(
    isContratoBomDespacho({ contratante: "Prefeitura Municipal de Nova Serrana" }),
    false,
  );
});
