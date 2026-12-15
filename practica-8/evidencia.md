# Evidencia · Práctica 8

## Run verde

![Run verde del pipeline de CI](run-verde.png)

Estado en vivo: ![CI](https://github.com/sjsmurcia/isw2-practicas/actions/workflows/ci.yml/badge.svg)

## URL viva

https://sjsmurcia.github.io/isw2-practicas/

## Qué corre el pipeline y qué sigue

1. Con cada push y cada PR, GitHub Actions levanta un Ubuntu limpio, baja el repo e instala Node 24.
2. Corre los tests de la práctica 4 (mora de fiados) y de la práctica 5 (`enfermo.js` y `sano.js`).
3. Si un test falla, el runner sale con código 1, el check queda en rojo y la protección de `main` no deja hacer merge.
4. El primer arreglo fue ese: el runner de la práctica 4 imprimía el fallo pero salía en 0, y el pipeline habría dado verde con un test roto.
5. Lo siguiente: un lint (ESLint) antes de los tests y un smoke test que abra la URL publicada después de cada deploy.
