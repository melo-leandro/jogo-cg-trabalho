# T3 | Explicação do desenvolvimento, linha por linha

**Critério de sucesso:** você consegue explicar, na apresentação, o que cada trecho faz e por que existe.

Convenção: os módulos centrais (vida, IA, escudo, projéteis) estão explicados linha a linha, com números de linha dos arquivos. Os demais (áudio, loading, HUD, modelos, integração no `game.js`) estão explicados por trechos curtos. Números de linha de `game.js` e `enemies.js` mudam com edições futuras, por isso são citados pelo trecho de código.

---

## 1. `mechanics/playerHealth.js` (vida do jogador)

Módulo sem Three.js: só regras, por isso foi testado em Node.

| Linhas | Explicação |
|---|---|
| 1 | Comentário de propósito: regras de HP, sem gráficos |
| 3 | `MAX_HP`: vida total (100, então 1 ponto = 1%) |
| 4 | `HIT_DAMAGE`: 10 pontos por golpe, ou seja 10% |
| 5 | `SHIELD_DAMAGE`: 1 ponto com escudo, ou seja 1% |
| 6 a 8 | Imunidade curta de 0,3 s após um golpe, para dois projéteis quase simultâneos não somarem como golpe duplo |
| 10 | Fábrica: recebe callbacks `onChange` (atualiza a barra) e `onDeath` (acionado ao zerar) |
| 11 a 15 | Estado interno: vida atual, se morreu, modo G, vida guardada ao ligar o G e tempo de imunidade restante |
| 17 a 19 | `notify`: avisa a interface com a razão `hp/MAX_HP` (0 a 1) e se está invencível. O `?.` evita erro se o callback não existir |
| 21 a 22 | Contrato do retorno: `hit` (o golpe contou, para som e flash) e `damage` (quanto realmente caiu) |
| 23 | `damage(shielded)`: `shielded` diz se o escudo estava ativo |
| 24 | Se já morreu ou está imune, o golpe é ignorado e não conta |
| 25 | Inicia a janela de imunidade |
| 26 | No modo G o golpe conta (som toca) mas não tira vida |
| 28 | Escolhe 1 ou 10 conforme o escudo |
| 29 | Subtrai sem passar de 0 (`Math.max`) |
| 30 | Atualiza a barra |
| 31 a 34 | Vida zerada: marca morto e dispara `onDeath` uma única vez |
| 35 | Retorna golpe válido e o dano aplicado |
| 38 a 46 | `toggleInvincible`: se morto não muda nada. Ao ligar, guarda a vida atual. Ao desligar, restaura a guardada (requisito: "a barra volta ao estado anterior") |
| 48 a 50 | `update`: reduz a imunidade a cada quadro. Chamado no laço de render |
| 52 a 59 | API pública: dano, G, update e consultas |

---

## 2. `mechanics/enemyAI.js` (giro e tiro dos inimigos)

| Linhas | Explicação |
|---|---|
| 1 a 8 | Imports: Three.js, constantes de `enemyConfig.js` e `firstColliderHit` (raio contra paredes, já existente) |
| 10 a 12 | Vetores reutilizados a cada chamada para não alocar objetos novos 60 vezes por segundo por inimigo |
| 14 a 19 | `wrapAngle`: normaliza para [-π, π]. O duplo `%` trata números negativos |
| 21 a 26 | `approachAngle`: gira de `current` até `goal` pelo caminho mais curto, no máximo `maxStep` por quadro. Se a diferença cabe no passo, chega exatamente, senão avança só o passo. Isso cria a animação de giro |
| 28 a 32 | Comentário dos estados: patrulha (`engaged=false`) e alerta (`engaged=true`) |
| 33 | Função principal. Recebe o inimigo, delta de tempo, câmera (o player), paredes, função de disparo e se o player vive. Devolve `true` se está em alerta |
| 34 | Busca os parâmetros do tipo ("bat" ou "slime") |
| 35 | Atalho para a posição do inimigo |
| 36 | Desconta o tempo de recarga, sem ficar negativo |
| 38 a 41 | Vetor até o peito do player (câmera menos 1,5 em Y) e a distância 3D |
| 43 | Raio de alerta, ampliado em 30% se já estava em alerta (histerese: evita oscilar na borda) |
| 44 | Em alerta apenas se o player vive e está dentro do raio |
| 46 a 47 | Modelo 3D e o quanto ele pode girar neste quadro (velocidade angular x delta) |
| 49 a 56 | Sem alerta: o modelo volta, girando, à orientação de patrulha (`modelRotationY + turnRotation`, as mesmas variáveis que o T2 usa ao inverter o sentido). Devolve `false`, e a patrulha segue |
| 58 a 64 | Em alerta: ângulo desejado pelo `atan2(dx, dz)` (o modelo olha para +Z com rotação 0). Gira com `approachAngle`. `aligned` fica verdadeiro quando o erro angular é menor que 12° |
| 66 a 67 | Condições para atirar: alinhado, dentro do raio de tiro e recarregado |
| 68 | Origem do tiro: centro do inimigo, 0,5 acima |
| 69 | Alvo: peito do player |
| 70 a 72 | Direção normalizada e distância total |
| 73 | Linha de visada: se o raio não toca parede até o player, pode atirar |
| 74 | Chama o callback de disparo (cria o projétil e toca o som) |
| 75 | Reinicia a recarga do tipo (2,2 s morcego, 3 s slime) |
| 78 | Em alerta: o chamador pula a patrulha neste quadro |

---

## 3. `mechanics/enemyProjectiles.js` (projéteis dos inimigos)

| Linhas | Explicação |
|---|---|
| 1 a 19 (cabeçalho) | Imports e constantes: pool de 4 por tipo, intensidade da luz do morcego, folgas do corpo do player (0,7 de raio, 3,6 abaixo e 0,2 acima da câmera) |
| 20 a 21 | Vetores auxiliares reutilizados |
| 25 | Fábrica: recebe a cena, os colisores (paredes e pisos) e o callback `onPlayerHit` |
| 26 a 43 | Pool: cria de antemão 8 projéteis (4 por tipo), invisíveis, já na cena. Reaproveitar evita criar e destruir malhas e luzes durante o jogo, o que causaria travadas e recompilar shaders |
| 45 a 49 | `deactivate`: marca inativo, esconde as malhas e apaga a luz. A luz permanece na cena com intensidade 0 |
| 52 | `fire`: procura um projétil livre do tipo do inimigo |
| 53 a 54 | Sem livre, retorna `false` (o inimigo só espera) |
| 57 | Direção do projétil: alvo menos origem, normalizada |
| 59 | Nasce 1,4 à frente do inimigo para não colidir com o próprio corpo |
| 60 | `lookAt` alinha o eixo +Z do projétil ao deslocamento (o rastro da gosma fica atrás) |
| 61 a 62 | Velocidade (20 ou 16) e raio de colisão do tipo |
| 63 a 66 | Zera contadores e ativa |
| 67 | Acende a luz roxa só no morcego |
| 71 a 72 | `update`: se o jogo está pausado, não move nada |
| 76 a 77 | Soma o tempo de vida e calcula o passo deste quadro (`velocidade x delta`) |
| 79 a 81 | Animação: orbe do morcego gira, gosma pulsa pela função seno |
| 83 a 90 | Teste de parede: raio na direção do voo, alcance `passo + raio`. Se bateu, desfaz o projétil |
| 92 a 93 | Avança e soma a distância percorrida |
| 95 a 101 | Corpo do player visto como segmento vertical: pega o ponto desse segmento mais próximo do projétil (Y limitado entre pés e cabeça) |
| 102 a 106 | Se a distância ao segmento é menor que `raio do projétil + 0,7`, houve acerto: desfaz e chama `onPlayerHit` |
| 108 a 110 | Fim de vida: passou de 70 unidades ou 4 s |
| 114 a 116 | `clear`: apaga todos (usado na morte e na vitória) |
| 118 | API: `fire`, `update`, `clear` |

---

## 4. `mechanics/shield.js` (animação do escudo)

| Linhas | Explicação |
|---|---|
| 1 a 2 | Imports: Three.js e o modelo do escudo |
| 4 | Troca besta e escudo dura 0,25 s |
| 5 | O escudo passa a proteger quando já subiu 20% (evita proteção instantânea) |
| 6 | Quanto a besta desce para sair da tela |
| 9 | Posição abaixada: fora da tela, embaixo. Coordenadas no espaço da câmera, na mesma profundidade (-2,4) da besta |
| 10 | Posição levantada: cobre cerca de 60% da altura (campo de visão de 45°) |
| 14 | Fábrica: câmera, objeto da besta e callback de som |
| 15 a 18 | Cria o modelo, coloca fora da tela, invisível, e o anexa à câmera (assim acompanha o olhar) |
| 20 a 21 | Guarda a posição de repouso da besta |
| 22 a 23 | `held`: botão direito pressionado. `progress`: 0 a 1 |
| 25 a 29 | `setHeld`: ignora repetição. Ao levantar, toca o som uma vez |
| 32 | `update` a cada quadro. `enabled` esconde o escudo (câmera orbital, modo construção, morte) |
| 33 | Meta: 1 se segurando e habilitado, senão 0 |
| 34 | Passo por quadro: delta dividido pela duração |
| 35 | Move `progress` em direção à meta sem ultrapassá-la (`clamp`) |
| 37 | `smoothstep` suaviza início e fim (ease in-out) |
| 38 | Interpola a posição do escudo entre abaixado e levantado |
| 39 | A besta desce proporcionalmente (troca de armas) |
| 40 | Só aparece se habilitado e fora da posição zero |
| 43 a 51 | API. `isActive` (escudo protege, vira dano de 1%) e `canShoot` (a besta só atira com o escudo totalmente abaixado) |

---

## 5. Outros arquivos, por trechos

### `mechanics/enemyConfig.js`
Um objeto por tipo com raio de alerta, raio de tiro, velocidade de giro, recarga, velocidade e raio do projétil, e `frontOffset`. Constantes globais: tolerância de mira (12° convertido para radianos), fator de histerese (1,3), alcance (70), vida (4 s) e a distância olho a peito (1,5). Concentra os números para ajuste sem tocar na lógica.

### `models/enemyProjectile.js`
`glowMaterial` cria `MeshLambertMaterial` com `emissive` igual à cor: requisito de brilho próprio. Geometrias compartilhadas (uma esfera e um toro) e quatro materiais criados uma vez. `createProjectileMesh("bat")`: núcleo roxo e dois anéis cruzados (pulso sônico) mais uma `PointLight`. Para o slime: gota achatada (escala 0,42 x 0,34 x 0,42) e três gotículas de rastro menores, com transparência. A luz fica no `group` e as malhas em `body`, pois esconder a luz mudaria o número de luzes da cena e recompilaria shaders.

### `models/shield.js`
Textura `wood.png` via `TextureLoader(loadingManager)` com `RepeatWrapping` e repetição 1,1. Função `outline()`: contorno de escudo "heater" (largo no topo, ponta embaixo) com duas curvas quadráticas. `ExtrudeGeometry` dá espessura (0,08 mais chanfro). O array de materiais `[madeira, ferro]` funciona porque as tampas formam o grupo 0 e as laterais o grupo 1; as UVs das tampas são as próprias coordenadas x e y, mantendo a escala da madeira. O aro de ferro é o contorno menos o contorno encolhido a 90% em direção ao centro. Duas correias de couro e uma empunhadura ficam na face voltada para a câmera (a interna, única vista). Todos os objetos vão para a camada `CAMADA_ARMA`, para serem desenhados por cima do mundo como a besta.

### `world/renderWithWeapon.js`
Ganhou o parâmetro `extra`. A segunda passada de render (camada da arma) agora também ocorre quando o escudo está visível.

### `core/loadingManager.js`
Um `LoadingManager` único. `itemStart("init")` mantém o gerenciador ocupado enquanto o mundo é montado, e `finishInit()` o libera ao final do `game.js`; sem isso, `onLoad` poderia disparar entre duas levas de carregamento. `describe(url)` traduz a extensão em "Modelo 3D", "Som" ou "Textura". `onProgress` atualiza barra, porcentagem e o nome do arquivo. `onLoad` mostra 100%, para o giro do spinner e transforma o botão em START. O clique remove a tela com fade e resolve a promessa `startRequested`, que o `game.js` aguarda.

### `audio/sound.js`
Catálogo `SOUND_DEFS` (arquivo e volume). `initAudio` cria o `AudioListener` na câmera e carrega todos os sons por `AudioLoader(loadingManager)`. A música é um `Audio` com loop e volume 0,25. `unlockAudio` (no clique de START) retoma o `AudioContext`, exigência dos navegadores, e inicia a música. `toggleMusic` (tecla Q) pausa ou retoma. `play(nome, {volume, rate, position})` cria um `Audio` descartável; com `position`, o volume é multiplicado por `12 / distância` (limitado a 1), simulando som posicional, e sons abaixo de 2% são ignorados.

### `tools/generate_sounds.py`
Síntese com numpy: `glide` (tom que varia a frequência), `lowpass` (média móvel), `decay` (envelope exponencial), `noise` (ruído com semente fixa), `place` (soma um trecho em um instante). Cada função de som monta formas de onda: tiro com "estalo" de corda, impacto com tom grave e ruído, clangor com senoides inarmônicas, arpejo para a chave, rangido de porta com serra modulada, sino para o pedestal. `bgm` gera 32 s (Lá menor: Am, F, C, G) com acordes, baixo e arpejos, e dobra a cauda sobre o início para o loop não ter corte. `write` normaliza o volume e grava WAV de 16 bits.

### `ui/healthBar.js` e `ui/hud.js`
`createHealthBar` monta, com estilos em linha, o rótulo, a trilha e o preenchimento no canto inferior esquerdo, mais uma camada de tela cheia para o flash. `set` define a largura e a cor (verde acima de 50%, amarelo até 25%, vermelho abaixo; dourado no modo G com rótulo "INVENCÍVEL"). `flash` zera a transição, aplica opacidade 1, força `offsetWidth` (para o navegador registrar o estado) e anima até 0: vermelho para dano, azul para escudo. No `hud.js`, `createRestartButton` cria o botão, a tela de morte aparece em `showGameOver`, e o botão da vitória só recebe cliques quando a tela passou de 95% de opacidade.

### `mechanics/enemies.js` (alterações)
`createEnemies` recebe `hooks` (vivo, tiro, acerto, morte). `setEnemyFlash` guarda o emissive original em `userData.baseEmissive` e pinta de vermelho por 0,12 s ao levar dardo. No laço de atualização, `updateEnemyAI` roda depois de `if (!active) continue;`; se o inimigo está em alerta, o laço pula o movimento de patrulha e o empurrão do player.

### `models/enemy.js` (alterações)
Novos campos: `kind` ("slime" se o tipo é cilindro), `engaged`, `cooldown` inicial aleatório entre 1 e 2 s (os inimigos não disparam sincronizados) e `flashTime`. O `GLTFLoader` passou a usar o `loadingManager`.

### `mechanics/keys.js` (alteração)
`aoColetarChave` registra ouvintes chamados em `adicionarChave`, usado para o som ao pegar chave (e não pela tecla K).

### `game.js` (integração)
- Imports dos novos módulos e `initAudio(camera)` logo depois de criar o mundo.
- `started` e `startRequested.then(...)`: libera o jogo, o áudio e tenta travar o mouse.
- Bloco "vida do jogador": `health` com `onChange` (barra) e `onDeath` (libera o mouse, limpa projéteis, toca som, mostra tela de morte). `restartGame` grava a câmera inicial e recarrega a página. `damagePlayer(shielded)` aplica o dano e toca `shield_block` ou `player_hit`, com flash.
- `enemyProjectiles` recebe `onPlayerHit: () => damagePlayer(shield.isActive())`. `createEnemies` recebe os hooks que criam o projétil e tocam os sons posicionais.
- Mouse: `canUseWeapons()` centraliza as condições. Botão direito levanta o escudo; botão esquerdo atira se `shield.canShoot()`. `mouseup`, perda de bloqueio do ponteiro e `blur` soltam o escudo para ele não ficar preso.
- Teclas: G alterna invencibilidade, Q a música, R reinicia se morreu ou venceu.
- Portal: sons de pedestal, abertura e entrada (`portal_close` e depois `victory` com atraso de 1,2 s).
- Laço de render: `health.update`, detecção da abertura de porta (som), `enemyProjectiles.update`, `shield.update` e `renderWithWeapon` com o escudo como extra. `isPlaying` passou a exigir `started` e `!isDead`.
- `finishInit()` imediatamente antes do primeiro `render()`.
