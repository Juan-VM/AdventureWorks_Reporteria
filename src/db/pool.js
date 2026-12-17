const { config, trusted } = require('../config/database');
const sql = trusted ? require('mssql/msnodesqlv8') : require('mssql');

let pool;

async function getPool() {
  if (pool) return pool;
  pool = await sql.connect(config);
  return pool;
}

async function closePool() {
  if (pool) {
    await pool.close();
    pool = null;
  }
}

module.exports = { getPool, closePool, sql };
