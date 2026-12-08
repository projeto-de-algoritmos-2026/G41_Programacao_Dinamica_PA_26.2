# G41_Programacao_Dinamica_PA_26.2

## Integrantes
- Breno Alexandre
- Giovana Ferreira Santos

## Sobre

Aplicação web para cadastrar, listar, editar e excluir propostas de trabalho, encontrar a combinação de trabalhos compatíveis que maximize o pagamento e salvar os dados no LocalStorage do navegador. A integração do algoritmo de otimização será desenvolvida em uma próxima etapa.

## Armazenamento

Os trabalhos são salvos no armazenamento local do navegador utilizado. Limpar os dados do site também remove os registros.

## Screenshot

<img width="1180" height="947" alt="image" src="https://github.com/user-attachments/assets/1200fafa-533e-4775-b3d4-906fa552fd9d" />


## Site

Acesse [aqui](https://projeto-de-algoritmos-2026.github.io/G41_Programacao_Dinamica_PA_26.2/).

## Vídeo

Assita o vídeo [aqui](https://youtube.com).

## O algoritmo

O módulo `js/optimizer.mjs` contém a base do algoritmo Interval Scheduling com
Peso. Ele ordena os trabalhos pelo horário de término, localiza por busca
binária o último trabalho compatível e calcula o pagamento máximo com
programação dinâmica iterativa ou recursiva com memoização. A solução ótima é
reconstruída para identificar os trabalhos escolhidos; o painel exibe essa
combinação e o pagamento máximo, atualizados quando os trabalhos são alterados.

## Estrutura do projeto

```text
.
├── assets/       # Imagens e outros recursos estáticos
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   └── optimizer.mjs  # Ordenação, compatibilidade e programação dinâmica
├── tests/        # Testes do projeto
└── index.html
```

## Como executar

Com o Python instalado, execute na pasta do projeto:

```bash
python3 -m http.server 8000
```

Depois, abra [http://localhost:8000](http://localhost:8000) no navegador. No Windows, se `python3` não estiver disponível, use `python -m http.server 8000`.

## Testes

Execute os testes automatizados com:

```bash
node --test
```

Eles comparam as versões iterativa e recursiva, validam a reconstrução da
solução ótima e cobrem listas vazias e entradas inválidas.
