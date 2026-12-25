# Contribuyendo a Biciora / Contributing / Contribuindo

¡Gracias por ayudar a construir el software libre para talleres de bicicletas de la comunidad internacional de la **AIMPB**!

## Cómo contribuir

1. Haz un *fork* del repositorio `AIMPBorg/biciora`.
2. Crea una rama descriptiva (`feat/inventario`, `fix/i18n-pt`, etc.).
3. Mantén el código en TypeScript estricto y actualiza las traducciones en los 3 idiomas (`src/i18n/es.json`, `src/i18n/pt.json`, `src/i18n/en.json`).
4. Verifica compilación y tipos antes de abrir un Pull Request:
   ```bash
   npm run typecheck
   npm run build
   ```
5. Al enviar código a Biciora, aceptas que tus contribuciones queden bajo la licencia **GNU AGPL v3.0** ([LICENSE](./LICENSE)).
