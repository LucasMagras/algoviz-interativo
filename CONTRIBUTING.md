# Como contribuir

Contribuições ajudam a tornar o AlgoViz mais claro, acessível e útil para aprender.

## Fluxo de trabalho

1. Abra uma Issue descrevendo o comportamento ou melhoria.
2. Crie uma branch pequena a partir de `main`, por exemplo `feat/nova-visualizacao` ou `fix/foco-teclado`.
3. Faça commits com o padrão Conventional Commits.
4. Abra um Pull Request e relacione a Issue com `Closes #N`.
5. Explique o que mudou e como a pessoa pode conferir a mudança.

## Formato de commit

```text
tipo(escopo opcional): descrição curta no imperativo
```

Tipos usados neste projeto:

- `feat`: funcionalidade nova.
- `fix`: correção de comportamento.
- `docs`: documentação.
- `style`: ajustes visuais sem alterar a lógica.
- `refactor`: reorganização sem mudança de comportamento.
- `chore`: manutenção e configuração.

## Princípios

- Mantenha o site estático e sem dependências de build.
- Use HTML semântico e controles acessíveis por teclado.
- Prefira descrições simples e exemplos verificáveis.
- Teste a interface em telas estreitas e largas antes de abrir o PR.
