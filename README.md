# AdventureWorks - Reportería de ventas

Prototipo académico para el curso Programación de Computadoras VI. Utiliza Node.js, SQL Server (AdventureWorks2019) y jsreport para generar un reporte PDF de ventas por producto.

## 1. Requisitos

- Node.js LTS (recomendado 20 o 22).
- SQL Server y SQL Server Management Studio.
- Base AdventureWorks2019 restaurada y accesible.
- Acceso de lectura a las tablas indicadas.
- npm.

## 2. Instalar dependencias

```bash
npm install
```

## 3. Configurar SQL Server

Copie `.env.example` como `.env` y ajuste `DB_SERVER`, `DB_DATABASE`, usuario, contraseña y puerto según su instalación.

Ejemplos de `DB_SERVER`:
- `localhost`
- `localhost\SQLEXPRESS`
- `DESKTOP-XXXX\MSSQLSERVER`

El proyecto admite ambas modalidades:
- **Autenticación SQL:** deje `DB_TRUSTED=false` y complete `DB_USER` y `DB_PASSWORD` (usa `mssql` / `tedious`).
- **Autenticación de Windows:** establezca `DB_TRUSTED=true`. El proyecto utiliza `mssql/msnodesqlv8` junto con `DB_ODBC_DRIVER` (por defecto `ODBC Driver 17 for SQL Server`, también compatible con `ODBC Driver 18 for SQL Server`) construyendo la cadena de conexión ODBC explícitamente, ya que `mssql` v11 intenta usar `SQL Server Native Client 11.0` por defecto en Windows.

No suba el archivo `.env` a GitHub.

## 4. Probar la conexión y las pruebas unitarias

```bash
npm test
npm run test:connection
```

`npm test` valida formato/rango de fechas, agrupación por categoría, orden descendente y formateo de moneda. `npm run test:connection` debe mostrar el nombre de la base (`AdventureWorks2019` o `AdventureWorks2025`) y la cantidad de productos (por ejemplo, `504`).

## 5. Iniciar jsreport

En una terminal:

```bash
npm run jsreport
```

jsreport debe quedar escuchando en `http://localhost:5488`. La primera inicialización puede tardar mientras se prepara Chromium.

## 6. Iniciar la API

En otra terminal:

```bash
npm start
```

La API queda en `http://localhost:3000`.

## 7. Generar dos PDF con rangos distintos

Abra estas URL en el navegador (o use Postman / `curl`):

**Para `AdventureWorks2025` (instancia verificada con `OrderDate` entre `2022-05-30` y `2025-06-29`):**

```text
http://localhost:3000/api/reportes/ventas/pdf?fechaInicio=2023-01-01&fechaFin=2023-12-31
http://localhost:3000/api/reportes/ventas/pdf?fechaInicio=2024-01-01&fechaFin=2024-06-30
```

> **Nota sobre `AdventureWorks2019` vs `AdventureWorks2025`:** En la base local `AdventureWorks2025`, los rangos históricos `2011-01-01`..`2011-06-30` y `2012-01-01`..`2012-12-31` devuelven 0 órdenes porque Microsoft actualizó las fechas al período 2022–2025. Si utiliza `AdventureWorks2019` clásica, puede usar `2011-01-01`..`2011-06-30` y `2012-01-01`..`2012-12-31`.

Los archivos se guardan en `output/` y también se descargan en la respuesta HTTP.

Para inspeccionar los datos sin PDF:

```text
http://localhost:3000/api/reportes/ventas?fechaInicio=2023-01-01&fechaFin=2023-12-31
```

## 8. Estructura

```text
AdventureWorks_Reporteria/
├── docs/
│   ├── arquitectura.mmd
│   └── checklist-entrega.md
├── output/                 # aquí se guardan los PDF generados
├── screenshots/            # capturas reales para el documento
├── sql/
│   └── reporte_ventas.sql
├── src/
│   ├── config/database.js
│   ├── db/pool.js
│   ├── routes/reportRoutes.js
│   ├── services/reportService.js
│   ├── services/salesReportService.js
│   ├── server.js
│   └── test-connection.js
├── templates/
│   └── ventas-producto.html
├── .env.example
├── .gitignore
├── jsreport.config.json
├── package.json
└── README.md
```

## 9. Lógica del reporte

- Tablas: `Sales.SalesOrderHeader`, `Sales.SalesOrderDetail`, `Production.Product`, `Production.ProductSubcategory` y `Production.ProductCategory`.
- Filtro: `OrderDate` desde `fechaInicio` inclusive hasta `fechaFin` inclusive. En SQL se implementa como `< DATEADD(DAY, 1, @fechaFin)` para incluir cualquier hora del último día.
- Cantidad: `SUM(OrderQty)`.
- Monto: `SUM(LineTotal)`, que considera el descuento de línea aplicado en AdventureWorks.
- Precio promedio ponderado por unidad: `SUM(UnitPrice * OrderQty) / SUM(OrderQty)`. Se explica como promedio ponderado del precio de lista por unidades, no como promedio simple de filas.
- Clasificación: `SUM(OrderQty) > 500` = Alta Venta; en caso contrario = Baja Venta.
- Agrupación: el backend organiza los resultados por categoría y SQL ordena los productos de cada categoría por monto descendente.
- Encabezado: título, logo ficticio AW, fechas y fecha de generación.
- Pie: número de página y texto académico.

## 10. GitHub

Antes de publicar:

```bash
git init
git add .
git commit -m "Prototipo de reportería AdventureWorks"
```

Verifique que `.env` y `node_modules/` no se suban. Incluya en el repositorio el código, la plantilla y los PDF reales que genere.

## 11. Capturas necesarias

Guarde capturas propias en `screenshots/`:
1. Consulta ejecutada en SQL Server Management Studio.
2. Conexión exitosa de Node.js (`npm run test:connection`).
3. jsreport activo en el puerto 5488.
4. API consultada con el primer rango de fechas.
5. PDF del primer rango abierto.
6. PDF del segundo rango abierto y fechas visibles.

## 12. Limitaciones y validaciones pendientes

Este paquete contiene el código fuente y la estructura inicial. No se ha probado contra la instancia local del estudiante porque no se proporcionaron servidor, autenticación ni credenciales. Debe ejecutar la prueba de conexión y confirmar que su base tiene el nombre `AdventureWorks2019` y las tablas del esquema esperado. Si la base instalada tiene otro nombre, cambie `DB_DATABASE`.
