const test = require('node:test');
const assert = require('node:assert/strict');

const { isValidDate, validateDateRange } = require('../src/utils/dateValidation');
const {
  groupByCategory,
  buildReportData,
  formatCurrency,
  formatInteger
} = require('../src/services/reportService');

test('isValidDate acepta fechas YYYY-MM-DD válidas', () => {
  assert.equal(isValidDate('2023-01-01'), true);
  assert.equal(isValidDate('2024-02-29'), true);
  assert.equal(isValidDate('2025-12-31'), true);
});

test('isValidDate rechaza formatos inválidos y fechas inexistentes', () => {
  assert.equal(isValidDate(''), false);
  assert.equal(isValidDate(undefined), false);
  assert.equal(isValidDate('01-01-2024'), false);
  assert.equal(isValidDate('2023-02-29'), false);
  assert.equal(isValidDate('2024-02-30'), false);
  assert.equal(isValidDate('2024-13-01'), false);
});

test('validateDateRange valida orden y formato de fechas', () => {
  assert.deepEqual(validateDateRange('2023-01-01', '2023-12-31'), {
    ok: true,
    fechaInicio: '2023-01-01',
    fechaFin: '2023-12-31'
  });

  assert.deepEqual(validateDateRange('2024-05-15', '2024-05-15'), {
    ok: true,
    fechaInicio: '2024-05-15',
    fechaFin: '2024-05-15'
  });

  const inverted = validateDateRange('2024-06-01', '2024-01-01');
  assert.equal(inverted.ok, false);
  assert.match(inverted.error, /posterior/i);

  const missing = validateDateRange(undefined, '2024-01-01');
  assert.equal(missing.ok, false);
  assert.match(missing.error, /YYYY-MM-DD/);
});

test('groupByCategory agrupa por categoría, ordena por monto descendente y calcula subtotales', () => {
  const rows = [
    {
      Categoria: 'Bikes',
      Producto: 'Road-150 Red, 62',
      CantidadTotalVendida: 100,
      MontoTotalVentas: 350000.5,
      PrecioPromedioUnidad: 3500.01,
      ClasificacionVenta: 'Baja Venta'
    },
    {
      Categoria: 'Bikes',
      Producto: 'Mountain-200 Black, 38',
      CantidadTotalVendida: 600,
      MontoTotalVentas: 1200000.25,
      PrecioPromedioUnidad: 2000.0,
      ClasificacionVenta: 'Alta Venta'
    },
    {
      Categoria: null,
      Producto: 'Producto sin categoría',
      CantidadTotalVendida: 10,
      MontoTotalVentas: 500,
      PrecioPromedioUnidad: 50,
      ClasificacionVenta: 'Baja Venta'
    }
  ];

  const groups = groupByCategory(rows);
  assert.equal(groups.length, 2);

  assert.equal(groups[0].categoria, 'Bikes');
  assert.equal(groups[0].productos[0].Producto, 'Mountain-200 Black, 38');
  assert.equal(groups[0].productos[1].Producto, 'Road-150 Red, 62');
  assert.equal(groups[0].subtotalUnidadesFormateado, '700');
  assert.equal(groups[0].subtotalVentasFormateado, '$1,550,000.75');

  assert.equal(groups[1].categoria, 'Sin categoría');
  assert.equal(groups[1].productos[0].MontoFormateado, '$500.00');
});

test('buildReportData y formateadores generan totales legibles', () => {
  assert.equal(formatCurrency(1234.5), '$1,234.50');
  assert.equal(formatInteger(12345), '12,345');

  const data = buildReportData(
    [
      {
        Categoria: 'Accessories',
        Producto: 'Helmet',
        CantidadTotalVendida: 550,
        MontoTotalVentas: 19250,
        PrecioPromedioUnidad: 35,
        ClasificacionVenta: 'Alta Venta'
      }
    ],
    '2024-01-01',
    '2024-06-30'
  );

  assert.equal(data.totalProductos, 1);
  assert.equal(data.totalUnidades, 550);
  assert.equal(data.totalVentas, 19250);
  assert.equal(data.totalVentasFormateado, '$19,250.00');
  assert.equal(data.fechaInicio, '2024-01-01');
  assert.equal(data.fechaFin, '2024-06-30');
});
