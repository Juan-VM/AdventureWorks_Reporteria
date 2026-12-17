require('dotenv').config();
const { getPool, closePool } = require('./db/pool');

(async () => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT DB_NAME() AS BaseDatos,
             COUNT(*) AS Productos
      FROM Production.Product;
    `);
    console.log('Conexión correcta:', result.recordset[0]);
  } catch (error) {
    console.error('Error de conexión:', error.message);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
})();
