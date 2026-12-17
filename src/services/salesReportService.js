const { getPool, sql } = require('../db/pool');

const REPORT_SQL = `
SELECT
    pc.Name AS Categoria,
    p.Name AS Producto,
    SUM(sod.OrderQty) AS CantidadTotalVendida,
    SUM(sod.LineTotal) AS MontoTotalVentas,
    CAST(
        SUM(sod.UnitPrice * sod.OrderQty) / NULLIF(SUM(sod.OrderQty), 0)
        AS DECIMAL(18, 2)
    ) AS PrecioPromedioUnidad,
    CASE
        WHEN SUM(sod.OrderQty) > 500 THEN N'Alta Venta'
        ELSE N'Baja Venta'
    END AS ClasificacionVenta
FROM Sales.SalesOrderHeader AS soh
INNER JOIN Sales.SalesOrderDetail AS sod
    ON soh.SalesOrderID = sod.SalesOrderID
INNER JOIN Production.Product AS p
    ON sod.ProductID = p.ProductID
LEFT JOIN Production.ProductSubcategory AS psc
    ON p.ProductSubcategoryID = psc.ProductSubcategoryID
LEFT JOIN Production.ProductCategory AS pc
    ON psc.ProductCategoryID = pc.ProductCategoryID
WHERE soh.OrderDate >= @fechaInicio
  AND soh.OrderDate < DATEADD(DAY, 1, @fechaFin)
GROUP BY pc.Name, p.Name
ORDER BY
    CASE WHEN pc.Name IS NULL THEN 1 ELSE 0 END,
    pc.Name,
    SUM(sod.LineTotal) DESC;
`;

async function getSalesByProduct(fechaInicio, fechaFin) {
  const pool = await getPool();
  const result = await pool.request()
    .input('fechaInicio', sql.Date, fechaInicio)
    .input('fechaFin', sql.Date, fechaFin)
    .query(REPORT_SQL);

  return result.recordset.map(row => ({
    ...row,
    Categoria: row.Categoria || 'Sin categoría',
    MontoTotalVentas: Number(row.MontoTotalVentas || 0),
    PrecioPromedioUnidad: Number(row.PrecioPromedioUnidad || 0),
    CantidadTotalVendida: Number(row.CantidadTotalVendida || 0)
  }));
}

module.exports = { getSalesByProduct, REPORT_SQL };
