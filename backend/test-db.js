import dotenv from 'dotenv';
dotenv.config();

import { getPool, closePool } from './db/connection.js';

async function testConnection() {
  console.log('🔄 开始验证 SQL Server 连接...');
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT @@VERSION as version');
    console.log('✅ 连接成功！');
    console.log('=============================================');
    console.log('📦 数据库版本信息:');
    console.log(result.recordset[0].version);
    console.log('=============================================');
  } catch (error) {
    console.log('❌ 连接失败，请检查以下错误信息:');
    console.error(error);
  } finally {
    await closePool();
    process.exit(0);
  }
}

testConnection();
