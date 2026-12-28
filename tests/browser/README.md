# tests/browser

## Tests

`npm test` corre todas las pruebas: las de jsdom y las de navegador, que corren en un navegador real. Las de un componente van en `components/<Nombre>/tests/` y las de lo compartido en `components/shared/tests/`; las de estilos y tokens, junto a lo que prueban. Las de navegador se llaman `*.browser.test.ts`. Montan un componente con `dist/tokens.css` y `styles/telar.css`, y pueden desplazar la página, medir dónde queda un elemento en pantalla y mandar eventos de toque reales con un dedo.

Para correr solo las pruebas de navegador:

```sh
npm run test:browser
```

`npm run test:browser` las corre primero en Chromium y después en WebKit, y `npm run test:webkit`, solo en WebKit. La variable `TELAR_ENGINE` (`chromium` o `webkit`) elige el motor de una corrida, también la de `npm test`, que sin ella usa Chromium.

El banco de pruebas está en `tests/browser/`: `openFixture('Nombre')` abre un archivo de `tests/browser/fixtures/` en el motor de la corrida, en claro u oscuro, a 360 o 1024 de ancho, con o sin pantalla táctil.

Las fotos de muestra están en `tests/browser/public/` y se sirven desde la raíz (`/ana.jpg`), así que el código de un ejemplo se lee como el de un producto. Son dibujos: ahí no va la foto de una persona real.

## Release checklist on the iPhone

Antes de cada release se revisan en un iPhone real los escenarios que marcan `export const device` en su `<script module>`, porque dependen de cosas que solo el teléfono tiene (teclado, gestos, barras de Safari). Cada escenario trae sus pasos en el playground, en `?scenario=Nombre`; aquí van su título (en inglés, como todos los nombres) y qué mirar:

- `ExtendedSheetWithSection`: Extended sheet with section. Teclado y check en la cabecera
- `NavigatedSheet`: Navigated sheet. Gesto de regresar
- `LongPageLayers`: Long page with layers. Barras de Safari
- `ItemRows`: Item rows. Fila, menú y hoja con check
- `DetailSheet`: Detail sheet. Detalle de un elemento como hoja, con las decisiones al final
