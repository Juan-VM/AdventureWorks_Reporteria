require('dotenv').config();
const express = require('express');
const reportRoutes = require('./routes/reportRoutes');
const { getPool } = require('./db/pool');

const app = express();
app.use(express.json());
app.use('/api/reportes', reportRoutes);

app.get('/', (_req, res) => {
  res.type('html').send(`
    <h1>AdventureWorks - Reportería</h1>
    <p>API disponible.</p>
    <p>Ejemplo PDF: <code>/api/reportes/ventas/pdf?fechaInicio=2011-01-01&fechaFin=2011-12-31</code></p>
    <p>Ejemplo JSON: <code>/api/reportes/ventas?fechaInicio=2011-01-01&fechaFin=2011-12-31</code></p>
  `);
});

const port = Number(process.env.PORT || 3000);

async function start() {
  try {
    await getPool();
    console.log('Conexión con SQL Server establecida.');
    app.listen(port, () => console.log(`API disponible en http://localhost:${port}`));
  } catch (error) {
    console.error('No se pudo conectar a SQL Server:', error.message);
    process.exit(1);
  }
}

start();
