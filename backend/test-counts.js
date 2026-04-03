import dotenv from 'dotenv';
import { getPool } from './db/connection.js';

dotenv.config();

async function testCounts() {
  try {
    const pool = await getPool();
    
    // Test 1: Count with so.FDate (Order Date)
    const res1 = await pool.request().query(`
      SELECT COUNT(*) as cnt
      FROM k3sv.AIS20161019115614.dbo.SEOrder so 
      INNER JOIN k3sv.AIS20161019115614.dbo.SEOrderEntry soe ON so.FInterID = soe.FInterID 
      WHERE soe.FDate < GETDATE()
        AND so.FChangeMark = 0
        AND so.FCheckDate IS NOT NULL
        AND so.FCancellation = 0
        AND YEAR(so.FDate) = YEAR(GETDATE())
        AND MONTH(so.FDate) = MONTH(GETDATE())
        AND NOT EXISTS (
            SELECT 1 FROM k3sv.AIS20161019115614.dbo.ICStockBillEntry ibe 
            INNER JOIN k3sv.AIS20161019115614.dbo.ICStockBill ib ON ibe.FInterID = ib.FInterID 
            WHERE ib.FBillNo = so.FBillNo AND ib.FTranType = 21 AND ib.FStatus = 1
        )
    `);
    
    // Test 2: Count with soe.FDate (Delivery Date)
    const res2 = await pool.request().query(`
      SELECT COUNT(*) as cnt
      FROM k3sv.AIS20161019115614.dbo.SEOrder so 
      INNER JOIN k3sv.AIS20161019115614.dbo.SEOrderEntry soe ON so.FInterID = soe.FInterID 
      WHERE soe.FDate < GETDATE()
        AND so.FChangeMark = 0
        AND so.FCheckDate IS NOT NULL
        AND so.FCancellation = 0
        AND YEAR(soe.FDate) = YEAR(GETDATE())
        AND MONTH(soe.FDate) = MONTH(GETDATE())
        AND NOT EXISTS (
            SELECT 1 FROM k3sv.AIS20161019115614.dbo.ICStockBillEntry ibe 
            INNER JOIN k3sv.AIS20161019115614.dbo.ICStockBill ib ON ibe.FInterID = ib.FInterID 
            WHERE ib.FBillNo = so.FBillNo AND ib.FTranType = 21 AND ib.FStatus = 1
        )
    `);

    // Test 3: Count without date restrictions
    const res3 = await pool.request().query(`
      SELECT COUNT(*) as cnt
      FROM k3sv.AIS20161019115614.dbo.SEOrder so 
      INNER JOIN k3sv.AIS20161019115614.dbo.SEOrderEntry soe ON so.FInterID = soe.FInterID 
      WHERE soe.FDate < GETDATE()
        AND so.FChangeMark = 0
        AND so.FCheckDate IS NOT NULL
        AND so.FCancellation = 0
        AND NOT EXISTS (
            SELECT 1 FROM k3sv.AIS20161019115614.dbo.ICStockBillEntry ibe 
            INNER JOIN k3sv.AIS20161019115614.dbo.ICStockBill ib ON ibe.FInterID = ib.FInterID 
            WHERE ib.FBillNo = so.FBillNo AND ib.FTranType = 21 AND ib.FStatus = 1
        )
    `);

    console.log('Count with so.FDate (Order Date this month):', res1.recordset[0].cnt);
    console.log('Count with soe.FDate (Delivery Date this month):', res2.recordset[0].cnt);
    console.log('Count with NO date restriction (All Overdue):', res3.recordset[0].cnt);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

testCounts();
