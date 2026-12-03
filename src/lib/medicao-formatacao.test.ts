import { test } from "node:test";
import assert from "node:assert/strict";
import { formatarDuasCasas } from "./medicao-formatacao";

test("valor diário com três decimais aparece com duas casas", () => {
  assert.equal(formatarDuasCasas(1077.047), "1.077,05");
  assert.equal(formatarDuasCasas(977.845), "977,85");
});

test("valor da hora mantém exatamente duas casas", () => {
  assert.equal(formatarDuasCasas(170.06), "170,06");
});
