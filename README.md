# Biciora

**Software libre y gratuito para la gestión profesional de talleres de bicicletas.**  
*Free & open-source bicycle workshop management software · Software livre e gratuito para gestão de oficinas de bicicletas.*

Una iniciativa de la **AIMPB — Asociación Internacional de Mecánicos Profesionales de Bicicletas** ([www.aimpb.org](https://www.aimpb.org)).

---

## Licencia / License / Licença

Biciora se distribuye bajo la licencia **GNU Affero General Public License v3.0 (AGPLv3)**.  
Consulta el archivo [LICENSE](./LICENSE) para los términos completos.

- **Gratis para todos los talleres del mundo**, sin límites de usuarios ni planes de pago, pertenezcan o no a la AIMPB.
- **Código abierto y comunitario**: cualquier taller, escuela o desarrollador puede usar, estudiar, traducir, mejorar y contribuir al proyecto.

## Idiomas / Languages / Idiomas

- **Español** (`es`)
- **Português** (`pt`)
- **English** (`en`)

## Funcionalidades — Fase 1 (Núcleo del Taller)

- **Plataforma multi-taller** con perfil configurable, multi-moneda (`COP`, `CLP`, `MXN`, `ARS`, `PEN`, `BRL`, `USD`, `EUR`, etc.) y acreditación opcional de **Taller Certificado AIMPB**.
- **Órdenes de trabajo y cotizaciones** para 6 tipos de ingreso: *Bicicleta, Venta de Bicicleta, Motor Eléctrico (e-bike), Shock, Horquilla y Rueda*.
- **Catálogo técnico por sistema** (11 categorías: *Combo, Dirección, Frenos, Horquilla, Mantenciones, Motor Eléctrico, Puntos Específicos, Ruedas, Shock, Tija Telescópica, Transmisión*) con precios editables, tareas personalizadas, descuento solo sobre servicios y opción de cobro por hora.
- **Fichas técnicas profesionales** de **Horquilla y Shock** (*PSI, LSC, HSC, LSR, HSR, N° de serie, marca y modelo*) y **Motor Eléctrico**.
- **Checklist de recepción/entrega configurable**, insumos y repuestos, fotos del trabajo comprimidas, notas del mecánico, mantenimientos propuestos y resumen de costos con abono.
- **Tablero operativo** (por estado), búsqueda por cliente/bicicleta/N° de serie, historial técnico trazable por N° de serie y avisos rápidos por **WhatsApp**.
- **Portal público:** seguimiento en tiempo real de la bicicleta por código de orden, directorio público de talleres (destacando certificaciones AIMPB) y link público de agendamiento online.

## Hoja de ruta hacia marzo 2027

- **Fase 1 (actual):** Núcleo multi-taller, órdenes de trabajo, catálogo técnico, fichas de suspensión/e-bike, checklist, clientes/bicicletas, seguimiento público, directorio y agendamiento online (ES/PT/EN).
- **Fase 2:** Calendario visual con bloqueos de agenda, inventario de repuestos y punto de venta (POS).
- **Fase 3:** Flujo de caja diario, control de gastos, Gift Cards, dashboard de métricas y exportación PDF.
- **Fase 4:** Portal del ciclista con garaje unificado, recordatorios preventivos y recursos técnicos AIMPB.

## Estructura del proyecto

```text
biciora/
├── LICENSE                   # GNU AGPL v3.0
├── README.md
├── CONTRIBUTING.md
├── firebase-blueprint.json   # Modelo de datos
├── firestore.rules           # Reglas de seguridad
├── server.js                 # Servidor HTTP + API pública y verificación de tokens
├── public/brand/             # Activos oficiales de marca Biciora
└── src/
    ├── i18n/                 # Diccionarios es.json, pt.json, en.json y utilidades
    ├── lib/                  # Inicialización Firebase, moneda, compresión de imágenes
    ├── data/                 # Catálogo técnico base por sistema (ES/PT/EN)
    ├── types/                # Tipos TypeScript del dominio
    └── modules/              # Módulos desacoplados (auth, workshops, work-orders, customers, catalog, public-portal)
```

## Desarrollo local

```bash
npm install
npm run build
npm start
```

---

**Biciora. Construido para la comunidad. Abierto al mundo.**
