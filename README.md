# Telar

Telar es un sistema de diseño hecho en Chiapas, pensado para que usar una app se sienta tan sencillo como abrir un cuaderno que ya conoces.

## What it is

Telar reúne las piezas y reglas ya decididas (tokens, estilos y componentes de Svelte, en modo claro y oscuro). Con ellas, quien desarrolla empieza un producto o una pantalla con el diseño resuelto, sin rediseñar ni reprogramar lo que ya funcionó. Antes, cada producto resolvía su interfaz por su cuenta, y corregir una pieza inconsistente costaba sesiones de diseño, rediseño y programación.

Es una librería pública de componentes: cualquiera la puede instalar y usar, sin pedir acceso.

## Origin

Un telar empieza con hilos tensos que no se mueven: la urdimbre. En la tela terminada casi no se ven, pero sostienen todo lo que se teje encima.

Telar hace ese trabajo en nuestras pantallas. Pone debajo los mismos colores, las mismas letras y las mismas piezas, siempre en su lugar, para que cada app teja encima lo suyo sin empezar de cero.

Así, quien abre una pantalla por primera vez ya sabe dónde mirar y qué tocar. Esa es la idea: que se sienta tranquilo, ordenado y de confianza, también para quien casi no usa el teléfono. Por eso Telar prefiere lo que la gente ya conoce a lo que sorprende, y lo claro al adorno.

## Install

Telar todavía no está en el registro de npm: se instala desde GitHub, por tag de Git. Cada versión es un tag `vX.Y.Z` del repositorio `deducoder/telar`.

```sh
npm install "git+ssh://git@github.com/deducoder/telar.git#v0.14.0"
```

Los componentes necesitan Svelte 5 (`svelte` es peer dependency del producto).

## Use

Carga los dos archivos una vez, en este orden, porque `telar.css` usa las variables de `tokens.css`:

```css
@import "telar/tokens.css";
@import "telar/telar.css";
```

Después importa cada componente y ponlo dentro de un elemento con la clase `telar`:

```svelte
<script>
  import Button from "telar/components/Button.svelte";
</script>

<main class="telar">
  <Button>Guardar</Button>
</main>
```

`telar.css` solo nombra las familias tipográficas, no las incluye. Cada producto carga las fuentes de los pares que usa (por ejemplo con Google Fonts o `@font-face` propios).

El color de acento, el par tipográfico y el modo claro u oscuro se eligen con tres atributos: están en [tokens/README.md](tokens/README.md).

## Upgrade

Lee primero en [CHANGELOG.md](CHANGELOG.md) qué cambia. Después instala el tag de la versión nueva:

```sh
npm install "git+ssh://git@github.com/deducoder/telar.git#vX.Y.Z"
```

Con la versión nueva ya instalada, revisa tus carpetas de código y de pruebas:

```sh
npx telar-check src tests
```

`telar-check` dice qué tienes que cambiar, sin tocar ningún archivo. Cómo leer su respuesta está en [check/README.md](check/README.md), y cómo probar tus pantallas, en [testing/README.md](testing/README.md).

## Components

Cada componente se lee en su README, `components/<Nombre>/README.md` (en el paquete instalado, `dist/svelte/<Nombre>/README.md`), y se ve en el manual, https://telar.deducoder.com. Su README dice cómo se importa, qué textos hay que pasar, cómo se usa y cada una de sus props. Lo que se lee llega del producto por una prop o un snippet, así que el producto lo escribe en su idioma; el texto que un componente trae por omisión, en español, está en la tabla de su README, y el producto lo puede cambiar. Las piezas solo CSS no tienen componente: se usan con sus clases `t-*`, que están en [styles/README.md](styles/README.md) con sus excepciones.

## Contributing

Por ahora Telar no recibe contribuciones de código.

## License

Telar tiene licencia MIT: la puedes usar, cambiar y compartir, también en un producto que se vende, si conservas su aviso. El texto completo está en [LICENSE](LICENSE).
