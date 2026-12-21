# Especial de Gatal no Foundry (Arco 1, aventura extra)

Guia da macro `a1-especial-de-gatal.js` (Foundry v14, sistema Tormenta20 do Vizael 1.6.x). Igual às outras: macro do tipo **Script**, colar, rodar uma vez como Mestre. Tudo vai para pastas **FdT · Arco 1 · Especial de Gatal**. Rodar de novo pergunta antes e recria só o que tem a marca `a1gatal`.

## O que é criado

| Tipo | Conteúdo |
|---|---|
| Atores | Garbin (a Fada Madrinha disfarçada, com 0 PV), a ficha do perigo complexo A Oficina de Gatal, os seis amigos (Halinn, Yrma, Berent, Larsen, Enoa, Nan; o deus de cada um só aparece na biografia do Mestre) e um Gnoll do compêndio para a contingência |
| Itens | Os presentes dos amigos: Flauta Animalizante, Balança Moral, Alev (5 usos), Criadora de Meios (alabarda com 3 rerrolagens), Copo de Ar (5 usos), Truque na Mágica |
| Tabelas | Matérias-primas para Presentes (os 100 objetos, 1d100), Contratempos da Oficina (1d6) e Garbin Agora Parece... |
| Diário | Guia do Mestre, poema de abertura (handout), Garbin e a Oficina, A Lista de Garbin (handout sem os deuses), Fabricação, Perigo Complexo · A Oficina de Gatal, Então É Gatal (quem é quem), Os Presentes, Contingência e Epílogo, O Que Sobrou na Oficina (handout com os 100 objetos) |
| Macros | Oficina de Gatal, Garbin Muda de Novo, Perseguição aos Gnolls, Usar Presente de Gatal, Montar cenas dos mapas |
| Cenas | Macro **Gatal · Montar cenas dos mapas**: a Oficina de Garbin (mapa do Cauê, 11 × 16 quadrados de 1,5 m), com paredes, porta lateral e porta dos fundos, a frente aberta para o pátio como no mapa, velas e notas do Mestre (imagem em `assets/arco1/especial-de-gatal/mapas`). Confira as paredes no editor antes da sessão. |

## Na mesa

- **Oficina de Gatal:** o primeiro token selecionado faz o teste; os outros selecionados ajudam.
  - **Fabricar:** escolha o amigo, digite os números dos objetos ("3, 17, 45") e a perícia. A macro confere o mínimo de 3 objetos e se algum já foi usado ou estragou.
  - CD 25 +2 por objeto além do terceiro. Tempo de 1h +1h por objeto extra. Horas extras de ajuda viram testes de ajuda a mais (CD 10, +1 e +1 a cada 10 acima), inclusive do próprio artesão.
  - Falhas: a primeira não estraga nada, a segunda estraga um objeto aleatório, falhar por 5 ou mais estraga todos.
  - Conta as horas de cada um e recusa quem não tem mais tempo até a meia-noite. Avisa quando dá meia-noite.
  - **Entregar:** soma +5 por objeto extra e as caixas (combina, espírito gatalino, embrulho). Se fabricação + entrega chegar a 80, o presente do amigo vai direto para a ficha de quem entregou. O deus é revelado só para o Mestre, por sussurro.
  - Também sorteia 3 objetos de inspiração, lista o que sobrou, mostra o relógio e zera a noite.
- **Ficha do perigo:** ator do tipo Perigo complexo do sistema (`hazard`), já no formato do **T20 Hayd GMTools**: ações como `Nome (Perícia CD 20)` e o estado do Monitor de perigos pronto em `flags.t20-hayd-gmtools.perigo` (5 rodadas, meta de 6 sucessos, Fabricar, Ajudar e as 7 ações de apoio, e o lembrete do contratempo no início da rodada). Com o GMTools ativo (configuração "Perigos complexos: importador e monitor"), é só abrir o Monitor na ficha. O Monitor é o único condutor do perigo (escolha do Cauê, 21/12): a macro própria do perigo saiu na v0.41.0, e desde a v0.41.1 Fabricar e Ajudar estão de volta no Monitor, com o perigo inteiro lá. A Oficina de Gatal virou opcional (lista de objetos e entrega); se ela for usada para fabricar, também marca o contador do Monitor.
- **Ícone da Oficina** (`assets/arco1/especial-de-gatal/oficina-contratempos.webp`, dado com floco de neve): ficha e token do perigo, tabela Contratempos da Oficina.
- **Os seis amigos** (Nan, Enoa, Larsen, Berent, Yrma, Halinn): retrato em `retratos/<id>.webp` (1024 px, a arte inteira) e token com o frame de T20 em `tokens/<id>.webp` (300 px), na pasta `assets/arco1/especial-de-gatal/`. Os tokens saem do gerador de tokens da campanha (ids `gatal-<id>`).
- **A Oficina (perigo complexo, ND 3):** a fabricação como perigo complexo (adaptação nossa; o livro não traz um), conduzida pelo **Monitor de perigos** do T20 Hayd GMTools.
  - Objetivo: seis presentes prontos até a meia-noite. São 5 rodadas de uma hora; cada personagem faz uma ação por hora.
  - No início de cada rodada, role 1d6 em Contratempos da Oficina: nevasca pela janela (Fortitude CD 15 ou –2 na hora), ferramenta quebrada (–5 para fabricar de um personagem), objeto sumido nos escombros, Garbin muda de novo (e dá conselho), calmaria, espírito gatalino (+2 na hora).
  - Ações de apoio no Monitor: Vasculhar os escombros (Percepção/Investigação CD 15: 3 objetos soterrados, +1 a cada 5 acima), Salvar um objeto estragado (Ofício CD 20), Estudar a lista de Garbin (Intuição/Conhecimento CD 20), Embrulhar (Ofício/Atuação CD 15: +5 na entrega), Tapar a janela (CD 15), Consertar a ferramenta (Ofício CD 15), Ouvir Garbin (Diplomacia CD 15: +2 no próximo fabricar).
  - Na **Oficina de Gatal**: *Começar a noite* deixa à vista só uma parte dos objetos (padrão: 1 do gabarito de cada amigo + 6 sorteados); o resto fica soterrado e a macro recusa objeto soterrado. Depois de um sucesso no Monitor, a ação de mesmo nome aplica o resultado (Vasculhar, Salvar, Estudar, Embrulhar); *Sumiu no meio da bagunça* sorteia o objeto do contratempo 3. Ao fabricar, caixas para frio (–2), ferramenta (–5), espírito (+2) e conselho (+2). A entrega soma sozinha o +5 do Embrulhar e o de "combina" quando o presente usa 2 ou mais objetos do gabarito (página Gabarito dos Amigos no diário; sugestão nossa).
- **Garbin Muda de Novo:** a cada uso, Garbin é de outra raça (humano idoso, hynne, anão, elfo baixinho e depois cada vez mais forçado). A imagem do ator e dos tokens muda junto. A versão humana usa a arte própria do Garbin (arte enviada pelo Cauê em 21/12: `retratos/garbin.webp` e token com frame em `tokens/garbin.webp`, id `gatal-garbin` no gerador de tokens); as outras raças usam os ícones do sistema.
- **Perseguição aos Gnolls:** a contingência Sem Espírito Gatalino. Cada uso encontra o próximo amigo e uma parte dos objetos espalhados na neve.
- **Usar Presente de Gatal:** com o token do portador selecionado, gasta um uso. A Criadora de Meios perde o martelo, a ponta de lança e o machado, e some no terceiro uso.

## O que foi inferido (não está no livro)

- **Garbin:** PV máximos 20, só para a barra do token. Ele começa com 0.
- **Horas dos ajudantes:** quem ajuda gasta o tempo do presente mais as horas extras. O "relógio" é o de quem mais trabalhou.
- **Perseguição:** o livro diz que perto de cada amigo há "uma parte" da lista. A macro divide os 100 objetos em seis partes, na ordem.
- **Garbin a partir da sílfide:** o livro só dá as quatro primeiras raças e manda "forçar a barra". As outras são sugestões.
- **Fichas dos amigos:** ND 20 e valores altos só para terem token. Eles não lutam.

- **Perigo complexo A Oficina de Gatal:** tudo inferido (formato do Livro Básico, CDs no padrão dos perigos de ND baixo). As regras de fabricação e entrega continuam as do livro.

## Limitações

- **Não foi testado num Foundry rodando.** Foi conferido contra o código do sistema e rodou numa simulação com todas as opções das 4 macros.
- Os poemas citam o grupo original (Ignis, Arius, Ayla, Rexthor, Kiki). O diário sugere trocar pelos nomes do grupo de vocês.
- O Gnoll vem do compêndio `tormenta20.ameacas`; sem o compêndio, ele não é criado.
