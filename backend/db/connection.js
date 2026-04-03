import sql from 'mssql';
import { dbConfig } from '../config/database.js';

let pool = null;

export const getPool = async () => {
  if (!pool) {
    try {
      pool = await sql.connect(dbConfig);
      console.log('Successfully connected to SQL Server');
    } catch (err) {
      console.error('Database connection failed:', err);
      throw err;
    }
  }
  return pool;
};

export const closePool = async () => {
  if (pool) {
    await pool.close();
    pool = null;
    console.log('SQL Server connection closed');
  }
};
