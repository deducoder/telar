# Telar

Sistema de diseño de DEDU: tokens y estilos que cada producto consume por tag de Git.

## What it is

Cada producto de DEDU resolvía su interfaz por su cuenta, y corregir una pieza inconsistente costaba sesiones de diseño, rediseño y programación. Telar reúne las piezas y reglas ya decididas (tokens y estilos, en modo claro y oscuro) para que el desarrollador de DEDU empiece un producto o una pantalla con el diseño resuelto, sin rediseñar ni reprogramar lo que ya funcionó.

## How to create or edit a piece

Una pieza nueva, o un cambio a una existente, se decide primero en el canvas de Telar (https://claude.ai/artifact/CPffx3togBFHvNSX7cKEkC). Lo aprobado entra al canvas; las propuestas y opciones rechazadas no.

Después entra en una versión nueva de Telar: para pasarlo a código se declara por versión en Jira. Nunca se hace directo en el producto, porque así se inventan piezas, reglas o usos sobre la marcha y cada producto termina distinto.

## Install

Telar se instala por tag de Git, no por npm. Cada versión es un tag `vX.Y.Z` del repositorio privado `deducoder/telar`.

```sh
npm install "git+ssh://git@github.com/deducoder/telar.git#v0.1.0"
```

En tu máquina basta con tu llave SSH de GitHub con acceso a `deducoder/telar`.

En CI se necesita la deploy key de solo lectura de `deducoder/telar`, guardada como secret de GitHub Actions en el repositorio del producto con el nombre `TELAR_DEPLOY_KEY`. Antes de `npm ci`, el workflow la carga en el agente SSH (por ejemplo con `webfactory/ssh-agent`, pasándole `ssh-private-key: ${{ secrets.TELAR_DEPLOY_KEY }}`).

El paquete publica solo dos archivos: `telar/tokens.css` y `telar/telar.css`. Cualquier otra ruta falla al importarla.

Telar trae dos dependencias de ejecución, ambas con versión exacta y sin acción tuya: `qrcode-generator` (MIT), que usa solo `CodeDisplay` para dibujar el QR como SVG en el navegador, sin red; y `jsqr` (Apache-2.0), que usa solo `Scanner` y se carga únicamente cuando el navegador no tiene `BarcodeDetector`.

## Use

Carga los dos archivos una vez, en este orden, porque `telar.css` usa las variables de `tokens.css`:

```css
@import "telar/tokens.css";
@import "telar/telar.css";
```

`telar.css` solo nombra las familias tipográficas, no las incluye. Cada producto carga las fuentes de los pares que usa (por ejemplo con Google Fonts o `@font-face` propios).

Todo vive bajo un elemento con la clase `telar`, que lleva tres atributos:

```html
<body class="telar" data-accent="jade" data-theme="dark">
  <main class="telar" data-accent="jade" data-type="outfit" data-theme="dark">…</main>
```

- `data-accent`: el acento del cliente, que aplica en todo el producto, público e interno. Valores: `anil`, `encino`, `teja`, `jade`, `cacao`, `grana`, `ciruela`, `ambar`, `lana`. Sin `data-accent` se usa Añil.
- `data-type`: el par tipográfico del cliente, solo en su contenido (página pública, documentos): ponlo en el contenedor de ese contenido, no en la raíz, para que la interfaz interna conserve el par base. Ese contenedor lleva la clase `telar` y repite `data-accent` y `data-theme`, porque cada `.telar` vuelve a los valores por defecto. Valores: `fraunces`, `playfair`, `bitter`, `outfit`, `nunito`. Sin `data-type` se usa Sobria (IBM Plex).
- `data-theme`: `light` o `dark`. Sin `data-theme` se usa el modo claro.

Los tres cambian solo variables, así que se pueden alternar en caliente desde JavaScript sobre el mismo elemento.
