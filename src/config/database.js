require('dotenv').config();

const trusted = process.env.DB_TRUSTED === 'true';
const rawServer = (process.env.DB_SERVER || 'localhost').replace(/\\\\/g, '\\');
const database = process.env.DB_DATABASE || 'AdventureWorks2019';
const encrypt = process.env.DB_ENCRYPT === 'true';
const trustServerCertificate = process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false';
const odbcDriver = process.env.DB_ODBC_DRIVER || 'ODBC Driver 17 for SQL Server';

const [serverHost, instanceName] = rawServer.includes('\\')
  ? rawServer.split('\\', 2)
  : [rawServer, undefined];

function buildTrustedConnectionString() {
  if (process.env.DB_CONNECTION_STRING) {
    return process.env.DB_CONNECTION_STRING;
  }
  const serverPart = !instanceName && process.env.DB_PORT
    ? `${serverHost},${process.env.DB_PORT}`
    : rawServer;

  return [
    `Driver={${odbcDriver}}`,
    `Server=${serverPart}`,
    `Database=${database}`,
    'Trusted_Connection=yes',
    `Encrypt=${encrypt ? 'yes' : 'no'}`,
    `TrustServerCertificate=${trustServerCertificate ? 'yes' : 'no'}`
  ].join(';') + ';';
}

const config = trusted
  ? {
      connectionString: buildTrustedConnectionString(),
      pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
      connectionTimeout: 15000,
      requestTimeout: 30000
    }
  : {
      server: serverHost,
      database,
      ...(!instanceName && process.env.DB_PORT ? { port: Number(process.env.DB_PORT) } : {}),
      user: process.env.DB_USER || undefined,
      password: process.env.DB_PASSWORD || undefined,
      options: {
        encrypt,
        trustServerCertificate,
        ...(instanceName ? { instanceName } : {})
      },
      pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
      connectionTimeout: 15000,
      requestTimeout: 30000
    };

module.exports = { config, trusted, buildTrustedConnectionString };
