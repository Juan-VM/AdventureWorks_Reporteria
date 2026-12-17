-- Consulta base del reporte. Ejecutar en AdventureWorks2019.
-- Cambie las fechas para probar diferentes períodos.
DECLARE @fechaInicio DATE = '2011-01-01';
DECLARE @fechaFin DATE = '2011-12-31';

SELECT
    COALESCE(pc.Name, N'Sin categoría') AS Categoria,
    p.Name AS Producto,
    SUM(sod.OrderQty) AS CantidadTotalVendida,
    SUM(sod.LineTotal) AS MontoTotalVentas,
    CAST(SUM(sod.UnitPrice * sod.OrderQty) /
         NULLIF(SUM(sod.OrderQty), 0) AS DECIMAL(18,2)) AS PrecioPromedioUnidad,
    CASE WHEN SUM(sod.OrderQty) > 500
         THEN N'Alta Venta' ELSE N'Baja Venta' END AS ClasificacionVenta
FROM Sales.SalesOrderHeader soh
JOIN Sales.SalesOrderDetail sod ON soh.SalesOrderID = sod.SalesOrderID
JOIN Production.Product p ON sod.ProductID = p.ProductID
LEFT JOIN Production.ProductSubcategory psc
    ON p.ProductSubcategoryID = psc.ProductSubcategoryID
LEFT JOIN Production.ProductCategory pc
    ON psc.ProductCategoryID = pc.ProductCategoryID
WHERE soh.OrderDate >= @fechaInicio
  AND soh.OrderDate < DATEADD(DAY, 1, @fechaFin)
GROUP BY pc.Name, p.Name
ORDER BY COALESCE(pc.Name, N'Sin categoría'),
         SUM(sod.LineTotal) DESC;
