import { test } from "node:test";
import assert from "node:assert/strict";
import { podeEditarContrato } from "./equipamento-contrato";

test("somente o administrador pode editar os dados do contrato", () => {
  assert.equal(podeEditarContrato("admin"), true);
  assert.equal(podeEditarContrato("colaborador"), false);
  assert.equal(podeEditarContrato("operador"), false);
  assert.equal(podeEditarContrato(null), false);
});
