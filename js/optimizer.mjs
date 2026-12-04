function validarTrabalhos(trabalhos) {
  if (!Array.isArray(trabalhos)) {
    throw new TypeError("Os trabalhos devem ser informados em uma lista.");
  }

  for (const trabalho of trabalhos) {
    if (
      typeof trabalho !== "object" ||
      trabalho === null ||
      !Number.isFinite(trabalho.inicio) ||
      !Number.isFinite(trabalho.fim) ||
      trabalho.fim <= trabalho.inicio ||
      !Number.isFinite(trabalho.pagamento) ||
      trabalho.pagamento <= 0
    ) {
      throw new TypeError(
        "Cada trabalho deve ter início, término e pagamento válidos.",
      );
    }
  }
}

export function ordenarTrabalhos(trabalhos) {
  validarTrabalhos(trabalhos);

  return [...trabalhos].sort(
    (primeiro, segundo) =>
      primeiro.fim - segundo.fim ||
      primeiro.inicio - segundo.inicio ||
      (primeiro.id ?? 0) - (segundo.id ?? 0),
  );
}

export function buscarPredecessoresCompativeis(trabalhosOrdenados) {
  validarTrabalhos(trabalhosOrdenados);

  for (let indice = 1; indice < trabalhosOrdenados.length; indice += 1) {
    if (trabalhosOrdenados[indice - 1].fim > trabalhosOrdenados[indice].fim) {
      throw new TypeError("Os trabalhos precisam estar ordenados por término.");
    }
  }

  return trabalhosOrdenados.map((trabalho, indice) => {
    let inicio = 0;
    let fim = indice - 1;
    let predecessor = -1;

    while (inicio <= fim) {
      const meio = Math.floor((inicio + fim) / 2);

      if (trabalhosOrdenados[meio].fim <= trabalho.inicio) {
        predecessor = meio;
        inicio = meio + 1;
      } else {
        fim = meio - 1;
      }
    }

    return predecessor;
  });
}

export function otimizarTrabalhosIterativo(trabalhos) {
  const trabalhosOrdenados = ordenarTrabalhos(trabalhos);
  const predecessores = buscarPredecessoresCompativeis(trabalhosOrdenados);
  const valoresOtimos = Array(trabalhosOrdenados.length + 1).fill(0);

  for (let indice = 1; indice <= trabalhosOrdenados.length; indice += 1) {
    const trabalho = trabalhosOrdenados[indice - 1];
    const pagamentoComTrabalho =
      trabalho.pagamento + valoresOtimos[predecessores[indice - 1] + 1];
    const pagamentoSemTrabalho = valoresOtimos[indice - 1];

    valoresOtimos[indice] = Math.max(
      pagamentoComTrabalho,
      pagamentoSemTrabalho,
    );
  }

  return {
    pagamentoMaximo: valoresOtimos[trabalhosOrdenados.length],
    trabalhosOrdenados,
    predecessores,
    valoresOtimos,
  };
}

export function otimizarTrabalhosRecursivo(trabalhos) {
  const trabalhosOrdenados = ordenarTrabalhos(trabalhos);
  const predecessores = buscarPredecessoresCompativeis(trabalhosOrdenados);
  const valoresOtimos = Array(trabalhosOrdenados.length + 1);
  valoresOtimos[0] = 0;

  function calcularMelhorPagamento(quantidade) {
    if (quantidade === 0) {
      return 0;
    }

    if (valoresOtimos[quantidade] !== undefined) {
      return valoresOtimos[quantidade];
    }

    const indiceTrabalho = quantidade - 1;
    const trabalho = trabalhosOrdenados[indiceTrabalho];
    const quantidadeCompativel = predecessores[indiceTrabalho] + 1;
    const pagamentoComTrabalho =
      trabalho.pagamento + calcularMelhorPagamento(quantidadeCompativel);
    const pagamentoSemTrabalho = calcularMelhorPagamento(quantidade - 1);

    valoresOtimos[quantidade] = Math.max(
      pagamentoComTrabalho,
      pagamentoSemTrabalho,
    );
    return valoresOtimos[quantidade];
  }

  for (
    let quantidade = 0;
    quantidade <= trabalhosOrdenados.length;
    quantidade += 1
  ) {
    calcularMelhorPagamento(quantidade);
  }

  return {
    pagamentoMaximo: valoresOtimos[trabalhosOrdenados.length],
    trabalhosOrdenados,
    predecessores,
    valoresOtimos,
  };
}

export function reconstruirTrabalhosEscolhidos(resultado) {
  if (
    typeof resultado !== "object" ||
    resultado === null ||
    !Array.isArray(resultado.trabalhosOrdenados) ||
    !Array.isArray(resultado.predecessores) ||
    !Array.isArray(resultado.valoresOtimos) ||
    resultado.predecessores.length !== resultado.trabalhosOrdenados.length ||
    resultado.valoresOtimos.length !== resultado.trabalhosOrdenados.length + 1
  ) {
    throw new TypeError("O resultado do algoritmo não pode ser reconstruído.");
  }

  const { trabalhosOrdenados, predecessores, valoresOtimos } = resultado;
  const trabalhosEscolhidos = [];
  let quantidade = trabalhosOrdenados.length;

  while (quantidade > 0) {
    const indiceTrabalho = quantidade - 1;
    const predecessor = predecessores[indiceTrabalho];

    if (
      !Number.isInteger(predecessor) ||
      predecessor < -1 ||
      predecessor >= indiceTrabalho
    ) {
      throw new TypeError("O resultado contém predecessores inválidos.");
    }

    const trabalho = trabalhosOrdenados[indiceTrabalho];
    const quantidadeCompativel = predecessor + 1;
    const pagamentoComTrabalho =
      trabalho.pagamento + valoresOtimos[quantidadeCompativel];
    const pagamentoSemTrabalho = valoresOtimos[quantidade - 1];

    if (pagamentoComTrabalho > pagamentoSemTrabalho) {
      trabalhosEscolhidos.push(trabalho);
      quantidade = quantidadeCompativel;
    } else {
      quantidade -= 1;
    }
  }

  return trabalhosEscolhidos.reverse();
}
