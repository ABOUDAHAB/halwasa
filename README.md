# La parade hallucinante

Un chien à hélice, un chat à trois yeux, un crocodile et un flamant rose à vélo défilent dans Paris, volent autour de la tour Eiffel et finissent en fête sur un toit.

Vidéo 1080 x 1920, 30 i/s, 94 s, entièrement dessinée par du code (Three.js + GLSL), assemblée par FFmpeg.

## Lancer
Prérequis : Node.js 18+, FFmpeg, et Python 3 pour générer la musique.

    npm install
    npx playwright install chromium
    bash build.sh          # vidéo complète -> out/parade.mp4
    bash build.sh 300      # essai rapide de 10 s

Avec Docker :

    docker build -t parade .
    docker run --rm --ipc=host -v "$PWD/out:/app/out" parade

Images fixes, pour tester sans tout calculer (temps en secondes) :

    mkdir -p essais && node render.cjs stills essais 0.5,12,47,87

## Fichiers
| Fichier | Rôle |
|---|---|
| `src/cast.js` | les personnages (chien, chat, crocodile, flamant à vélo...) |
| `src/moves.js` | les pas de danse, en formules calées sur le temps |
| `src/rig.js` | squelette d'animation (cinématique inverse), visages, matériaux |
| `src/shader.js` | pixel art, contours, textures, ciel, ondulations, kaléidoscope |
| `src/main.js` | décors, placements, chorégraphie (`cho`), caméras (`shots`), effets |
| `render.cjs` | Chromium sans fenêtre -> images brutes -> FFmpeg |
| `composition.py` | musique originale, entièrement synthétisée (numpy, scipy, soundfile) |
| `batterie.py` | ajoute kick et percussions hard groove par-dessus une instru |
| `musique.py` | remontage de la musique d'une vidéo source |

## Modifier
- Chorégraphie finale : tableau `cho` dans `main.js`, `[temps, 'pas']`.
- Plans : tableau `shots`, `[mesure, caméra]` (1 mesure = 4 temps = 2 s).
- Intensité hallucinante : variable `trip` dans `main.js` (0 = normal, 1 = maximum).

## Musique
| Piste | Contenu |
|---|---|
| `musique-groove.flac` | instru d'origine + batterie hard groove (utilisée par défaut) |
| `musique.flac` | instru d'origine prolongée, sans batterie |
| `composition.flac` | musique originale générée par `composition.py` |

    bash build.sh                          # version groove
    SON=musique.flac bash build.sh         # sans batterie
    python3 composition.py && SON=composition.flac bash build.sh
    python3 batterie.py musique.flac musique-groove.flac 0.8   # changer le dosage

Les scripts Python demandent `pip install numpy scipy soundfile`.

`musique.flac` (et donc `musique-groove.flac`) est remontée à partir d'une vidéo dont l'auteur et les droits ne sont pas connus : à vérifier avant toute réutilisation.
Pour le recréer : `python3 musique.py video_source.mp4`.

## Attention
La vidéo contient des couleurs changeantes et quelques flashs.
