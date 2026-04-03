import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { getPool } from './db/connection.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// 尝试连接数据库，以便在启动时检查配置是否正确
// 如果报错则不影响继续使用模拟数据（当前因为没有真实数据库可用）
getPool().catch(err => {
  console.log('SQL Server is not connected. API will continue to use mock data for now.');
});

// 模拟数据
const mockData = {
  kpiCards: [
    {
      id: 'avgGrossMargin',
      title: '平均毛利率',
      value: 23.5,
      unit: '%',
      trend: 'up',
      trendValue: 2.3,
      historical: [21.2, 22.1, 23.5],
      forecast: [24.1, 24.8],
      type: 'standard'
    },
    {
      id: 'deliveryRate',
      title: '交期达成率',
      value: 87.6,
      unit: '%',
      trend: 'up',
      trendValue: 1.5,
      abnormalOrders: 23,
      type: 'rate'
    },
    {
      id: 'receivables',
      title: '应收账款余额',
      value: 2856000,
      unit: '元',
      trend: 'down',
      trendValue: -5.2,
      aging: {
        thirty: 1500000,
        sixty: 800000,
        ninety: 556000
      },
      type: 'amount'
    },
    {
      id: 'netCashFlow',
      title: '未来30天净现金流',
      value: -125000,
      unit: '元',
      trend: 'down',
      trendValue: -15.3,
      confidenceInterval: [-180000, -70000],
      alert: true,
      type: 'amount'
    }
  ],
  
  cashFlowForecast: {
    timeline: ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周', '第8周', '第9周', '第10周', '第11周', '第12周'],
    receivables: [520000, 480000, 550000, 490000, 520000, 510000, 530000, 500000, 540000, 490000, 510000, 520000],
    payments: [580000, 520000, 610000, 540000, 590000, 570000, 600000, 560000, 620000, 550000, 580000, 600000],
    netFlow: [-60000, -40000, -60000, -50000, -70000, -60000, -70000, -60000, -80000, -60000, -70000, -80000]
  },
  
  customerMatrix: [
    { customerId: 'C001', name: '华为技术有限公司', orderAmount: 2850000, grossMargin: 28.5, orderCount: 45, deliveryRate: 95.2 },
    { customerId: 'C002', name: '比亚迪股份有限公司', orderAmount: 1980000, grossMargin: 25.3, orderCount: 38, deliveryRate: 88.7 },
    { customerId: 'C003', name: '宁德时代新能源', orderAmount: 1650000, grossMargin: 22.1, orderCount: 32, deliveryRate: 82.3 },
    { customerId: 'C004', name: '立讯精密工业', orderAmount: 1420000, grossMargin: 19.8, orderCount: 28, deliveryRate: 76.5 },
    { customerId: 'C005', name: '歌尔股份有限公司', orderAmount: 1280000, grossMargin: 18.2, orderCount: 25, deliveryRate: 71.2 },
    { customerId: 'C006', name: '蓝思科技股份有限公司', orderAmount: 1150000, grossMargin: 16.5, orderCount: 22, deliveryRate: 68.4 },
    { customerId: 'C007', name: '欣旺达电子股份', orderAmount: 980000, grossMargin: 15.8, orderCount: 19, deliveryRate: 65.2 },
    { customerId: 'C008', name: '欧菲光集团股份', orderAmount: 850000, grossMargin: 14.2, orderCount: 17, deliveryRate: 62.8 },
    { customerId: 'C009', name: '领益智造股份', orderAmount: 720000, grossMargin: 13.5, orderCount: 15, deliveryRate: 58.3 },
    { customerId: 'C010', name: '瑞声科技控股', orderAmount: 650000, grossMargin: 12.8, orderCount: 13, deliveryRate: 55.6 }
  ],
  
  orderStats: {
    // 订单总数与金额（口径：本月新建订单，so.FDate 属于本月；金额为不含税示例）
    totalOrders: 268,
    totalAmount: 2180000
  },
  
  orderFunnel: {
    stages: ['销售订单', 'MRP运算', '采购申请', '采购订单', '实际到货'],
    values: [12500000, 11800000, 10500000, 9800000, 8500000],
    conversionRates: [100, 94.4, 89.0, 93.3, 86.7]
  },
  
  overdueOrders: [
    { orderId: 'SO-2024-0012', customer: '华为技术', amount: 520000, overdueDays: 45, severity: 'high', status: '生产中' },
    { orderId: 'SO-2024-0038', customer: '比亚迪', amount: 380000, overdueDays: 32, severity: 'high', status: '采购延迟' },
    { orderId: 'SO-2024-0056', customer: '宁德时代', amount: 295000, overdueDays: 28, severity: 'medium', status: '质检中' },
    { orderId: 'SO-2024-0071', customer: '立讯精密', amount: 245000, overdueDays: 18, severity: 'medium', status: '生产中' },
    { orderId: 'SO-2024-0089', customer: '歌尔股份', amount: 198000, overdueDays: 12, severity: 'low', status: '待发货' }
  ],
  
  marginComparison: {
    summary: {
      orderMarginRate: 22.8,
      actualMarginRate: 21.3,
      deltaRate: -1.5,
      orderAmount: 2150000,
      actualAmount: 2080000,
      deltaAmount: -70000
    },
    trend: {
      months: ['1月', '2月', '3月', '4月', '5月', '6月'],
      orderRate: [23.5, 22.8, 22.6, 22.4, 22.1, 22.8],
      actualRate: [22.9, 22.0, 21.7, 21.5, 21.0, 21.3]
    },
    byCustomer: [
      { name: '华为技术', orderRate: 24.5, actualRate: 23.2, deltaRate: -1.3, orderAmount: 520000, actualAmount: 505000 },
      { name: '比亚迪', orderRate: 23.1, actualRate: 21.4, deltaRate: -1.7, orderAmount: 380000, actualAmount: 370000 },
      { name: '宁德时代', orderRate: 21.8, actualRate: 20.9, deltaRate: -0.9, orderAmount: 295000, actualAmount: 290000 },
      { name: '立讯精密', orderRate: 20.5, actualRate: 19.2, deltaRate: -1.3, orderAmount: 245000, actualAmount: 238000 },
      { name: '歌尔股份', orderRate: 19.2, actualRate: 18.0, deltaRate: -1.2, orderAmount: 198000, actualAmount: 193000 }
    ],
    byOrder: [
      { orderId: 'SO-2024-0012', orderRate: 24.0, actualRate: 22.6, deltaRate: -1.4, orderAmount: 185000, actualAmount: 181000 },
      { orderId: 'SO-2024-0038', orderRate: 23.0, actualRate: 20.8, deltaRate: -2.2, orderAmount: 245000, actualAmount: 238000 },
      { orderId: 'SO-2024-0056', orderRate: 22.1, actualRate: 21.2, deltaRate: -0.9, orderAmount: 168000, actualAmount: 166000 }
    ]
  },
  
  costDeviation: [
    { productId: 'P001', name: '锂电池模组A型', standardCost: 850, actualCost: 920, deviationRate: -8.2 },
    { productId: 'P002', name: '精密连接器B型', standardCost: 320, actualCost: 345, deviationRate: -7.8 },
    { productId: 'P003', name: '充电控制模块C', standardCost: 580, actualCost: 618, deviationRate: -6.6 },
    { productId: 'P004', name: '散热组件D型', standardCost: 165, actualCost: 175, deviationRate: -6.1 },
    { productId: 'P005', name: '传感器套件E', standardCost: 420, actualCost: 442, deviationRate: -5.2 }
  ],
  
  orderQuality: {
    marginTrend: {
      months: ['1月', '2月', '3月', '4月', '5月', '6月'],
      estimated: [21.5, 22.3, 21.8, 23.1, 22.8, 23.5],
      actual: [20.8, 21.9, 21.2, 22.5, 22.1, 22.8]
    },
    customerMarginRank: [
      { name: '华为技术', margin: 28.5, orderCount: 45 },
      { name: '比亚迪', margin: 25.3, orderCount: 38 },
      { name: '宁德时代', margin: 22.1, orderCount: 32 },
      { name: '立讯精密', margin: 19.8, orderCount: 28 },
      { name: '歌尔股份', margin: 18.2, orderCount: 25 }
    ],
    marginDistribution: [
      { range: '0-10%', count: 12 },
      { range: '10-15%', count: 28 },
      { range: '15-20%', count: 45 },
      { range: '20-25%', count: 38 },
      { range: '25-30%', count: 22 },
      { range: '>30%', count: 15 }
    ],
    deliveryTrend: {
      months: ['1月', '2月', '3月', '4月', '5月', '6月'],
      rate: [85.2, 86.1, 84.8, 87.5, 86.9, 87.6]
    },
    overdueReasons: [
      { reason: '原材料延迟', count: 45, percentage: 38 },
      { reason: '产能不足', count: 28, percentage: 24 },
      { reason: '质检不合格', count: 22, percentage: 19 },
      { reason: '客户变更', count: 15, percentage: 13 },
      { reason: '其他', count: 8, percentage: 6 }
    ],
    customerDeliveryMatrix: [
      { customer: '华为技术', jan: 95, feb: 93, mar: 96, apr: 94, may: 97, jun: 95 },
      { customer: '比亚迪', jan: 88, feb: 90, mar: 87, apr: 89, may: 88, jun: 89 },
      { customer: '宁德时代', jan: 82, feb: 80, mar: 83, apr: 81, may: 82, jun: 82 },
      { customer: '立讯精密', jan: 75, feb: 78, mar: 76, apr: 77, may: 75, jun: 77 },
      { customer: '歌尔股份', jan: 70, feb: 72, mar: 71, apr: 73, may: 70, jun: 71 }
    ]
  },
  
  financialPressure: {
    scenarios: {
      baseline: [-60000, -40000, -60000, -50000, -70000, -60000],
      optimistic: [-45000, -25000, -40000, -35000, -50000, -42000],
      pessimistic: [-85000, -65000, -90000, -75000, -100000, -85000]
    },
    months: ['1月', '2月', '3月', '4月', '5月', '6月'],
    orderPurchase: {
      months: ['1月', '2月', '3月', '4月', '5月', '6月'],
      orderAmount: [2100000, 1950000, 2250000, 2080000, 2150000, 2200000],
      purchaseAmount: [1850000, 1720000, 1980000, 1820000, 1890000, 1930000]
    },
    abnormalOrders: [
      { orderId: 'SO-2024-0092', type: '采购缺失', amount: 185000, status: '待处理' },
      { orderId: 'SO-2024-0105', type: '超采', amount: 125000, status: '已确认' }
    ],
    aging: {
      receivables: [
        { range: '0-30天', amount: 1500000, percentage: 52.5 },
        { range: '31-60天', amount: 800000, percentage: 28.0 },
        { range: '61-90天', amount: 400000, percentage: 14.0 },
        { range: '>90天', amount: 156000, percentage: 5.5 }
      ],
      payables: [
        { range: '0-30天', amount: 1200000, percentage: 48.0 },
        { range: '31-60天', amount: 750000, percentage: 30.0 },
        { range: '61-90天', amount: 400000, percentage: 16.0 },
        { range: '>90天', amount: 150000, percentage: 6.0 }
      ]
    },
    dsoRank: [
      { name: '歌尔股份', dso: 52 },
      { name: '立讯精密', dso: 48 },
      { name: '宁德时代', dso: 45 },
      { name: '比亚迪', dso: 42 },
      { name: '华为技术', dso: 38 }
    ]
  },
  
  costAnalysis: {
    productDeviation: [
      { product: '锂电池模组A型', standard: 850, actual: 920, deviation: -8.2 },
      { product: '精密连接器B型', standard: 320, actual: 345, deviation: -7.8 },
      { product: '充电控制模块C', standard: 580, actual: 618, deviation: -6.6 },
      { product: '散热组件D型', standard: 165, actual: 175, deviation: -6.1 },
      { product: '传感器套件E', standard: 420, actual: 442, deviation: -5.2 }
    ],
    deviationTrend: {
      months: ['1月', '2月', '3月', '4月', '5月', '6月'],
      rate: [-5.2, -5.8, -6.1, -6.5, -7.2, -7.5]
    },
    deviationReasons: [
      { reason: '材料成本上升', amount: 380000, percentage: 42 },
      { reason: '人工成本增加', amount: 250000, percentage: 28 },
      { reason: '制造费用上升', amount: 180000, percentage: 20 },
      { reason: '其他', amount: 90000, percentage: 10 }
    ],
    supplierImpact: [
      { supplier: '供应商A', cost: 520000, deviation: -9.2 },
      { supplier: '供应商B', cost: 380000, deviation: -7.5 },
      { supplier: '供应商C', cost: 295000, deviation: -6.8 },
      { supplier: '供应商D', cost: 245000, deviation: -5.5 },
      { supplier: '供应商E', cost: 198000, deviation: -4.2 }
    ]
  },
  
  alerts: [
    { id: 1, type: 'overdue', level: 'high', message: '逾期订单预警：5笔订单逾期超过30天', time: '2024-01-15 10:30' },
    { id: 2, type: 'cashflow', level: 'high', message: '资金缺口预警：未来30天净现金流为负', time: '2024-01-15 09:15' },
    { id: 3, type: 'cost', level: 'medium', message: '成本异常预警：锂电池模组A型成本偏差-8.2%', time: '2024-01-14 16:45' }
  ],
  
  customerDetail: {
    C001: {
      id: 'C001',
      name: '华为技术有限公司',
      contact: '张经理',
      phone: '138****1234',
      email: 'zhang@huawei.com',
      address: '深圳市龙岗区坂田华为基地',
      credit: 'AAA',
      totalOrders: 45,
      totalAmount: 2850000,
      avgMargin: 28.5,
      deliveryRate: 95.2,
      receivables: 520000,
      orders: [
        { orderId: 'SO-2024-0012', amount: 185000, margin: 26.5, status: '生产中', deliveryDate: '2024-02-15' },
        { orderId: 'SO-2024-0025', amount: 245000, margin: 29.2, status: '已完成', deliveryDate: '2024-01-10' },
        { orderId: 'SO-2024-0038', amount: 320000, margin: 27.8, status: '待发货', deliveryDate: '2024-01-20' }
      ],
      deliveryHistory: [
        { month: '1月', rate: 95 },
        { month: '2月', rate: 93 },
        { month: '3月', rate: 96 },
        { month: '4月', rate: 94 },
        { month: '5月', rate: 97 },
        { month: '6月', rate: 95 }
      ]
    }
  }
};

// API 端点
app.get('/api/kpi', (req, res) => {
  res.json(mockData.kpiCards);
});

app.get('/api/cash-flow-forecast', (req, res) => {
  res.json(mockData.cashFlowForecast);
});

app.get('/api/customer-matrix', (req, res) => {
  res.json(mockData.customerMatrix);
});

app.get('/api/order-funnel', (req, res) => {
  res.json(mockData.orderFunnel);
});

app.get('/api/overdue-orders', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT 
           so.FBillNo AS orderId, 
           cust.FName AS customer, 
           soe.FAmount AS amount, 
           DATEDIFF(DAY, soe.FDate, GETDATE()) AS overdueDays, 
           CASE 
               WHEN DATEDIFF(DAY, soe.FDate, GETDATE()) > 30 THEN 'high' 
               WHEN DATEDIFF(DAY, soe.FDate, GETDATE()) > 15 THEN 'medium' 
               ELSE 'low' 
           END AS severity,
           '逾期未发' AS status
       FROM k3sv.AIS20161019115614.dbo.SEOrder so 
       INNER JOIN k3sv.AIS20161019115614.dbo.SEOrderEntry soe ON so.FInterID = soe.FInterID 
       LEFT JOIN k3sv.AIS20161019115614.dbo.t_Organization cust ON so.FCustID = cust.FItemID 
       WHERE soe.FDate < GETDATE()                   -- 计划交货日期已过 
         AND so.FChangeMark = 0                      -- 变更状态为0 
         AND so.FCheckDate IS NOT NULL               -- 已审核 
         AND so.FCancellation = 0                    -- 未作废 
         -- 新增：判断订单日期为当月
         AND YEAR(soe.FDate) = YEAR(GETDATE())
         AND MONTH(soe.FDate) = MONTH(GETDATE())
         AND NOT EXISTS (                            -- 排除已交货的 
             SELECT 1 
             FROM k3sv.AIS20161019115614.dbo.ICStockBillEntry ibe 
             INNER JOIN k3sv.AIS20161019115614.dbo.ICStockBill ib ON ibe.FInterID = ib.FInterID 
             WHERE ib.FBillNo = so.FBillNo -- 关联销售订单分录 
               AND ib.FTranType = 21                  -- 销售出库（发货） 
               AND ib.FStatus = 1                     -- 已审核 
         ) 
       ORDER BY so.FBillNo, soe.FEntryId
    `);
    
    res.json(result.recordset);
  } catch (error) {
    console.error('Error fetching overdue orders:', error);
    // 如果数据库查询失败，回退到使用模拟数据，保证前端不白屏
    res.json(mockData.overdueOrders);
  }
});

app.get('/api/cost-deviation', (req, res) => {
  res.json(mockData.costDeviation);
});

app.get('/api/order-quality', (req, res) => {
  res.json(mockData.orderQuality);
});

// ============================================================
// 接单毛利 API - 按合同创建月统计
// 来源：t_RPContractEntry.FGrossprofit（合同分录毛利率）
// ============================================================
app.get('/api/order-margin', async (req, res) => {
  const { months, startDate, endDate } = req.query;
  const toYmd = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const now = new Date();
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else if (months) {
    const m = parseInt(months, 10) || 1;
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth() - (m - 1), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }
  const startStr = `${toYmd(start)} 00:00:00`;
  const endStr = `${toYmd(end)} 23:59:59`;
  
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT
        CONVERT(varchar(7), aa.FCheckDate, 120) AS ym,
        SUM(bb.FAmountIncludeTax) AS amount,
        SUM(bb.FAmountIncludeTax * bb.FGrossprofit / 100.0) / NULLIF(SUM(bb.FAmountIncludeTax), 0) AS weightedMargin
      FROM k3sv.AIS20161019115614.dbo.t_RPContract aa
      LEFT JOIN k3sv.AIS20161019115614.dbo.t_RPContractEntry bb ON aa.FContractID = bb.FContractID
      WHERE aa.FCheckDate IS NOT NULL 
        AND aa.FCheckDate BETWEEN '${startStr}' AND '${endStr}'
      GROUP BY CONVERT(varchar(7), aa.FCheckDate, 120)
      ORDER BY ym
    `);
    
    const rows = result.recordset || [];
    const totalAmount = rows.reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const weightedAvgMargin = rows.reduce((s, r) => s + (Number(r.weightedMargin) || 0) * (Number(r.amount) || 0), 0) / (totalAmount || 1);
    
    res.json({
      summary: {
        marginRate: Number((weightedAvgMargin * 100).toFixed(2)),
        totalAmount: Number(totalAmount.toFixed(2))
      },
      trend: {
        months: rows.map(r => r.ym),
        marginRates: rows.map(r => Number(((Number(r.weightedMargin) || 0) * 100).toFixed(2)))
      }
    });
  } catch (error) {
    console.error('Error fetching order margin:', error);
    res.json({
      summary: { marginRate: 22.5, totalAmount: 2150000 },
      trend: { months: ['1月','2月','3月','4月','5月','6月'], marginRates: [22.1, 22.5, 22.3, 22.8, 22.6, 22.5] }
    });
  }
});

// ============================================================
// 实际毛利 API - 按开票月统计
// 来源：ICSale 销售发票 关联 ICStockBill 出库单成本
// ============================================================
app.get('/api/actual-margin', async (req, res) => {
  const { months, startDate, endDate } = req.query;
  const toYmd = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const now = new Date();
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else if (months) {
    const m = parseInt(months, 10) || 1;
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth() - (m - 1), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }
  const startStr = `${toYmd(start)} 00:00:00`;
  const endStr = `${toYmd(end)} 23:59:59`;
  
  try {
    const pool = await getPool();
    
    // 单独查询开票总金额（所有发票，不依赖合同关联）
    const invoiceResult = await pool.request().query(`
      SELECT
        CONVERT(varchar(7), a.FDate, 120) AS ym,
        SUM(b.FStdAmountIncludeTax/10000.0) AS salesAmt,
        SUM(b.FStdAmount/10000.0) AS noTaxAmt
      FROM k3sv.AIS20161019115614.dbo.ICSale a
      INNER JOIN k3sv.AIS20161019115614.dbo.ICSaleEntry b ON a.FInterID = b.FInterID
      WHERE a.FDate IS NOT NULL 
        AND a.FDate BETWEEN '${startStr}' AND '${endStr}'
        AND a.FStatus = 1
      GROUP BY CONVERT(varchar(7), a.FDate, 120)
      ORDER BY ym
    `);
    
    // 获取销售发票数据及其关联的出库成本（按用户SQL逻辑，用于计算实际毛利）
    const result = await pool.request().query(`
      SELECT
        ym,
        SUM(noTaxAmt) AS noTaxAmt,
        SUM(salesAmt) AS salesAmt,
        SUM(costAmt) AS costAmt,
        SUM(noTaxAmt - costAmt) AS actualProfit,
        SUM(contractAmount * orderRate) / NULLIF(SUM(contractAmount), 0) / 100.0 AS weightedOrderRate,
        SUM(contractAmount) AS totalContractAmount
      FROM (
        SELECT
          CONVERT(varchar(7), a.FDate, 120) AS ym,
          b.FEntryID,
          b.FStdAmount / 10000.0 AS noTaxAmt,
          b.FStdAmountIncludeTax / 10000.0 AS salesAmt,
          ISNULL(c.FAmount / 10000.0, 0) AS costAmt,
          ISNULL(f.FAmountIncludeTax, 0) / 10000.0 AS contractAmount,
          ISNULL(f.FGrossprofit, 0) AS orderRate
        FROM k3sv.AIS20161019115614.dbo.ICSale a
        INNER JOIN k3sv.AIS20161019115614.dbo.ICSaleEntry b ON a.FInterID = b.FInterID
        LEFT JOIN k3sv.AIS20161019115614.dbo.ICStockBillEntry c 
          ON b.FSourceInterID = c.FInterID AND b.FSourceEntryID = c.FEntryID AND c.FItemID = b.FItemID
        LEFT JOIN k3sv.AIS20161019115614.dbo.SEOutStockEntry d 
          ON c.FSourceInterID = d.FInterID AND c.FSourceEntryID = d.FEntryID
        LEFT JOIN k3sv.AIS20161019115614.dbo.SEOrderEntry e 
          ON d.FSourceInterID = e.FInterID AND d.FSourceEntryID = e.FEntryID
        LEFT JOIN k3sv.AIS20161019115614.dbo.t_rpContractEntry f 
          ON e.FSourceInterID = f.FContractID AND e.FSourceEntryID = f.FEntryID
        WHERE a.FDate IS NOT NULL 
          AND a.FDate BETWEEN '${startStr}' AND '${endStr}'
          AND a.FStatus = 1
      ) t
      GROUP BY ym
      ORDER BY ym
    `);
    
    const rows = result.recordset || [];
    const invoiceRows = invoiceResult.recordset || [];
    
    // 使用独立查询的开票数据（所有发票）
    const invoiceSalesSum = invoiceRows.reduce((s, r) => s + (Number(r.salesAmt) || 0), 0);
    const invoiceNoTaxSum = invoiceRows.reduce((s, r) => s + (Number(r.noTaxAmt) || 0), 0);
    
    // 使用关联合同查询的数据计算毛利（仅有关联合同的发票）
    const noTaxSum = rows.reduce((s, r) => s + (Number(r.noTaxAmt) || 0), 0);
    const salesSum = rows.reduce((s, r) => s + (Number(r.salesAmt) || 0), 0);
    const actualProfitSum = rows.reduce((s, r) => s + (Number(r.actualProfit) || 0), 0);
    const actualRate = noTaxSum ? actualProfitSum / noTaxSum : 0;
    const orderRateSum = rows.reduce((s, r) => s + (Number(r.weightedOrderRate) || 0) * (Number(r.totalContractAmount) || 0), 0);
    const contractAmountSum = rows.reduce((s, r) => s + (Number(r.totalContractAmount) || 0), 0);
    const weightedOrderRate = contractAmountSum ? orderRateSum / contractAmountSum : 0;
    
    // 合并月度趋势数据：使用独立查询的开票金额
    const mergedMonths = [...new Set([...rows.map(r => r.ym), ...invoiceRows.map(r => r.ym)])].sort();
    const invoiceAmountMap = new Map(invoiceRows.map(r => [r.ym, Number(r.salesAmt) || 0]));
    
    res.json({
      summary: {
        actualMarginRate: Number((actualRate * 100).toFixed(2)),
        orderMarginRate: Number((weightedOrderRate * 100).toFixed(2)),
        deltaRate: Number(((actualRate - weightedOrderRate) * 100).toFixed(2)),
        totalAmount: Number((invoiceNoTaxSum * 10000).toFixed(0)),  // 使用独立查询的不含税金额
        invoiceAmount: Number((invoiceSalesSum * 10000).toFixed(0))  // 使用独立查询的含税金额（所有发票）
      },
      trend: {
        months: mergedMonths,
        actualRates: mergedMonths.map(ym => {
          const row = rows.find(r => r.ym === ym);
          if (!row) return 0;
          const amt = Number(row.noTaxAmt) || 0;
          const profit = Number(row.actualProfit) || 0;
          return amt ? Number(((profit / amt) * 100).toFixed(2)) : 0;
        }),
        orderRates: mergedMonths.map(ym => {
          const row = rows.find(r => r.ym === ym);
          return row ? Number(((Number(row.weightedOrderRate) || 0) * 100).toFixed(2)) : 0;
        }),
        invoiceAmounts: mergedMonths.map(ym => invoiceAmountMap.get(ym) || 0)  // 使用独立查询的开票金额
      }
    });
  } catch (error) {
    console.error('Error fetching actual margin:', error);
    res.json({
      summary: { 
        actualMarginRate: 21.3, 
        orderMarginRate: 22.5,
        deltaRate: -1.2,
        totalAmount: 2080000,
        invoiceAmount: 2450000
      },
      trend: { 
        months: ['1月','2月','3月','4月','5月','6月'], 
        actualRates: [20.8, 21.2, 21.0, 21.5, 21.8, 21.3],
        orderRates: [22.1, 22.5, 22.3, 22.8, 22.6, 22.5],
        invoiceAmounts: [210, 195, 225, 208, 215, 220]
      }
    });
  }
});

// ============================================================
// 毛利对比 API - 返回接单毛利和实际毛利的对比数据
// ============================================================
app.get('/api/margin-comparison', async (req, res) => {
  const { months, startDate, endDate } = req.query;
  const toYmd = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const now = new Date();
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else if (months) {
    const m = parseInt(months, 10) || 1;
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth() - (m - 1), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }
  const startStr = `${toYmd(start)} 00:00:00`;
  const endStr = `${toYmd(end)} 23:59:59`;
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT
        CONVERT(varchar(7), aa.FCheckDate, 120) AS ym,
        SUM(inv_agg.noTaxAmt) AS noTaxAmt,
        SUM(inv_agg.salesAmt) AS salesAmt,
        SUM(inv_agg.actualProfit) AS actualProfit,
        SUM(inv_agg.orderRateWeighted) / NULLIF(SUM(inv_agg.noTaxAmt),0) AS orderRateW
      FROM k3sv.AIS20161019115614.dbo.t_RPContract aa
      LEFT JOIN (
        SELECT
          e2.FBillNo AS orderNo,
          CONVERT(varchar(7), a.FDate, 120) AS invMonth,
          SUM(b.FStdAmountIncludeTax/10000.0) AS salesAmt,
          SUM(b.FStdAmount/10000.0) AS noTaxAmt,
          SUM(c.FAmount/10000.0) AS costAmt,
          SUM((b.FStdAmount - c.FAmount)/10000.0) AS actualProfit,
          SUM(f.FAmountIncludeTax * f.FGrossprofit)/NULLIF(SUM(f.FAmountIncludeTax),0)/100.0 AS orderRate
        FROM k3sv.AIS20161019115614.dbo.ICSale a
        LEFT JOIN k3sv.AIS20161019115614.dbo.ICSaleEntry b ON a.FInterID = b.FInterID
        LEFT JOIN k3sv.AIS20161019115614.dbo.ICStockBillEntry c ON b.FSourceInterID = c.FInterID AND b.FSourceEntryID = c.FEntryID AND c.FItemID = b.FItemID
        LEFT JOIN k3sv.AIS20161019115614.dbo.SEOutStockEntry d ON c.FSourceInterID = d.FInterID AND c.FSourceEntryID = d.FEntryID
        LEFT JOIN k3sv.AIS20161019115614.dbo.SEOrderEntry e ON d.FSourceInterID = e.FInterID AND d.FSourceEntryID = e.FEntryID
        LEFT JOIN k3sv.AIS20161019115614.dbo.SEOrder e2 ON e.FInterID = e2.FInterID
        LEFT JOIN k3sv.AIS20161019115614.dbo.t_rpContractEntry f ON e.FSourceInterID = f.FContractID AND e.FSourceEntryID = f.FEntryID
        GROUP BY e2.FBillNo, CONVERT(varchar(7), a.FDate, 120)
      ) inv_agg ON aa.FContractNo = inv_agg.orderNo
      WHERE aa.FCheckDate IS NOT NULL AND aa.FCheckDate BETWEEN '${startStr}' AND '${endStr}'
      GROUP BY CONVERT(varchar(7), aa.FCheckDate, 120)
      ORDER BY ym
    `);
    const rows = result.recordset || [];
    const monthsArr = rows.map(r => r.ym);
    const noTaxSum = rows.reduce((s, r) => s + (Number(r.noTaxAmt) || 0), 0);
    const actualProfitSum = rows.reduce((s, r) => s + (Number(r.actualProfit) || 0), 0);
    const weightedOrderRate = rows.reduce((s, r) => s + ((Number(r.orderRateW) || 0) * (Number(r.noTaxAmt) || 0)), 0) / (noTaxSum || 1);
    const actualRate = (noTaxSum ? actualProfitSum / noTaxSum : 0);
    const orderRateSeries = rows.map(r => Number(r.orderRateW) || 0);
    const actualRateSeries = rows.map(r => {
      const amt = Number(r.noTaxAmt) || 0;
      const pr = Number(r.actualProfit) || 0;
      return amt ? pr / amt : 0;
    });
    res.json({
      summary: {
        orderMarginRate: Number((weightedOrderRate * 100).toFixed(2)),
        actualMarginRate: Number((actualRate * 100).toFixed(2)),
        deltaRate: Number(((actualRate - weightedOrderRate) * 100).toFixed(2)),
        orderAmount: Number(noTaxSum.toFixed(2)),
        actualAmount: Number(rows.reduce((s, r) => s + (Number(r.salesAmt) || 0), 0).toFixed(2)),
        deltaAmount: Number((actualProfitSum - weightedOrderRate * noTaxSum).toFixed(2))
      },
      trend: {
        months: monthsArr,
        orderRate: orderRateSeries.map(v => Number((v * 100).toFixed(2))),
        actualRate: actualRateSeries.map(v => Number((v * 100).toFixed(2)))
      }
    });
  } catch (e) {
    res.json(mockData.marginComparison);
  }
});

app.get('/api/financial-pressure', async (req, res) => {
  const { months = 6, startDate, endDate } = req.query;
  const toYmd = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const now = new Date();
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else {
    const m = parseInt(months, 10) || 6;
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth() - (m - 1), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }
  const startStr = `${toYmd(start)} 00:00:00`;
  const endStr = `${toYmd(end)} 23:59:59`;

  try {
    const pool = await getPool();

    // 应收账款账龄分析（以发票日期 → 今天的天数作为账龄代理）
    let arAging = [];
    try {
      const arResult = await pool.request().query(`
        SELECT
          CASE
            WHEN DATEDIFF(day, a.FDate, GETDATE()) <= 30 THEN '0-30天'
            WHEN DATEDIFF(day, a.FDate, GETDATE()) <= 60 THEN '31-60天'
            WHEN DATEDIFF(day, a.FDate, GETDATE()) <= 90 THEN '61-90天'
            ELSE '>90天'
          END AS range,
          COUNT(DISTINCT a.FInterID) AS invoiceCount,
          SUM(b.FStdAmountIncludeTax) AS amount
        FROM k3sv.AIS20161019115614.dbo.ICSale a
        INNER JOIN k3sv.AIS20161019115614.dbo.ICSaleEntry b ON a.FInterID = b.FInterID
        WHERE a.FStatus = 1
          AND a.FDate >= DATEADD(year, -1, GETDATE())
          AND a.FDate <= GETDATE()
        GROUP BY
          CASE
            WHEN DATEDIFF(day, a.FDate, GETDATE()) <= 30 THEN '0-30天'
            WHEN DATEDIFF(day, a.FDate, GETDATE()) <= 60 THEN '31-60天'
            WHEN DATEDIFF(day, a.FDate, GETDATE()) <= 90 THEN '61-90天'
            ELSE '>90天'
          END
      `);
      const orderMap = { '0-30天': 0, '31-60天': 1, '61-90天': 2, '>90天': 3 };
      const raw = arResult.recordset || [];
      arAging = [
        { range: '0-30天', amount: 0, percentage: 0 },
        { range: '31-60天', amount: 0, percentage: 0 },
        { range: '61-90天', amount: 0, percentage: 0 },
        { range: '>90天', amount: 0, percentage: 0 }
      ];
      raw.forEach(r => {
        const idx = orderMap[r.range];
        if (idx !== undefined) arAging[idx].amount = Number(r.amount) || 0;
      });
      const totalAR = arAging.reduce((s, r) => s + r.amount, 0);
      if (totalAR > 0) arAging.forEach(r => { r.percentage = parseFloat((r.amount / totalAR * 100).toFixed(1)); });
      console.log(`[financial-pressure] AR aging total: ${totalAR}`);
    } catch (e) {
      console.error('[financial-pressure] AR aging failed:', e.message);
      arAging = mockData.financialPressure.aging.receivables;
    }

    // 客户DSO排行（发票未回款天数）
    let dsoRank = [];
    const custFields = ['FCustomer', 'FCorpID', 'FCustID', 'FCustomerID'];
    for (const field of custFields) {
      try {
        const dsoResult = await pool.request().query(`
          SELECT TOP 10
            ISNULL(cust.FName, '未知客户') AS name,
            CAST(AVG(CAST(DATEDIFF(day, a.FDate, GETDATE()) AS float)) AS decimal(10,1)) AS dso,
            COUNT(DISTINCT a.FInterID) AS invoiceCount,
            SUM(b.FStdAmountIncludeTax) AS totalAmount
          FROM k3sv.AIS20161019115614.dbo.ICSale a
          INNER JOIN k3sv.AIS20161019115614.dbo.ICSaleEntry b ON a.FInterID = b.FInterID
          LEFT JOIN k3sv.AIS20161019115614.dbo.t_Organization cust ON a.${field} = cust.FItemID
          WHERE a.FStatus = 1 AND a.FDate >= DATEADD(month, -12, GETDATE())
          GROUP BY cust.FName, a.${field}
          ORDER BY dso DESC
        `);
        dsoRank = (dsoResult.recordset || []).map(r => ({
          name: r.name, dso: Number(r.dso) || 0,
          invoiceCount: Number(r.invoiceCount) || 0,
          totalAmount: Number(r.totalAmount) || 0
        }));
        console.log(`[financial-pressure] DSO via ${field}: ${dsoRank.length} rows`);
        break;
      } catch (e) {
        console.error(`[financial-pressure] DSO with ${field} failed:`, e.message);
      }
    }
    if (!dsoRank.length) dsoRank = mockData.financialPressure.dsoRank;

    // 月度开票金额 vs 合同订单金额对比（最近6个月）
    let monthsArr = [], invoiceAmounts = [], orderAmounts = [];
    try {
      const trendStart = toYmd(new Date(now.getFullYear(), now.getMonth() - 5, 1));
      const invTrend = await pool.request().query(`
        SELECT CONVERT(varchar(7), a.FDate, 120) AS month,
          SUM(b.FStdAmountIncludeTax) AS invoiceAmount
        FROM k3sv.AIS20161019115614.dbo.ICSale a
        INNER JOIN k3sv.AIS20161019115614.dbo.ICSaleEntry b ON a.FInterID = b.FInterID
        WHERE a.FDate >= '${trendStart} 00:00:00' AND a.FDate <= '${toYmd(end)} 23:59:59' AND a.FStatus = 1
        GROUP BY CONVERT(varchar(7), a.FDate, 120) ORDER BY month
      `);
      const ordTrend = await pool.request().query(`
        SELECT CONVERT(varchar(7), aa.FCheckDate, 120) AS month,
          SUM(bb.FAmountIncludeTax) AS orderAmount
        FROM k3sv.AIS20161019115614.dbo.t_RPContract aa
        LEFT JOIN k3sv.AIS20161019115614.dbo.t_RPContractEntry bb ON aa.FContractID = bb.FContractID
        WHERE aa.FCheckDate >= '${trendStart} 00:00:00' AND aa.FCheckDate <= '${toYmd(end)} 23:59:59'
          AND aa.FCheckDate IS NOT NULL
        GROUP BY CONVERT(varchar(7), aa.FCheckDate, 120) ORDER BY month
      `);
      const allMonths = [...new Set([
        ...invTrend.recordset.map(r => r.month),
        ...ordTrend.recordset.map(r => r.month)
      ])].sort();
      const invMap = new Map(invTrend.recordset.map(r => [r.month, Number(r.invoiceAmount) || 0]));
      const ordMap = new Map(ordTrend.recordset.map(r => [r.month, Number(r.orderAmount) || 0]));
      monthsArr = allMonths;
      invoiceAmounts = allMonths.map(m => invMap.get(m) || 0);
      orderAmounts = allMonths.map(m => ordMap.get(m) || 0);
      console.log(`[financial-pressure] trend months: ${monthsArr.length}`);
    } catch (e) {
      console.error('[financial-pressure] trend failed:', e.message);
      monthsArr = mockData.financialPressure.orderPurchase.months;
      invoiceAmounts = mockData.financialPressure.orderPurchase.orderAmount;
      orderAmounts = mockData.financialPressure.orderPurchase.purchaseAmount;
    }

    res.json({
      months: monthsArr,
      scenarios: mockData.financialPressure.scenarios,  // 现金流预测暂用mock
      orderPurchase: {
        months: monthsArr,
        orderAmount: orderAmounts,
        purchaseAmount: invoiceAmounts  // 用开票金额代替采购金额（实际采购表待接入）
      },
      abnormalOrders: mockData.financialPressure.abnormalOrders,
      aging: {
        receivables: arAging,
        payables: mockData.financialPressure.aging.payables  // AP暂用mock（需接入采购发票表）
      },
      dsoRank
    });
  } catch (error) {
    console.error('Error in financial-pressure:', error);
    res.json(mockData.financialPressure);
  }
});

app.get('/api/cost-analysis', async (req, res) => {
  const { months, startDate, endDate } = req.query;
  const toYmd = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const now = new Date();
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else if (months) {
    const m = parseInt(months, 10) || 3;
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth() - (m - 1), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }
  const startStr = `${toYmd(start)} 00:00:00`;
  const endStr = `${toYmd(end)} 23:59:59`;
  const trendStartStr = `${toYmd(new Date(start.getFullYear(), start.getMonth() - 2, 1))} 00:00:00`;

  try {
    const pool = await getPool();

    // 月度成本趋势
    let costTrend = [];
    try {
      const trendResult = await pool.request().query(`
        SELECT
          CONVERT(varchar(7), a.FDate, 120) AS month,
          SUM(b.FStdAmount/10000.0) AS noTaxRevenue,
          SUM(ISNULL(c.FAmount, 0)/10000.0) AS costAmount,
          SUM((b.FStdAmount - ISNULL(c.FAmount, 0))/10000.0) AS grossProfit,
          CASE WHEN SUM(b.FStdAmount) > 0
            THEN (SUM(b.FStdAmount - ISNULL(c.FAmount, 0)) / SUM(b.FStdAmount)) * 100
            ELSE 0
          END AS grossMarginRate
        FROM k3sv.AIS20161019115614.dbo.ICSale a
        INNER JOIN k3sv.AIS20161019115614.dbo.ICSaleEntry b ON a.FInterID = b.FInterID
        LEFT JOIN k3sv.AIS20161019115614.dbo.ICStockBillEntry c 
          ON b.FSourceInterID = c.FInterID AND b.FSourceEntryID = c.FEntryID AND c.FItemID = b.FItemID
        WHERE a.FDate IS NOT NULL
          AND a.FDate >= '${trendStartStr}' AND a.FDate <= '${endStr}'
          AND a.FStatus = 1
        GROUP BY CONVERT(varchar(7), a.FDate, 120)
        ORDER BY month
      `);
      costTrend = (trendResult.recordset || []).map(r => ({
        month: r.month,
        noTaxRevenue: Number(r.noTaxRevenue) || 0,
        costAmount: Number(r.costAmount) || 0,
        grossProfit: Number(r.grossProfit) || 0,
        grossMarginRate: Number(r.grossMarginRate) || 0
      }));
      console.log(`[cost-analysis] trend: ${costTrend.length} months`);
    } catch (e) {
      console.error('[cost-analysis] trend failed:', e.message);
    }

    // 产品成本分析（尝试多个产品表名）
    let productDeviation = [];
    const itemTables = ['t_ICItem', 'BD_Material', 'ICInventory'];
    for (const tbl of itemTables) {
      try {
        const prodResult = await pool.request().query(`
          SELECT TOP 20
            b.FItemID,
            ISNULL(item.FName, '物料' + CAST(b.FItemID AS varchar)) AS product,
            SUM(b.FStdAmount/10000.0) AS noTaxRevenue,
            SUM(ISNULL(c.FAmount, 0)/10000.0) AS costAmount,
            SUM((b.FStdAmount - ISNULL(c.FAmount, 0))/10000.0) AS grossProfit,
            CASE WHEN SUM(b.FStdAmount) > 0
              THEN (SUM(b.FStdAmount - ISNULL(c.FAmount, 0)) / SUM(b.FStdAmount)) * 100
              ELSE 0
            END AS grossMarginRate
          FROM k3sv.AIS20161019115614.dbo.ICSale a
          INNER JOIN k3sv.AIS20161019115614.dbo.ICSaleEntry b ON a.FInterID = b.FInterID
          LEFT JOIN k3sv.AIS20161019115614.dbo.ICStockBillEntry c 
            ON b.FSourceInterID = c.FInterID AND b.FSourceEntryID = c.FEntryID AND c.FItemID = b.FItemID
          LEFT JOIN k3sv.AIS20161019115614.dbo.${tbl} item ON b.FItemID = item.FItemID
          WHERE a.FDate IS NOT NULL
            AND a.FDate BETWEEN '${startStr}' AND '${endStr}'
            AND a.FStatus = 1
          GROUP BY b.FItemID, item.FName
          ORDER BY costAmount DESC
        `);
        productDeviation = (prodResult.recordset || []).map(r => ({
          product: r.product,
          noTaxRevenue: Number(r.noTaxRevenue) || 0,
          costAmount: Number(r.costAmount) || 0,
          grossProfit: Number(r.grossProfit) || 0,
          grossMarginRate: parseFloat((Number(r.grossMarginRate) || 0).toFixed(2))
        }));
        console.log(`[cost-analysis] products via ${tbl}: ${productDeviation.length} rows`);
        break;
      } catch (e) {
        console.error(`[cost-analysis] product with ${tbl} failed:`, e.message);
      }
    }

    // 客户毛利排行
    let customerMargin = [];
    const custFields = ['FCustomer', 'FCorpID', 'FCustID', 'FCustomerID'];
    for (const field of custFields) {
      try {
        const custResult = await pool.request().query(`
          SELECT TOP 10
            ISNULL(cust.FName, '未知客户') AS customer,
            SUM(b.FStdAmount/10000.0) AS noTaxRevenue,
            SUM(ISNULL(c.FAmount, 0)/10000.0) AS costAmount,
            SUM((b.FStdAmount - ISNULL(c.FAmount, 0))/10000.0) AS grossProfit,
            CASE WHEN SUM(b.FStdAmount) > 0
              THEN (SUM(b.FStdAmount - ISNULL(c.FAmount, 0)) / SUM(b.FStdAmount)) * 100
              ELSE 0
            END AS grossMarginRate
          FROM k3sv.AIS20161019115614.dbo.ICSale a
          INNER JOIN k3sv.AIS20161019115614.dbo.ICSaleEntry b ON a.FInterID = b.FInterID
          LEFT JOIN k3sv.AIS20161019115614.dbo.ICStockBillEntry c 
            ON b.FSourceInterID = c.FInterID AND b.FSourceEntryID = c.FEntryID AND c.FItemID = b.FItemID
          LEFT JOIN k3sv.AIS20161019115614.dbo.t_Organization cust ON a.${field} = cust.FItemID
          WHERE a.FDate IS NOT NULL
            AND a.FDate BETWEEN '${startStr}' AND '${endStr}'
            AND a.FStatus = 1
          GROUP BY cust.FName, a.${field}
          ORDER BY grossMarginRate DESC
        `);
        customerMargin = (custResult.recordset || []).map(r => ({
          customer: r.customer,
          noTaxRevenue: Number(r.noTaxRevenue) || 0,
          costAmount: Number(r.costAmount) || 0,
          grossProfit: Number(r.grossProfit) || 0,
          grossMarginRate: parseFloat((Number(r.grossMarginRate) || 0).toFixed(2))
        }));
        console.log(`[cost-analysis] customers via ${field}: ${customerMargin.length} rows`);
        break;
      } catch (e) {
        console.error(`[cost-analysis] customer with ${field} failed:`, e.message);
      }
    }

    // 汇总
    const summaryRevenue = costTrend.filter(r => {
      const d = new Date(r.month + '-01');
      return d >= start && d <= end;
    }).reduce((s, r) => s + r.noTaxRevenue, 0);
    const summaryCost = costTrend.filter(r => {
      const d = new Date(r.month + '-01');
      return d >= start && d <= end;
    }).reduce((s, r) => s + r.costAmount, 0);

    res.json({
      // 兼容旧前端字段
      productDeviation: productDeviation.map(p => ({
        product: p.product,
        standard: parseFloat((p.noTaxRevenue * 0.75).toFixed(2)),  // 估算标准成本=收入×75%
        actual: parseFloat(p.costAmount.toFixed(2)),
        deviation: parseFloat(((p.costAmount - p.noTaxRevenue * 0.75) / (p.noTaxRevenue * 0.75) * 100).toFixed(1))
      })),
      deviationTrend: {
        months: costTrend.map(r => r.month),
        rate: costTrend.map(r => parseFloat((100 - r.grossMarginRate).toFixed(2)))  // 成本率 = 100 - 毛利率
      },
      deviationReasons: mockData.costAnalysis.deviationReasons,
      supplierImpact: mockData.costAnalysis.supplierImpact,
      // 新增真实数据字段
      costTrend,
      customerMargin,
      productCost: productDeviation,
      summary: {
        noTaxRevenue: parseFloat(summaryRevenue.toFixed(2)),
        costAmount: parseFloat(summaryCost.toFixed(2)),
        grossProfit: parseFloat((summaryRevenue - summaryCost).toFixed(2)),
        grossMarginRate: summaryRevenue > 0 ? parseFloat(((summaryRevenue - summaryCost) / summaryRevenue * 100).toFixed(2)) : 0
      }
    });
  } catch (error) {
    console.error('Error in cost-analysis:', error);
    res.json(mockData.costAnalysis);
  }
});

app.get('/api/alerts', (req, res) => {
  res.json(mockData.alerts);
});

app.get('/api/customer/:id', (req, res) => {
  const customer = mockData.customerDetail[req.params.id];
  if (customer) {
    res.json(customer);
  } else {
    res.status(404).json({ error: '客户不存在' });
  }
});

app.get('/api/order-stats', async (req, res) => {
  const { months, startDate, endDate } = req.query;
  
  const toYmd = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  
  const now = new Date();
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else if (months) {
    const m = parseInt(months, 10) || 1;
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth() - (m - 1), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }
  
  const startStr = `${toYmd(start)} 00:00:00`;
  const endStr = `${toYmd(end)} 23:59:59`;
  
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT 
        COUNT(DISTINCT aa.FContractNo) AS totalOrders,
        SUM(bb.FAmountIncludeTax) AS totalAmount
      FROM k3sv.AIS20161019115614.dbo.t_RPContract aa
      LEFT JOIN k3sv.AIS20161019115614.dbo.t_RPContractEntry bb 
        ON aa.FContractID = bb.FContractID
      WHERE aa.FCheckDate IS NOT NULL
        AND aa.FCheckDate BETWEEN '${startStr}' AND '${endStr}'
    `);
    
    const row = result.recordset && result.recordset[0] ? result.recordset[0] : { totalOrders: 0, totalAmount: 0 };
    res.json({
      totalOrders: Number(row.totalOrders) || 0,
      totalAmount: Number(row.totalAmount) || 0
    });
  } catch (error) {
    console.error('Error fetching order stats:', error);
    res.json(mockData.orderStats);
  }
});

app.get('/api/avg-delivery-term', async (req, res) => {
  const { months, startDate, endDate } = req.query;
  
  const toYmd = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  
  const now = new Date();
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else if (months) {
    const m = parseInt(months, 10) || 1;
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth() - (m - 1), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }
  
  const startStr = `${toYmd(start)} 00:00:00`;
  const endStr = `${toYmd(end)} 23:59:59`;
  
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT 
        ISNULL(AVG(CAST(bb.FDeliveryTerm AS float)), 0) AS avgDeliveryTerm
      FROM k3sv.AIS20161019115614.dbo.t_RPContract aa
      INNER JOIN k3sv.AIS20161019115614.dbo.t_RPContractEntry bb 
        ON aa.FContractID = bb.FContractID
      WHERE aa.FCheckDate IS NOT NULL
        AND aa.FCheckDate BETWEEN '${startStr}' AND '${endStr}'
    `);
    
    const avgDeliveryTerm = result.recordset && result.recordset[0] ? result.recordset[0].avgDeliveryTerm : 0;
    res.json({
      avgDeliveryTerm: Number(avgDeliveryTerm) || 0
    });
  } catch (error) {
    console.error('Error fetching avg delivery term:', error);
    res.json({ avgDeliveryTerm: 15 });
  }
});

// ============================================================
// 平均交货期限详情 API - 返回月度趋势和客户排行
// ============================================================
app.get('/api/avg-delivery-term-detail', async (req, res) => {
  const { months, startDate, endDate } = req.query;
  
  const toYmd = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  
  const now = new Date();
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else if (months) {
    const m = parseInt(months, 10) || 1;
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth() - (m - 1), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }
  
  const startStr = `${toYmd(start)} 00:00:00`;
  const endStr = `${toYmd(end)} 23:59:59`;
  const trendStartStr = `${toYmd(new Date(start.getFullYear(), start.getMonth() - 2, 1))} 00:00:00`;

  try {
    const pool = await getPool();
    
    // 月度平均交货期限趋势
    const trendResult = await pool.request().query(`
      SELECT 
        CONVERT(varchar(7), aa.FCheckDate, 120) AS month,
        ISNULL(AVG(CAST(bb.FDeliveryTerm AS float)), 0) AS avgDeliveryTerm,
        MIN(CAST(bb.FDeliveryTerm AS float)) AS minDeliveryTerm,
        MAX(CAST(bb.FDeliveryTerm AS float)) AS maxDeliveryTerm,
        COUNT(DISTINCT aa.FContractNo) AS orderCount
      FROM k3sv.AIS20161019115614.dbo.t_RPContract aa
      INNER JOIN k3sv.AIS20161019115614.dbo.t_RPContractEntry bb 
        ON aa.FContractID = bb.FContractID
      WHERE aa.FCheckDate IS NOT NULL
        AND aa.FCheckDate >= '${trendStartStr}'
        AND aa.FCheckDate <= '${endStr}'
      GROUP BY CONVERT(varchar(7), aa.FCheckDate, 120)
      ORDER BY month
    `);
    
    // 客户平均交货期限排行（期限最长的客户）
    const customerResult = await pool.request().query(`
      SELECT TOP 10
        ISNULL(cust.FName, '未知客户') AS customer,
        ISNULL(AVG(CAST(bb.FDeliveryTerm AS float)), 0) AS avgDeliveryTerm,
        COUNT(DISTINCT aa.FContractNo) AS orderCount,
        MIN(CAST(bb.FDeliveryTerm AS float)) AS minDeliveryTerm,
        MAX(CAST(bb.FDeliveryTerm AS float)) AS maxDeliveryTerm
      FROM k3sv.AIS20161019115614.dbo.t_RPContract aa
      INNER JOIN k3sv.AIS20161019115614.dbo.t_RPContractEntry bb 
        ON aa.FContractID = bb.FContractID
      LEFT JOIN k3sv.AIS20161019115614.dbo.t_Organization cust 
        ON aa.FCustomer = cust.FItemID
      WHERE aa.FCheckDate IS NOT NULL
        AND aa.FCheckDate BETWEEN '${startStr}' AND '${endStr}'
      GROUP BY cust.FName, aa.FCustomer
      ORDER BY avgDeliveryTerm DESC
    `);
    
    // 汇总统计
    const summaryResult = await pool.request().query(`
      SELECT 
        ISNULL(AVG(CAST(bb.FDeliveryTerm AS float)), 0) AS avgDeliveryTerm,
        MIN(CAST(bb.FDeliveryTerm AS float)) AS minDeliveryTerm,
        MAX(CAST(bb.FDeliveryTerm AS float)) AS maxDeliveryTerm,
        COUNT(DISTINCT aa.FContractNo) AS orderCount
      FROM k3sv.AIS20161019115614.dbo.t_RPContract aa
      INNER JOIN k3sv.AIS20161019115614.dbo.t_RPContractEntry bb 
        ON aa.FContractID = bb.FContractID
      WHERE aa.FCheckDate IS NOT NULL
        AND aa.FCheckDate BETWEEN '${startStr}' AND '${endStr}'
    `);
    
    res.json({
      trend: trendResult.recordset || [],
      customerRank: customerResult.recordset || [],
      summary: summaryResult.recordset[0] || { 
        avgDeliveryTerm: 0, 
        minDeliveryTerm: 0, 
        maxDeliveryTerm: 0,
        orderCount: 0
      }
    });
  } catch (error) {
    console.error('Error fetching avg delivery term detail:', error);
    res.json({
      trend: [
        { month: '2025-01', avgDeliveryTerm: 15.2, minDeliveryTerm: 5, maxDeliveryTerm: 30, orderCount: 45 },
        { month: '2025-02', avgDeliveryTerm: 14.8, minDeliveryTerm: 4, maxDeliveryTerm: 28, orderCount: 42 },
        { month: '2025-03', avgDeliveryTerm: 16.1, minDeliveryTerm: 6, maxDeliveryTerm: 32, orderCount: 48 }
      ],
      customerRank: [
        { customer: '华为技术有限公司', avgDeliveryTerm: 18.5, orderCount: 12, minDeliveryTerm: 10, maxDeliveryTerm: 30 },
        { customer: '比亚迪股份有限公司', avgDeliveryTerm: 17.2, orderCount: 9, minDeliveryTerm: 8, maxDeliveryTerm: 25 },
        { customer: '宁德时代新能源', avgDeliveryTerm: 16.8, orderCount: 8, minDeliveryTerm: 7, maxDeliveryTerm: 28 },
        { customer: '立讯精密工业', avgDeliveryTerm: 15.5, orderCount: 7, minDeliveryTerm: 6, maxDeliveryTerm: 22 },
        { customer: '歌尔股份有限公司', avgDeliveryTerm: 14.8, orderCount: 6, minDeliveryTerm: 5, maxDeliveryTerm: 20 }
      ],
      summary: { avgDeliveryTerm: 15.8, minDeliveryTerm: 4, maxDeliveryTerm: 32, orderCount: 135 }
    });
  }
});

app.get('/api/order-count-detail', async (req, res) => {
  const { months, startDate, endDate } = req.query;
  
  const toYmd = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  
  const now = new Date();
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else if (months) {
    const m = parseInt(months, 10) || 1;
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth() - (m - 1), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }
  
  const startStr = `${toYmd(start)} 00:00:00`;
  const endStr = `${toYmd(end)} 23:59:59`;
  const trendStartStr = `${toYmd(new Date(start.getFullYear(), start.getMonth() - 2, 1))} 00:00:00`;

  try {
    const pool = await getPool();
    
    // 订单状态分布（简化版）
    const statusResult = await pool.request().query(`
      SELECT 
        '本月订单' AS status,
        COUNT(DISTINCT aa.FContractNo) AS count
      FROM k3sv.AIS20161019115614.dbo.t_RPContract aa
      WHERE aa.FCheckDate IS NOT NULL
        AND aa.FCheckDate BETWEEN '${startStr}' AND '${endStr}'
    `);
    
    // 月度订单趋势 - 根据筛选条件扩展范围
    const trendResult = await pool.request().query(`
      SELECT 
        CONVERT(varchar(7), FCheckDate, 120) AS month,
        COUNT(DISTINCT FContractNo) AS orderCount
      FROM k3sv.AIS20161019115614.dbo.t_RPContract
      WHERE FCheckDate >= '${trendStartStr}'
        AND FCheckDate <= '${endStr}'
        AND FCheckDate IS NOT NULL
      GROUP BY CONVERT(varchar(7), FCheckDate, 120)
      ORDER BY month
    `);
    
    // 客户订单排行 - 使用筛选条件的时间范围
    const customerResult = await pool.request().query(`
      SELECT TOP 10
        cust.FName AS customer,
        COUNT(DISTINCT so.FContractNo) AS orderCount
      FROM k3sv.AIS20161019115614.dbo.t_RPContract so
      LEFT JOIN k3sv.AIS20161019115614.dbo.t_Organization cust ON so.FCustomer = cust.FItemID
      WHERE so.FCheckDate IS NOT NULL
        AND so.FCheckDate BETWEEN '${startStr}' AND '${endStr}'
      GROUP BY cust.FName, so.FCustomer
      ORDER BY orderCount DESC
    `);
    
    res.json({
      status: statusResult.recordset || [],
      trend: trendResult.recordset || [],
      customerRank: customerResult.recordset || []
    });
  } catch (error) {
    console.error('Error fetching order count detail:', error);
    const _cn = new Date();
    const _cm = (cnt, vals) => Array.from({length: cnt}, (_, i) => {
      const d = new Date(_cn.getFullYear(), _cn.getMonth() - (cnt - 1 - i), 1);
      return { month: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`, orderCount: vals[i] };
    });
    res.json({
      status: [{ status: '本月订单', count: 268 }],
      trend: _cm(6, [254, 238, 265, 245, 258, 260]),
      customerRank: [
        { customer: '华为技术有限公司', orderCount: 45 },
        { customer: '比亚迪股份有限公司', orderCount: 38 },
        { customer: '宁德时代新能源', orderCount: 32 },
        { customer: '立讯精密工业', orderCount: 28 },
        { customer: '歌尔股份有限公司', orderCount: 25 }
      ]
    });
  }
});

app.get('/api/order-amount-detail', async (req, res) => {
  const { months, startDate, endDate } = req.query;
  
  const toYmd = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  
  const now = new Date();
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else if (months) {
    const m = parseInt(months, 10) || 1;
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth() - (m - 1), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }
  
  const startStr = `${toYmd(start)} 00:00:00`;
  const endStr = `${toYmd(end)} 23:59:59`;
  const trendStartStr = `${toYmd(new Date(start.getFullYear(), start.getMonth() - 2, 1))} 00:00:00`;

  try {
    const pool = await getPool();
    
    // 月度金额趋势 - 根据筛选条件扩展范围
    const trendResult = await pool.request().query(`
      SELECT 
        CONVERT(varchar(7), so.FCheckDate, 120) AS month,
        SUM(entry.FAmountIncludeTax) AS totalAmount
      FROM k3sv.AIS20161019115614.dbo.t_RPContract so
      INNER JOIN k3sv.AIS20161019115614.dbo.t_RPContractEntry entry ON so.FContractID = entry.FContractID
      WHERE so.FCheckDate >= '${trendStartStr}'
        AND so.FCheckDate <= '${endStr}'
        AND so.FCheckDate IS NOT NULL
      GROUP BY CONVERT(varchar(7), so.FCheckDate, 120)
      ORDER BY month
    `);
    
    // 客户金额排行 - 使用筛选条件的时间范围
    const customerResult = await pool.request().query(`
      SELECT TOP 10
        cust.FName AS customer,
        SUM(entry.FAmountIncludeTax) AS totalAmount,
        COUNT(DISTINCT so.FContractNo) AS orderCount,
        AVG(entry.FAmountIncludeTax) AS avgAmount
      FROM k3sv.AIS20161019115614.dbo.t_RPContract so
      INNER JOIN k3sv.AIS20161019115614.dbo.t_RPContractEntry entry ON so.FContractID = entry.FContractID
      LEFT JOIN k3sv.AIS20161019115614.dbo.t_Organization cust ON so.FCustomer = cust.FItemID
      WHERE so.FCheckDate IS NOT NULL
        AND so.FCheckDate BETWEEN '${startStr}' AND '${endStr}'
      GROUP BY cust.FName, so.FCustomer
      ORDER BY totalAmount DESC
    `);
    
    // 汇总数据 - 使用筛选条件的时间范围
    const summaryResult = await pool.request().query(`
      SELECT 
        SUM(entry.FAmountIncludeTax) AS totalAmount,
        AVG(entry.FAmountIncludeTax) AS avgAmount,
        MAX(entry.FAmountIncludeTax) AS maxAmount
      FROM k3sv.AIS20161019115614.dbo.t_RPContract so
      INNER JOIN k3sv.AIS20161019115614.dbo.t_RPContractEntry entry ON so.FContractID = entry.FContractID
      WHERE so.FCheckDate IS NOT NULL
        AND so.FCheckDate BETWEEN '${startStr}' AND '${endStr}'
    `);
    
    res.json({
      trend: trendResult.recordset || [],
      customerRank: customerResult.recordset || [],
      summary: summaryResult.recordset[0] || { totalAmount: 0, avgAmount: 0, maxAmount: 0 }
    });
  } catch (error) {
    console.error('Error fetching order amount detail:', error);
    const _an = new Date();
    const _am = (cnt, vals) => Array.from({length: cnt}, (_, i) => {
      const d = new Date(_an.getFullYear(), _an.getMonth() - (cnt - 1 - i), 1);
      return { month: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`, totalAmount: vals[i] };
    });
    res.json({
      trend: _am(6, [2100000, 1950000, 2250000, 2080000, 2150000, 2200000]),
      customerRank: [
        { customer: '华为技术有限公司', totalAmount: 2850000, orderCount: 45, avgAmount: 63333 },
        { customer: '比亚迪股份有限公司', totalAmount: 1980000, orderCount: 38, avgAmount: 52105 },
        { customer: '宁德时代新能源', totalAmount: 1650000, orderCount: 32, avgAmount: 51563 },
        { customer: '立讯精密工业', totalAmount: 1420000, orderCount: 28, avgAmount: 50714 },
        { customer: '歌尔股份有限公司', totalAmount: 1280000, orderCount: 25, avgAmount: 51200 }
      ],
      summary: { totalAmount: 2180000, avgAmount: 8134, maxAmount: 850000 }
    });
  }
});

// ============================================================
// 开票金额详情 API - 返回开票金额的月度趋势和客户排行
// 数据来源：ICSale JOIN ICSaleEntry JOIN ICStockBillEntry JOIN SEOutStockEntry 
//          JOIN SEOrderEntry JOIN t_rpContractEntry JOIN t_Organization
// ============================================================
app.get('/api/invoice-amount-detail', async (req, res) => {
  const { months, startDate, endDate } = req.query;
  const toYmd = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const now = new Date();
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else if (months) {
    const m = parseInt(months, 10) || 1;
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth() - (m - 1), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }
  const startStr = `${toYmd(start)} 00:00:00`;
  const endStr = `${toYmd(end)} 23:59:59`;
  const trendStartStr = `${toYmd(new Date(start.getFullYear(), start.getMonth() - 2, 1))} 00:00:00`;

  try {
    const pool = await getPool();
    
    // 月度开票金额趋势（独立查询，确保与KPI卡片口径一致）
    let trendRows = [];
    try {
      const trendResult = await pool.request().query(`
        SELECT 
          CONVERT(varchar(7), a.FDate, 120) AS month,
          SUM(b.FStdAmountIncludeTax/10000.0) AS totalAmount,
          SUM(b.FStdAmount/10000.0) AS noTaxAmount,
          COUNT(DISTINCT a.FInterID) AS invoiceCount
        FROM k3sv.AIS20161019115614.dbo.ICSale a
        INNER JOIN k3sv.AIS20161019115614.dbo.ICSaleEntry b ON a.FInterID = b.FInterID
        WHERE a.FDate IS NOT NULL 
          AND a.FDate >= '${trendStartStr}'
          AND a.FDate <= '${endStr}'
          AND a.FStatus = 1
        GROUP BY CONVERT(varchar(7), a.FDate, 120)
        ORDER BY month
      `);
      trendRows = trendResult.recordset || [];
      console.log(`[invoice-amount-detail] trend rows: ${trendRows.length}`);
    } catch (e) {
      console.error('[invoice-amount-detail] trend query failed:', e.message);
    }

    // 汇总数据（与趋势用同样简单查询）
    let summaryRow = { totalAmount: 0, noTaxAmount: 0, costAmount: 0, invoiceCount: 0, avgInvoiceAmount: 0, maxInvoiceAmount: 0 };
    try {
      const summaryResult = await pool.request().query(`
        SELECT 
          SUM(b.FStdAmountIncludeTax/10000.0) AS totalAmount,
          SUM(b.FStdAmount/10000.0) AS noTaxAmount,
          0 AS costAmount,
          COUNT(DISTINCT a.FInterID) AS invoiceCount,
          AVG(b.FStdAmountIncludeTax/10000.0) AS avgInvoiceAmount,
          MAX(b.FStdAmountIncludeTax/10000.0) AS maxInvoiceAmount
        FROM k3sv.AIS20161019115614.dbo.ICSale a
        INNER JOIN k3sv.AIS20161019115614.dbo.ICSaleEntry b ON a.FInterID = b.FInterID
        WHERE a.FDate IS NOT NULL 
          AND a.FDate BETWEEN '${startStr}' AND '${endStr}'
          AND a.FStatus = 1
      `);
      summaryRow = summaryResult.recordset[0] || summaryRow;
      console.log(`[invoice-amount-detail] summary totalAmount: ${summaryRow.totalAmount}`);
    } catch (e) {
      console.error('[invoice-amount-detail] summary query failed:', e.message);
    }

    // 客户排行（先尝试FCustomer，失败则尝试其他字段）
    let customerRows = [];
    const custJoinFields = ['FCustomer', 'FCorpID', 'FCustID', 'FCustomerID'];
    for (const field of custJoinFields) {
      try {
        const customerResult = await pool.request().query(`
          SELECT TOP 10
            ISNULL(cust.FName, '未知客户') AS customer,
            SUM(b.FStdAmountIncludeTax/10000.0) AS totalAmount,
            SUM(b.FStdAmount/10000.0) AS noTaxAmount,
            COUNT(DISTINCT a.FInterID) AS invoiceCount,
            AVG(b.FStdAmountIncludeTax/10000.0) AS avgInvoiceAmount
          FROM k3sv.AIS20161019115614.dbo.ICSale a
          INNER JOIN k3sv.AIS20161019115614.dbo.ICSaleEntry b ON a.FInterID = b.FInterID
          LEFT JOIN k3sv.AIS20161019115614.dbo.t_Organization cust 
            ON a.${field} = cust.FItemID
          WHERE a.FDate IS NOT NULL 
            AND a.FDate BETWEEN '${startStr}' AND '${endStr}'
            AND a.FStatus = 1
          GROUP BY cust.FName, a.${field}
          ORDER BY totalAmount DESC
        `);
        customerRows = customerResult.recordset || [];
        console.log(`[invoice-amount-detail] customerRank via ${field}: ${customerRows.length} rows`);
        break;
      } catch (e) {
        console.error(`[invoice-amount-detail] customerRank with ${field} failed:`, e.message);
      }
    }
    
    res.json({
      trend: trendRows,
      customerRank: customerRows,
      summary: summaryRow
    });
  } catch (error) {
    console.error('Error fetching invoice amount detail (outer):', error);
    res.json({ trend: [], customerRank: [], summary: { totalAmount: 0, noTaxAmount: 0, costAmount: 0, invoiceCount: 0, avgInvoiceAmount: 0, maxInvoiceAmount: 0 } });
  }
});

// ============================================================
// 发票明细列表 API - 真实发票记录，支持分页
// 数据来源：ICSale JOIN ICSaleEntry JOIN t_Organization
// ============================================================
app.get('/api/invoice-list', async (req, res) => {
  const { months, startDate, endDate, page = 1, pageSize = 10 } = req.query;

  const toYmd = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const now = new Date();
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else if (months) {
    const m = parseInt(months, 10) || 1;
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth() - (m - 1), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }

  const startStr = `${toYmd(start)} 00:00:00`;
  const endStr = `${toYmd(end)} 23:59:59`;
  const offset = (parseInt(page) - 1) * parseInt(pageSize);
  const limit = parseInt(pageSize);

  try {
    const pool = await getPool();

    // 查总数
    const countResult = await pool.request().query(`
      SELECT COUNT(DISTINCT a.FInterID) AS total
      FROM k3sv.AIS20161019115614.dbo.ICSale a
      WHERE a.FDate IS NOT NULL
        AND a.FDate BETWEEN '${startStr}' AND '${endStr}'
        AND a.FStatus = 1
    `);
    const total = Number(countResult.recordset[0]?.total) || 0;

    // 尝试多个可能的客户字段名
    let listRows = [];
    const custFields = ['FCustomer', 'FCorpID', 'FCustID', 'FCustomerID'];
    for (const field of custFields) {
      try {
        const listResult = await pool.request().query(`
          SELECT *
          FROM (
            SELECT
              a.FInterID,
              a.FBillNo AS invoiceNo,
              CONVERT(varchar(10), a.FDate, 120) AS invoiceDate,
              ISNULL(cust.FName, '未知客户') AS customer,
              SUM(b.FStdAmountIncludeTax/10000.0) AS totalAmount,
              SUM(b.FStdAmount/10000.0) AS noTaxAmount,
              COUNT(b.FEntryID) AS lineCount
            FROM k3sv.AIS20161019115614.dbo.ICSale a
            INNER JOIN k3sv.AIS20161019115614.dbo.ICSaleEntry b ON a.FInterID = b.FInterID
            LEFT JOIN k3sv.AIS20161019115614.dbo.t_Organization cust ON a.${field} = cust.FItemID
            WHERE a.FDate IS NOT NULL
              AND a.FDate BETWEEN '${startStr}' AND '${endStr}'
              AND a.FStatus = 1
            GROUP BY a.FInterID, a.FBillNo, a.FDate, cust.FName, a.${field}
          ) t
          ORDER BY invoiceDate DESC, invoiceNo
          OFFSET ${offset} ROWS
          FETCH NEXT ${limit} ROWS ONLY
        `);
        listRows = listResult.recordset || [];
        console.log(`[invoice-list] via ${field}: ${listRows.length} rows`);
        break;
      } catch (e) {
        console.error(`[invoice-list] ${field} failed:`, e.message);
      }
    }

    res.json({
      total,
      list: listRows.map(r => ({
        invoiceNo: r.invoiceNo,
        invoiceDate: r.invoiceDate,
        customer: r.customer,
        totalAmount: Number(r.totalAmount) || 0,
        noTaxAmount: Number(r.noTaxAmount) || 0,
        lineCount: Number(r.lineCount) || 0
      }))
    });
  } catch (error) {
    console.error('Error fetching invoice list:', error);
    res.json({ total: 0, list: [] });
  }
});

app.get('/api/delivery-count', async (req, res) => {
  const { months, startDate, endDate } = req.query;
  
  const toYmd = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  
  const now = new Date();
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else if (months) {
    const m = parseInt(months, 10) || 1;
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth() - (m - 1), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }
  
  const startStr = `${toYmd(start)} 00:00:00`;
  const endStr = `${toYmd(end)} 23:59:59`;
  
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT 
        COUNT(DISTINCT aa.FContractNo) AS deliveryCount
      FROM k3sv.AIS20161019115614.dbo.t_RPContract aa
      INNER JOIN k3sv.AIS20161019115614.dbo.t_RPContractEntry bb 
        ON aa.FContractID = bb.FContractID
      WHERE aa.FCheckDate IS NOT NULL
        AND bb.FDeliveryDate >= '${startStr}'
        AND bb.FDeliveryDate <= '${endStr}'
    `);
    
    const deliveryCount = result.recordset && result.recordset[0] ? result.recordset[0].deliveryCount : 0;
    res.json({
      deliveryCount: Number(deliveryCount) || 0
    });
  } catch (error) {
    console.error('Error fetching delivery count:', error);
    res.json({ deliveryCount: 45 });
  }
});

// ============================================================
// 月度趋势 API - 近12个月订单数 + 金额趋势，用于折线/柱状图
// 数据来源：t_RPContract (FCheckDate) JOIN t_RPContractEntry (FAmountIncludeTax)
// ============================================================
app.get('/api/order-monthly-trend', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT 
        CONVERT(varchar(7), aa.FCheckDate, 120) AS month,
        COUNT(DISTINCT aa.FContractNo) AS orderCount,
        ISNULL(SUM(bb.FAmountIncludeTax), 0) AS totalAmount
      FROM k3sv.AIS20161019115614.dbo.t_RPContract aa
      LEFT JOIN k3sv.AIS20161019115614.dbo.t_RPContractEntry bb 
        ON aa.FContractID = bb.FContractID
      WHERE aa.FCheckDate IS NOT NULL
        AND aa.FCheckDate >= DATEADD(month, -11, DATEFROMPARTS(YEAR(GETDATE()), MONTH(GETDATE()), 1))
      GROUP BY CONVERT(varchar(7), aa.FCheckDate, 120)
      ORDER BY month ASC
    `);
    const rows = result.recordset || [];
    res.json({
      months: rows.map(r => r.month),
      orderCounts: rows.map(r => Number(r.orderCount) || 0),
      totalAmounts: rows.map(r => Number(r.totalAmount) || 0)
    });
  } catch (error) {
    console.error('Error fetching monthly trend:', error);
    // 兜底模拟数据
    const now = new Date();
    const months = [], orderCounts = [], totalAmounts = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
      orderCounts.push(Math.round(220 + Math.random() * 80));
      totalAmounts.push(Math.round(1600000 + Math.random() * 900000));
    }
    res.json({ months, orderCounts, totalAmounts });
  }
});

// ============================================================
// 订单明细列表 API - 支持分页、排序、筛选
// 数据来源：t_RPContract JOIN t_RPContractEntry JOIN t_Organization
// 返回：合同号、审核日期、客户名、合同总额、平均交货期、明细行数
// ============================================================
app.get('/api/order-list', async (req, res) => {
  const { page = 1, pageSize = 10, months, startDate, endDate, sortField, sortOrder } = req.query;

  const toYmd = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const now = new Date();
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else if (months) {
    const m = parseInt(months, 10) || 3;
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth() - (m - 1), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }

  const startStr = `${toYmd(start)} 00:00:00`;
  const endStr = `${toYmd(end)} 23:59:59`;
  const offset = (parseInt(page) - 1) * parseInt(pageSize);
  const limit = parseInt(pageSize);

  // 字段映射 - 外层SELECT * 使用列别名，不能用表别名
  const fieldMap = {
    contractNo: 'contractNo',
    checkDate: 'checkDate',
    customer: 'customer',
    totalAmount: 'totalAmount',
    avgDeliveryTerm: 'avgDeliveryTerm'
  };
  const dbSortField = fieldMap[sortField] || 'checkDate';
  const dbSortOrder = sortOrder === 'ascend' ? 'ASC' : 'DESC';

  try {
    const pool = await getPool();

    // 查询总数
    const countResult = await pool.request().query(`
      SELECT COUNT(DISTINCT aa.FContractNo) AS total
      FROM k3sv.AIS20161019115614.dbo.t_RPContract aa
      WHERE aa.FCheckDate IS NOT NULL
        AND aa.FCheckDate BETWEEN '${startStr}' AND '${endStr}'
    `);
    const total = Number(countResult.recordset[0]?.total) || 0;
    console.log(`[order-list] Date range: ${startStr} ~ ${endStr}, Total count: ${total}`);

    // 查询分页列表（SQL Server 2012+ 支持 OFFSET...FETCH）
    const listSql = `
      SELECT *
      FROM (
        SELECT 
          aa.FContractNo AS contractNo,
          CONVERT(varchar(10), aa.FCheckDate, 120) AS checkDate,
          ISNULL(cust.FName, '未知客户') AS customer,
          ISNULL(SUM(bb.FAmountIncludeTax), 0) AS totalAmount,
          ISNULL(AVG(CAST(bb.FDeliveryTerm AS float)), 0) AS avgDeliveryTerm,
          COUNT(bb.FEntryId) AS entryCount
        FROM k3sv.AIS20161019115614.dbo.t_RPContract aa
        LEFT JOIN k3sv.AIS20161019115614.dbo.t_RPContractEntry bb 
          ON aa.FContractID = bb.FContractID
        LEFT JOIN k3sv.AIS20161019115614.dbo.t_Organization cust 
          ON aa.FCustomer = cust.FItemID
        WHERE aa.FCheckDate IS NOT NULL
          AND aa.FCheckDate BETWEEN '${startStr}' AND '${endStr}'
        GROUP BY aa.FContractNo, aa.FCheckDate, cust.FName, aa.FCustomer
      ) t
      ORDER BY ${dbSortField} ${dbSortOrder}
      OFFSET ${offset} ROWS
      FETCH NEXT ${limit} ROWS ONLY
    `;
    console.log(`[order-list] SQL:`, listSql.substring(0, 200) + '...');
    
    const listResult = await pool.request().query(listSql);
    console.log(`[order-list] Returned rows: ${listResult.recordset.length}`);

    res.json({
      total,
      list: listResult.recordset.map(r => ({
        contractNo: r.contractNo,
        checkDate: r.checkDate,
        customer: r.customer,
        totalAmount: Number(r.totalAmount) || 0,
        avgDeliveryTerm: Number(r.avgDeliveryTerm) || 0,
        entryCount: Number(r.entryCount) || 0
      }))
    });
  } catch (error) {
    console.error('Error fetching order list:', error);
    // 兜底模拟数据
    const mockList = Array.from({ length: limit }, (_, i) => ({
      contractNo: `HT${now.getFullYear()}${String(offset + i + 1).padStart(4, '0')}`,
      checkDate: toYmd(new Date(now.getFullYear(), now.getMonth(), (i % 28) + 1)),
      customer: ['华为技术有限公司', '比亚迪股份有限公司', '宁德时代新能源', '立讯精密工业', '歌尔股份有限公司'][i % 5],
      totalAmount: Math.round(50000 + Math.random() * 300000),
      avgDeliveryTerm: Math.round(10 + Math.random() * 20),
      entryCount: Math.round(1 + Math.random() * 8)
    }));
    res.json({ total: 50, list: mockList });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
