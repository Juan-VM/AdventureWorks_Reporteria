const express = require('express');
const { getSalesByProduct } = require('../services/salesReportService');
const { createPdfReport } = require('../services/reportService');
const { validateDateRange } = require('../utils/dateValidation');

const router = express.Router();

router.get('/ventas', async (req, res) => {
  try {
    const validation = validateDateRange(req.query.fechaInicio, req.query.fechaFin);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }
    const { fechaInicio, fechaFin } = validation;

    const rows = await getSalesByProduct(fechaInicio, fechaFin);
    res.json({
      filtros: { fechaInicio, fechaFin },
      cantidadRegistros: rows.length,
      datos: rows
    });
  } catch (error) {
    console.error('Error consultando ventas:', error);
    res.status(500).json({ error: 'No fue posible consultar las ventas. Revise la conexión y el esquema de AdventureWorks.' });
  }
});

router.get('/ventas/pdf', async (req, res) => {
  try {
    const validation = validateDateRange(req.query.fechaInicio, req.query.fechaFin);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }
    const { fechaInicio, fechaFin } = validation;

    const rows = await getSalesByProduct(fechaInicio, fechaFin);
    const report = await createPdfReport(rows, fechaInicio, fechaFin);
    res.download(report.outputPath, report.fileName);
  } catch (error) {
    console.error('Error generando PDF:', error);
    res.status(500).json({ error: 'No fue posible generar el PDF. Verifique que jsreport esté activo en el puerto 5488.' });
  }
});

module.exports = router;
