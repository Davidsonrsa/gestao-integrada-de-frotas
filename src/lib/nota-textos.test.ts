import { test } from "node:test";
import assert from "node:assert/strict";
import { textosNota, salvarTextosNota } from "./nota-textos";

test("observação lançada aparece no campo principal da edição", () => {
  const nota = { descricao_produto: "—", observacao: "SOCORRO MECANICO" };
  assert.equal(textosNota(nota).principal, "SOCORRO MECANICO");
  assert.deepEqual(salvarTextosNota(nota, "SOCORRO MECANICO", ""), {
    descricao_produto: null, observacao: "SOCORRO MECANICO",
  });
});

test("descrição e observação distintas são preservadas na edição", () => {
  const nota = { descricao_produto: "DIAFRAGMA", observacao: "CB 02" };
  assert.deepEqual(textosNota(nota), {
    descricao: "DIAFRAGMA", observacao: "CB 02", principal: "DIAFRAGMA",
  });
  assert.deepEqual(salvarTextosNota(nota, "DIAFRAGMA NOVO", "CB 02"), {
    descricao_produto: "DIAFRAGMA NOVO", observacao: "CB 02",
  });
});