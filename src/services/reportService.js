const fs = require('fs');
const path = require('path');
const jsreportClient = require('@jsreport/nodejs-client');

const jsreport = jsreportClient(process.env.JSREPORT_URL || 'http://localhost:5488');

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const integerFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0
});

/**
 * Formatea un monto numérico como moneda legible (USD).
 * @param {number} value
 * @returns {string}
 */
function formatCurrency(value) {
  return currencyFormatter.format(Number(value || 0));
}

/**
 * Formatea una cantidad entera con separadores de miles.
 * @param {number} value
 * @returns {string}
 */
function formatInteger(value) {
  return integerFormatter.format(Math.round(Number(value || 0)));
}

/**
 * Agrupa las filas de ventas por categoría, ordena cada categoría por monto descendente
 * y calcula subtotales legibles.
 * @param {Array<object>} rows
 */
function groupByCategory(rows) {
  const groups = new Map();
  for (const row of rows) {
    const categoria = row.Categoria || 'Sin categoría';
    if (!groups.has(categoria)) groups.set(categoria, []);
    groups.get(categoria).push({
      ...row,
      Categoria: categoria,
      CantidadFormateada: formatInteger(row.CantidadTotalVendida),
      MontoFormateado: formatCurrency(row.MontoTotalVentas),
      PrecioPromedioFormateado: formatCurrency(row.PrecioPromedioUnidad)
    });
  }

  return Array.from(groups, ([categoria, productos]) => {
    productos.sort((a, b) => Number(b.MontoTotalVentas) - Number(a.MontoTotalVentas));
    const subtotalUnidades = productos.reduce((sum, r) => sum + Number(r.CantidadTotalVendida || 0), 0);
    const subtotalVentas = productos.reduce((sum, r) => sum + Number(r.MontoTotalVentas || 0), 0);
    return {
      categoria,
      productos,
      subtotalProductos: formatInteger(productos.length),
      subtotalUnidadesFormateado: formatInteger(subtotalUnidades),
      subtotalVentasFormateado: formatCurrency(subtotalVentas)
    };
  });
}

/**
 * Construye el payload completo para la plantilla Handlebars de jsreport.
 */
function buildReportData(rows, fechaInicio, fechaFin) {
  const totalUnidades = rows.reduce((sum, r) => sum + Number(r.CantidadTotalVendida || 0), 0);
  const totalVentas = rows.reduce((sum, r) => sum + Number(r.MontoTotalVentas || 0), 0);

  return {
    titulo: 'Reporte de ventas por producto',
    fechaGeneracion: new Date().toLocaleString('es-CR'),
    fechaInicio,
    fechaFin,
    grupos: groupByCategory(rows),
    totalProductos: rows.length,
    totalProductosFormateado: formatInteger(rows.length),
    totalUnidades,
    totalUnidadesFormateado: formatInteger(totalUnidades),
    totalVentas,
    totalVentasFormateado: formatCurrency(totalVentas)
  };
}

async function createPdfReport(rows, fechaInicio, fechaFin) {
  const templatePath = path.join(__dirname, '../../templates/ventas-producto.html');
  const content = fs.readFileSync(templatePath, 'utf8');
  const data = buildReportData(rows, fechaInicio, fechaFin);

  const response = await jsreport.render({
    template: {
      content,
      engine: 'handlebars',
      helpers: 'function eq(a, b) { return a === b; }',
      recipe: 'chrome-pdf',
      chrome: {
        format: 'A4',
        landscape: true,
        printBackground: true,
        displayHeaderFooter: true,
        marginTop: '22mm',
        marginBottom: '18mm',
        marginLeft: '10mm',
        marginRight: '10mm',
        headerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#64748b;font-family:Arial,sans-serif;">Adventure Works | Reporte académico</div>',
        footerTemplate: '<div style="font-size:8px;width:100%;padding:0 12mm;color:#64748b;display:flex;justify-content:space-between;font-family:Arial,sans-serif;"><span>Reporte generado para fines académicos</span><span>Página <span class="pageNumber"></span> de <span class="totalPages"></span></span></div>'
      }
    },
    data
  });

  const buffer = await response.body();
  const outputDir = path.join(__dirname, '../../output');
  fs.mkdirSync(outputDir, { recursive: true });
  const fileName = `reporte-ventas-${fechaInicio}-a-${fechaFin}.pdf`;
  const outputPath = path.join(outputDir, fileName);
  fs.writeFileSync(outputPath, buffer);
  return { fileName, outputPath, data };
}

module.exports = {
  createPdfReport,
  groupByCategory,
  buildReportData,
  formatCurrency,
  formatInteger
};
