# T3 | Castelo (First-Person Action-Adventure)

Entrada: `game.html` (o `index.html` apenas redireciona para ela).

## Rodar localmente
Os módulos ES e os assets exigem um servidor HTTP (não abre por `file://`):

    cd T3
    python3 -m http.server 8000     # depois abra http://localhost:8000

## Publicar no GitHub Pages
1. Faça push da pasta `T3` (ou da branch `T3`) para o GitHub.
2. Em Settings > Pages, escolha a branch e a pasta que contém `index.html`
   (se o Pages publicar a raiz do repositório, o endereço será `.../T3/`).
3. Todos os caminhos são relativos (`./assets/...`). No Linux e no GitHub Pages o nome do
   arquivo diferencia maiúsculas de minúsculas: não renomeie assets sem ajustar o código.
4. Envie o link da página separado do zip do projeto.

## Comandos
WASD/setas mover, Shift correr, Espaço pular, botão esquerdo atirar, botão direito (segurar) escudo,
Q música, G invencibilidade, H dia/noite (inimigos aparecem à noite), K todas as chaves,
C câmera orbital, B modo construção, R reiniciar.

## Regenerar os sons
    python3 tools/generate_sounds.py   # requer numpy

O som de abertura da porta usa [Door - Creak.wav, de JarredGibb](https://freesound.org/people/JarredGibb/sounds/219499/), sob licença CC0.
