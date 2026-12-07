# AlgoViz — Laboratório Interativo de Algoritmos

Um laboratório visual e interativo para explorar algoritmos de busca e ordenação. O AlgoViz transforma cada comparação, visita e troca em uma animação que pode ser acompanhada no próprio navegador.

**Projeto acadêmico individual** · HTML · CSS · JavaScript · GitHub Pages

## Por que o AlgoViz?

Algoritmos ficam mais fáceis de comparar quando seus passos são visíveis. Neste projeto, a pessoa escolhe uma estratégia, monta um cenário e acompanha como a solução evolui.

## Laboratórios

- **Busca em grade:** construa paredes e compare busca em largura (BFS) com busca em profundidade (DFS).
- **Ordenação:** observe bubble sort e insertion sort organizarem os mesmos valores.
- **Controles:** gere cenários, reinicie a visualização e ajuste a velocidade das animações.
- **Acessibilidade:** interface em português, navegação por teclado, foco visível e suporte a movimento reduzido.
- **Sem instalação:** site estático, sem dependências externas nem backend.

## Abrir o site

O projeto publicado está em [lucasmagras.github.io/algoviz-interativo](https://lucasmagras.github.io/algoviz-interativo/).

## Executar localmente

Clone o repositório e abra `index.html` em um navegador. Para servir os arquivos localmente, também é possível executar:

```bash
python -m http.server 8000
```

Depois, acesse `http://localhost:8000`.

## Algoritmos e complexidade

| Algoritmo | Estratégia | Complexidade de tempo |
| --- | --- | --- |
| BFS | Explora primeiro as células mais próximas do início | `O(V + E)` |
| DFS | Explora um caminho até o fim antes de voltar | `O(V + E)` |
| Bubble sort | Compara e troca pares adjacentes | `O(n²)` |
| Insertion sort | Insere cada valor na posição correta da parte ordenada | `O(n²)` no pior caso |

Na busca, `V` representa células livres e `E` as conexões entre células vizinhas. A implementação trabalha numa grade ortogonal.

## Estrutura do projeto

```text
algoviz-interativo/
├── index.html       # estrutura e conteúdo da página
├── css/style.css    # tema, layout e responsividade
├── src/app.js       # controles e algoritmos
├── README.md        # visão geral e documentação
├── CONTRIBUTING.md  # fluxo de contribuição
└── reflexao.md      # reflexão sobre o curso e o projeto
```

## Fluxo Git usado no projeto

O trabalho foi dividido em branches de funcionalidade, integradas à `main` por Pull Requests. Cada PR referencia a Issue correspondente com `Closes #N`, para encerrar o item automaticamente quando o PR é integrado. Os commits usam o padrão [Conventional Commits](https://www.conventionalcommits.org/).

Consulte [CONTRIBUTING.md](CONTRIBUTING.md) para ver os comandos e os tipos de commit adotados.

## Reflexão

Leia [reflexao.md](reflexao.md) para a reflexão sobre os conceitos de Git e GitHub aplicados neste projeto.

## Publicação

O GitHub Pages publica a pasta raiz da branch `main`. Para habilitar em outro fork: abra **Settings → Pages**, escolha **Deploy from a branch**, selecione `main` e `/(root)`, e salve.

## Licença

Este projeto é distribuído sob a licença MIT. Consulte [LICENSE](LICENSE).
