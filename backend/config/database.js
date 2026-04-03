import dotenv from 'dotenv';
dotenv.config();

export const dbConfig = {
  server: process.env.DB_SERVER || 'localhost',
  port: parseInt(process.env.DB_PORT || '1433'),
  database: process.env.DB_NAME || 'master',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'yourStrong(!)Password',
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true', // true for Azure, false for local
    trustServerCertificate: true, // true for local dev
    enableArithAbort: true
  }
};
