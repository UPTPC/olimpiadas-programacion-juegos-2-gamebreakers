# Reporte QA - Tailgating (Rama rsarahsr)
- Verificador / QA: IpCris
- Estado inicial: Intro y jugabilidad base operativas sin errores bloqueantes.

## Correcciones recomendadas
1. Renombrar `TAILGATING INTRO.mp4` sin espacios (ej. `tailgating-intro.mp4`) en `index.html`.
2. Usar `Date.now()` o `deltaTime` en `game.js` para que el cronómetro de 60s no dependa de los FPS.
3. Separar `activarIntro()` del reinicio con `ENTER` al ganar/perder.
4. Escalar las colisiones (`radioChoque`) según el ancho del `canvas`.
5. Validar que `corneta.mp3` cargue y mostrar en pantalla las teclas (`Flechas`, `Espacio`, `H`).
