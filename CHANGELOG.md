# Changelog

Cada versión de Telar tiene su sección `## vX.Y.Z`; la que está en desarrollo es `## Unreleased`. Cada una lleva las listas `### Added`, `### Changed`, `### Breaking` y `### Deprecated`. Cada elemento de Breaking o de Deprecated empieza con el nombre en comillas invertidas: una clase (`t-btn`), un token (`--surface`), un prop (`Sheet.onsubmit`), un export del paquete (`./hold.js`) o el id de un acento o de un par tipográfico (`accent:jade`, `pair:sobria`).

Un elemento de Deprecated dice qué lo reemplaza y cuándo se quita: ``- `t-old`: usa `t-new`; se quita en v0.10.0.``. Un nombre público se depreca en una versión y se quita en la siguiente.

`tests/repo/api.test.ts` compara lo público con el último tag y falla si algo se quitó o cambió de tipo sin estar en Breaking, o si se quitó sin haber estado antes en Deprecated.

## Unreleased

### Added

- Nada todavía.

### Changed

- Nada todavía.

### Breaking

- Nada.

### Deprecated

- Nada.
