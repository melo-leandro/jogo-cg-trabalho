# T3 | Relatório de lacunas

Data: 06/12/2026 | Pasta: `T3/` | Branch de integração: `T3`

**Critério de sucesso:** o que foi pedido (inimigos, gameplay, sons e o que for possível de "outros") funciona de ponta a ponta no código. Este relatório separa o que foi feito, o que foi validado e o que ficou de fora.

## 1. Resumo

| Escopo | Estado |
|---|---|
| Inimigos que viram e atiram, projéteis lentos e emissivos | Implementado |
| Barra de HP, dano de 10% e 1% com escudo, telas de morte e vitória com reinício | Implementado |
| Modo invencível na tecla G, voltando ao estado anterior | Implementado |
| Escudo no botão direito com animação besta/escudo | Implementado |
| Sons de player, inimigos e sistema, música com tecla Q | Implementado (sons sintetizados por script) |
| Loading screen com progresso real e botão START | Implementado |
| Preparo para GitHub Pages | Preparado, **não publicado** |
| Texturas, normal mapping, skybox animado, água, fogo e tochas, caminho externo, árvores e plano base | **Não feito** (fora do escopo pedido) |

## 2. Validação realizada e limites

| Verificação | Resultado |
|---|---|
| Sintaxe de todos os módulos alterados (`node --check`) | OK |
| Imports relativos e caminhos `./assets/...` existem (conferência de maiúsculas e minúsculas) | OK |
| Teste headless de `playerHealth.js` (10%, 1%, imunidade de 0,3 s, tecla G, morte) | OK |
| Teste headless de `enemyAI.js` (giro antes de atirar, raio de tiro, parede bloqueando, player morto) | OK |
| **Jogo aberto em navegador** | **Não executado.** O navegador embutido não abre servidores locais. Nada foi visto na tela: aparência dos projéteis, posição do escudo, HUD e sons precisam de um teste seu |

Recomendação imediata: rodar `python3 -m http.server` em `T3/`, abrir `game.html` e percorrer a lista da seção 5.

## 3. Lacunas por prioridade

### Alta

| # | Lacuna | Impacto | Ação |
|---|---|---|---|
| 1 | Nenhum teste visual ou de jogo foi feito | Pode haver erro de execução que a checagem estática não pega | Rodar e abrir o console do navegador |
| 2 | Texturas e bump/normal mapping do castelo, portas, construções, pedestais e portal ausentes | 13 pontos do enunciado (item principal de avaliação) | Implementar. Sugestão: UVs em espaço de mundo e materiais compartilhados |
| 3 | Skybox animada (dia e noite), água e fogo das tochas ausentes | 8 pontos | Implementar com shaders do repositório (`Water.js`, `fire.js`) |
| 4 | Caminho externo, 2 tipos de árvores e plano base ausentes | 3 pontos | Implementar |
| 5 | Besta sem textura (herdada do T2) | Parte dos 2 pontos de "Armas" | Aplicar textura de madeira na coronha |
| 6 | Página não foi publicada no GitHub Pages | 2 pontos e entrega | Fazer push e ativar Pages, depois enviar o link separado do zip |

### Média

| # | Lacuna | Detalhe |
|---|---|---|
| 7 | Reinício recarrega a página | Volta à loading screen e exige novo clique em START. Um reinício sem recarga exige resetar chaves, pedestais, portal, inimigos e portas |
| 8 | Orientação dos modelos dos inimigos não validada | O giro assume que a "frente" do GLB é +Z (`frontOffset: 0` em `enemyConfig.js`). Se o morcego ou o slime olhar de lado, ajustar `frontOffset` |
| 9 | Valores de jogo são palpites | Raios, velocidades e recargas estão em `enemyConfig.js`. Ajustar jogando |
| 10 | Projéteis da besta dos inimigos testam o piso inteiro (`boltColliders`) a cada quadro | Até 8 raios por quadro contra malhas pesadas. Se houver queda de FPS, usar só paredes próximas |
| 11 | Som "portal fechar" | O enunciado não diz quando. Foi atrelado à entrada no portal. Confirmar com o professor |
| 12 | Inimigos só existem à noite (herdado do T2, tecla H) | De dia o jogo não tem ameaça. Confirmar se é aceitável |
| 13 | Sem dano por contato com o inimigo | Mantido só o empurrão do T2. O enunciado não pede |
| 14 | Mostrar os projéteis ao professor antes da entrega | O enunciado recomenda |

### Baixa

| # | Lacuna | Detalhe |
|---|---|---|
| 15 | Sons sintéticos | Gerados por `tools/generate_sounds.py`. Qualidade de "bip e síntese". Podem ser trocados por arquivos próprios mantendo os nomes |
| 16 | Sem panorâmica estéreo nos sons | O volume cai pela distância, mas não há esquerda e direita |
| 17 | Barra de progresso conta apenas o que passa pelo `LoadingManager` | Modelos (`bat.glb`, `slime.glb`), textura do escudo e 15 sons. O castelo é gerado por código e não entra na barra |
| 18 | Quatro luzes pontuais permanentes para os projéteis do morcego | Intensidade 0 quando inativas. Cada luz fixa custa no shader |
| 19 | Enunciado: um integrante lidera cada parte | Dividir na apresentação (texturas, shaders, assets e gameplay) |
| 20 | Fim de linha dos arquivos do T2 | Ao trocar de branch, o git deste ambiente regravou arquivos do T2 com LF. O conteúdo é o mesmo e o git no Windows não mostra diferença |

## 4. Mapa dos pontos do enunciado

| Item | Pontos | Situação |
|---|---|---|
| Texturas (castelo, portas, armas, pedestais e portal) | 13 | Só o escudo tem textura (madeira) |
| Shaders (skybox, água, fogo) | 8 | Não feito |
| Novos assets: escudo | 3 | Feito |
| Novos assets: caminho, plano, árvores | 3 | Não feito |
| Inimigos atiram | 4 | Feito |
| HP e fim de jogo | 1 | Feito |
| Modo invencível | 1 | Feito |
| Sons | 3 | Feito |
| GitHub Page | 2 | Preparado, falta publicar |
| Loading screen | 2 | Feito |

Pontos cobertos em código: 3 + 4 + 1 + 1 + 3 + 2 = **14 de 40**, mais 2 do GitHub Pages quando publicado.

## 5. Lista de teste manual

1. Abrir `game.html`: a barra sobe com o nome do arquivo em carga, o botão vira START.
2. Clicar em START: a música toca. Tecla Q alterna.
3. Tecla H para a noite. Aproximar de um inimigo: ele para, gira e atira. Longe ou atrás de parede, não atira.
4. Levar um tiro: barra cai 10% e a tela pisca em vermelho.
5. Segurar o botão direito: o escudo sobe e a besta desce. Levar um tiro: barra cai 1% e a tela pisca em azul. Soltar: a besta volta.
6. Tecla G: levar tiros sem perder vida e desligar: barra volta ao valor anterior.
7. Chegar a 0%: tela de morte, botão Reiniciar e tecla R funcionam.
8. Pegar chave, colocar no pedestal, abrir portal, entrar: sons e tela de vitória com Reiniciar.
9. Conferir no console do navegador se há erros 404 ou de módulo.

## 6. Git

Autor e committer de todos os commits: Yan Dias. Sem trailers de coautoria. A `main` não foi alterada e nada foi enviado ao GitHub.

| Branch | Commit principal |
|---|---|
| `feature/t3-scaffold` | `chore(t3): copia a base do T2 para a pasta T3` |
| `feature/t3-loading-screen` | `feat(ui): adiciona loading screen com progresso real e botao START` |
| `feature/t3-audio` | `feat(audio): adiciona sons de player, inimigos e sistema com musica na tecla Q` |
| `feature/t3-player-health` | `feat(player): adiciona barra de HP, dano, modo invencivel (G) e tela de morte` |
| `feature/t3-enemy-shooting` | `feat(enemies): inimigos viram para o player e atiram projeteis emissivos` |
| `feature/t3-shield` | `feat(shield): adiciona escudo no botao direito com animacao de troca` |
| `feature/t3-github-pages` | `chore(deploy): prepara a pasta T3 para o GitHub Pages` |
| `feature/t3-docs` | `docs(t3): adiciona relatorio de lacunas e explicacao linha a linha` |

Todas integradas na branch `T3` com merge sem fast-forward.
