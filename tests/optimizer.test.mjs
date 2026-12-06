import assert from "node:assert/strict";
import test from "node:test";

import {
  buscarPredecessoresCompativeis,
  otimizarTrabalhosIterativo,
  otimizarTrabalhosRecursivo,
  ordenarTrabalhos,
  reconstruirTrabalhosEscolhidos,
} from "../js/optimizer.mjs";

const trabalhos = [
  { id: 1, nome: "Design", inicio: 1, fim: 3, pagamento: 50 },
  { id: 2, nome: "Reunião", inicio: 2, fim: 5, pagamento: 20 },
  { id: 3, nome: "Desenvolvimento", inicio: 3, fim: 6, pagamento: 100 },
  { id: 4, nome: "Entrega", inicio: 6, fim: 7, pagamento: 70 },
];

test("ordena trabalhos pelo término e encontra predecessores", () => {
  const ordenados = ordenarTrabalhos([...trabalhos].reverse());

  assert.deepEqual(
    ordenados.map((trabalho) => trabalho.id),
    [1, 2, 3, 4],
  );
  assert.deepEqual(buscarPredecessoresCompativeis(ordenados), [-1, -1, 0, 2]);
});

test("as versões iterativa e recursiva calculam o mesmo pagamento", () => {
  const iterativo = otimizarTrabalhosIterativo(trabalhos);
  const recursivo = otimizarTrabalhosRecursivo(trabalhos);

  assert.equal(iterativo.pagamentoMaximo, 220);
  assert.equal(recursivo.pagamentoMaximo, iterativo.pagamentoMaximo);
  assert.deepEqual(recursivo.valoresOtimos, iterativo.valoresOtimos);
});

test("reconstrói os trabalhos escolhidos em ordem de execução", () => {
  const resultado = otimizarTrabalhosIterativo(trabalhos);
  const escolhidos = reconstruirTrabalhosEscolhidos(resultado);

  assert.deepEqual(
    escolhidos.map((trabalho) => trabalho.id),
    [1, 3, 4],
  );
  assert.equal(
    escolhidos.reduce((total, trabalho) => total + trabalho.pagamento, 0),
    resultado.pagamentoMaximo,
  );
});

test("trata lista vazia e rejeita intervalos inválidos", () => {
  assert.equal(otimizarTrabalhosIterativo([]).pagamentoMaximo, 0);
  assert.equal(otimizarTrabalhosRecursivo([]).pagamentoMaximo, 0);
  assert.deepEqual(
    reconstruirTrabalhosEscolhidos(otimizarTrabalhosIterativo([])),
    [],
  );
  assert.throws(
    () => ordenarTrabalhos([{ inicio: 8, fim: 8, pagamento: 100 }]),
    TypeError,
  );
  assert.throws(
    () => buscarPredecessoresCompativeis([trabalhos[2], trabalhos[0]]),
    TypeError,
  );
});
