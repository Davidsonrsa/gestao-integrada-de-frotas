import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calcularHorasBomDespacho,
  calcularMedicaoComHorasAnteriores,
  isContratoBomDespacho,
  isContratoComHorasProdutivas,
  isContratoCopasaVarginha,
} from "./medicao-bom-despacho";

test("Bom Despacho usa a tarifa produtiva informada", () => {
  assert.equal(calcularHorasBomDespacho(8, 0, 200, 72.5).valorProdutivo, 1600);
});

test("Bom Despacho usa a tarifa improdutiva informada", () => {
  assert.equal(calcularHorasBomDespacho(0, 2, 200, 72.5).valorImprodutivo, 145);
});

test("o valor diário soma HP e HI com suas tarifas próprias", () => {
  const resultado = calcularHorasBomDespacho(8, 2, 200, 72.5);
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

test("Copasa Varginha usa HP e HI sem confundir outros contratos da Copasa", () => {
  assert.equal(isContratoCopasaVarginha("24/3415 -COPASA - VARGINHA"), true);
  assert.equal(isContratoComHorasProdutivas("24/3415 -COPASA - VARGINHA"), true);
  assert.equal(isContratoCopasaVarginha("COPASA - OUTRA CIDADE"), false);
});

test("registro antigo da Copasa sem HP/HI mantém o cálculo pelos horários anteriores", () => {
  const resultado = calcularMedicaoComHorasAnteriores(null, null, 10, 150, true);
  assert.equal(resultado.totalHoras, 10);
  assert.equal(resultado.valorTotal, 1500);
});

test("registro da Copasa com HP/HI não soma novamente os horários anteriores", () => {
  const resultado = calcularMedicaoComHorasAnteriores(8, 2, 10, 200, true, 72.5);
  assert.equal(resultado.totalHoras, 10);
  assert.equal(resultado.valorTotal, 1745);
});


test("tarifas em branco não aplicam valores fixos automaticamente", () => {
  assert.equal(calcularHorasBomDespacho(8, 2).valorTotal, 0);
  assert.equal(calcularMedicaoComHorasAnteriores(8, 2, 10, 0, true).valorTotal, 0);
});

test("Copasa calcula HP e HI pelas duas tarifas informadas no contrato", () => {
  assert.equal(calcularMedicaoComHorasAnteriores(8, 2, 10, 250, true, 80).valorTotal, 2160);
});

test("Bom Despacho calcula HP e HI pelas duas tarifas informadas no contrato", () => {
  assert.equal(calcularMedicaoComHorasAnteriores(8, 2, 0, 180, false, 60).valorTotal, 1560);
});
