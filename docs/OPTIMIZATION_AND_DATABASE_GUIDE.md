# 企业经营分析看板 - 优化建议与数据库对接指南

## 一、界面优化建议

### 1. 数据导出功能
- KPI卡片、图表支持导出Excel
- 列表支持导出CSV/PDF
- 全局报表导出

### 2. 实时数据刷新
- WebSocket推送实时数据
- 自动刷新间隔配置（30s/1min/5min）
- 手动刷新按钮

### 3. 预警通知中心
- 右上角铃铛图标显示预警数量
- 点击展开预警列表
- 支持预警规则配置

### 4. 图表交互增强
- 图表数据点悬浮显示明细
- 支持图表区域缩放
- 图表数据对比功能

### 5. 数据对比功能
- 环比/同比切换
- 多时段数据对比
- 自定义时间段对比

### 6. 响应式布局
- 移动端适配
- 大屏展示模式
- 全屏功能

### 7. 打印优化
- 优化打印样式
- 支持导出PDF报告

## 二、连接SQL Server数据库

### 方案选择

#### 方案A：继续使用Node.js（推荐快速实现）
优点：改动小，现有代码可复用
缺点：复杂业务逻辑处理不如Java

#### 方案B：重构为Spring Boot（长期维护推荐）
优点：类型安全，生态完善，适合企业级
缺点：需要重写后端

---

## 三、方案A：Node.js连接SQL Server

### 1. 安装依赖
```bash
cd backend
pnpm add mssql tedious
```

### 2. 数据库配置
创建 `backend/config/database.js`:
```javascript
export const dbConfig = {
  server: process.env.DB_SERVER || 'your-server.database.windows.net',
  port: parseInt(process.env.DB_PORT || '1433'),
  database: process.env.DB_NAME || 'K3_ERP',
  user: process.env.DB_USER || 'your-username',
  password: process.env.DB_PASSWORD || 'your-password',
  options: {
    encrypt: true,
    trustServerCertificate: false,
    enableArithAbort: true
  }
};
```

### 3. 数据库连接池
创建 `backend/db/connection.js`:
```javascript
import sql from 'mssql';
import { dbConfig } from '../config/database.js';

let pool = null;

export const getPool = async () => {
  if (!pool) {
    pool = await sql.connect(dbConfig);
  }
  return pool;
};

export const closePool = async () => {
  if (pool) {
    await pool.close();
    pool = null;
  }
};
```

### 4. 数据访问层示例
创建 `backend/repositories/kpiRepository.js`:
```javascript
import sql from 'mssql';
import { getPool } from '../db/connection.js';

export const kpiRepository = {
  // 获取平均毛利率
  async getAverageMargin(params) {
    const pool = await getPool();
    const result = await pool.request()
      .input('startDate', sql.Date, params.startDate)
      .input('endDate', sql.Date, params.endDate)
      .input('dataSource', sql.VarChar, params.dataSource)
      .query(`
        SELECT 
          AVG(CASE 
            WHEN @dataSource = 'standard' THEN (SO.Amount - SO.StandardCost) / SO.Amount * 100
            WHEN @dataSource = 'actual' THEN (SO.Amount - SO.ActualCost) / SO.Amount * 100
            ELSE AVG((SO.Amount - SO.StandardCost) / SO.Amount * 100)
          END) as avgMargin
        FROM SalesOrder SO
        WHERE SO.OrderDate BETWEEN @startDate AND @endDate
          AND SO.Status != 'Cancelled'
      `);
    return result.recordset[0];
  },

  // 获取交期达成率
  async getDeliveryRate(params) {
    const pool = await getPool();
    const result = await pool.request()
      .input('startDate', sql.Date, params.startDate)
      .input('endDate', sql.Date, params.endDate)
      .query(`
        SELECT 
          COUNT(CASE WHEN DATEDIFF(day, SO.PlanDeliveryDate, SO.ActualDeliveryDate) <= 0 THEN 1 END) * 100.0 
          / COUNT(*) as deliveryRate,
          COUNT(CASE WHEN DATEDIFF(day, SO.PlanDeliveryDate, SO.ActualDeliveryDate) > 0 THEN 1 END) as overdueCount
        FROM SalesOrder SO
        WHERE SO.OrderDate BETWEEN @startDate AND @endDate
          AND SO.Status = 'Completed'
      `);
    return result.recordset[0];
  },

  // 获取应收账款
  async getReceivables(params) {
    const pool = await getPool();
    const result = await pool.request()
      .input('asOfDate', sql.Date, params.asOfDate || new Date())
      .query(`
        SELECT 
          SUM(AR.Amount) as totalReceivables,
          SUM(CASE WHEN DATEDIFF(day, AR.DueDate, GETDATE()) <= 30 THEN AR.Amount ELSE 0 END) as within30Days,
          SUM(CASE WHEN DATEDIFF(day, AR.DueDate, GETDATE()) BETWEEN 31 AND 60 THEN AR.Amount ELSE 0 END) as days31to60,
          SUM(CASE WHEN DATEDIFF(day, AR.DueDate, GETDATE()) > 60 THEN AR.Amount ELSE 0 END) as over60Days
        FROM AccountsReceivable AR
        WHERE AR.Status = 'Outstanding'
      `);
    return result.recordset[0];
  },

  // 获取资金流预测
  async getCashFlowForecast(params) {
    const pool = await getPool();
    const result = await pool.request()
      .input('startDate', sql.Date, params.startDate)
      .input('endDate', sql.Date, params.endDate)
      .query(`
        -- 预计回款
        SELECT 
          DATEPART(week, AR.ExpectedDate) as weekNum,
          SUM(AR.Amount) as receivables
        FROM AccountsReceivable AR
        WHERE AR.ExpectedDate BETWEEN @startDate AND @endDate
          AND AR.Status = 'Outstanding'
        GROUP BY DATEPART(week, AR.ExpectedDate)
        ORDER BY weekNum
      `);
    return result.recordset;
  },

  // 获取客户盈利矩阵
  async getCustomerMatrix(params) {
    const pool = await getPool();
    const result = await pool.request()
      .input('startDate', sql.Date, params.startDate)
      .input('endDate', sql.Date, params.endDate)
      .query(`
        SELECT 
          C.CustomerId,
          C.CustomerName,
          SUM(SO.Amount) as orderAmount,
          AVG((SO.Amount - SO.StandardCost) / SO.Amount * 100) as avgMargin,
          COUNT(SO.OrderId) as orderCount,
          SUM(CASE WHEN SO.ActualDeliveryDate <= SO.PlanDeliveryDate THEN 1 ELSE 0 END) * 100.0 
            / COUNT(*) as deliveryRate
        FROM SalesOrder SO
        JOIN Customer C ON SO.CustomerId = C.CustomerId
        WHERE SO.OrderDate BETWEEN @startDate AND @endDate
        GROUP BY C.CustomerId, C.CustomerName
        ORDER BY orderAmount DESC
      `);
    return result.recordset;
  },

  // 获取逾期订单
  async getOverdueOrders(params) {
    const pool = await getPool();
    const result = await pool.request()
      .input('limit', sql.Int, params.limit || 5)
      .query(`
        SELECT TOP(@limit)
          SO.OrderId,
          C.CustomerName as customer,
          SO.Amount,
          DATEDIFF(day, SO.PlanDeliveryDate, GETDATE()) as overdueDays,
          CASE 
            WHEN DATEDIFF(day, SO.PlanDeliveryDate, GETDATE()) > 30 THEN 'high'
            WHEN DATEDIFF(day, SO.PlanDeliveryDate, GETDATE()) > 15 THEN 'medium'
            ELSE 'low'
          END as severity,
          SO.Status
        FROM SalesOrder SO
        JOIN Customer C ON SO.CustomerId = C.CustomerId
        WHERE SO.Status NOT IN ('Completed', 'Cancelled')
          AND SO.PlanDeliveryDate < GETDATE()
        ORDER BY overdueDays DESC
      `);
    return result.recordset;
  }
};
```

### 5. Service层
创建 `backend/services/kpiService.js`:
```javascript
import { kpiRepository } from '../repositories/kpiRepository.js';

export const kpiService = {
  async getKPICards(filterParams) {
    const [margin, delivery, receivables] = await Promise.all([
      kpiRepository.getAverageMargin(filterParams),
      kpiRepository.getDeliveryRate(filterParams),
      kpiRepository.getReceivables(filterParams)
    ]);

    return {
      avgGrossMargin: {
        id: 'avgGrossMargin',
        title: '平均毛利率',
        value: margin.avgMargin,
        unit: '%',
        trend: 'up',
        trendValue: 2.3 // 需要计算环比
      },
      deliveryRate: {
        id: 'deliveryRate',
        title: '交期达成率',
        value: delivery.deliveryRate,
        unit: '%',
        trend: 'up',
        trendValue: 1.5,
        abnormalOrders: delivery.overdueCount
      },
      receivables: {
        id: 'receivables',
        title: '应收账款余额',
        value: receivables.totalReceivables,
        unit: '元',
        trend: 'down',
        trendValue: -5.2,
        aging: {
          thirty: receivables.within30Days,
          sixty: receivables.days31to60,
          ninety: receivables.over60Days
        }
      }
    };
  }
};
```

### 6. 更新API路由
修改 `backend/server.js`:
```javascript
import { kpiService } from './services/kpiService.js';

// 替换原来的静态数据
app.get('/api/kpi', async (req, res) => {
  try {
    const filterParams = {
      startDate: req.query.startDate || getDefaultStartDate(),
      endDate: req.query.endDate || new Date(),
      dataSource: req.query.dataSource || 'mixed'
    };
    const data = await kpiService.getKPICards(filterParams);
    res.json(Object.values(data));
  } catch (error) {
    console.error('获取KPI失败:', error);
    res.status(500).json({ error: '获取数据失败' });
  }
});
```

---

## 四、方案B：Spring Boot连接SQL Server

### 1. 创建Spring Boot项目
```bash
# 项目结构
business-dashboard-backend/
├── src/main/java/com/enterprise/dashboard/
│   ├── DashboardApplication.java
│   ├── config/
│   │   ├── DatabaseConfig.java
│   │   └── RedisConfig.java
│   ├── controller/
│   │   ├── KPIController.java
│   │   ├── OrderQualityController.java
│   │   ├── FinancialController.java
│   │   └── CostController.java
│   ├── service/
│   │   ├── KPIService.java
│   │   └── impl/
│   │       └── KPIServiceImpl.java
│   ├── repository/
│   │   ├── SalesOrderRepository.java
│   │   └── CustomerRepository.java
│   ├── entity/
│   │   ├── SalesOrder.java
│   │   ├── Customer.java
│   │   └── Product.java
│   ├── dto/
│   │   ├── KPICardDTO.java
│   │   └── FilterParamsDTO.java
│   └── mapper/
│       ├── SalesOrderMapper.java
│       └── ReportMapper.xml
├── src/main/resources/
│   ├── application.yml
│   └── mapper/
└── pom.xml
```

### 2. pom.xml依赖
```xml
<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>com.baomidou</groupId>
        <artifactId>mybatis-plus-boot-starter</artifactId>
        <version>3.5.5</version>
    </dependency>
    <dependency>
        <groupId>com.microsoft.sqlserver</groupId>
        <artifactId>mssql-jdbc</artifactId>
        <scope>runtime</scope>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-redis</artifactId>
    </dependency>
    <dependency>
        <groupId>org.projectlombok</groupId>
        <artifactId>lombok</artifactId>
        <optional>true</optional>
    </dependency>
</dependencies>
```

### 3. application.yml配置
```yaml
server:
  port: 3001

spring:
  datasource:
    driver-class-name: com.microsoft.sqlserver.jdbc.SQLServerDriver
    url: jdbc:sqlserver://${DB_SERVER:localhost}:1433;databaseName=${DB_NAME:K3_ERP};encrypt=true;trustServerCertificate=false
    username: ${DB_USER:sa}
    password: ${DB_PASSWORD:your-password}
  
  redis:
    host: ${REDIS_HOST:localhost}
    port: ${REDIS_PORT:6379}
    password: ${REDIS_PASSWORD:}
    database: 0

mybatis-plus:
  mapper-locations: classpath:mapper/*.xml
  configuration:
    map-underscore-to-camel-case: true
```

### 4. 实体类示例
```java
@Data
@TableName("SalesOrder")
public class SalesOrder {
    @TableId(type = IdType.ASSIGN_UUID)
    private String orderId;
    private String customerId;
    private String productId;
    private BigDecimal amount;
    private BigDecimal standardCost;
    private BigDecimal actualCost;
    private LocalDateTime orderDate;
    private LocalDateTime planDeliveryDate;
    private LocalDateTime actualDeliveryDate;
    private String status;
}
```

### 5. Mapper示例
```java
@Mapper
public interface ReportMapper {
    
    @Select("""
        SELECT 
            AVG(CASE 
                WHEN #{dataSource} = 'standard' THEN (amount - standard_cost) / amount * 100
                WHEN #{dataSource} = 'actual' THEN (amount - actual_cost) / amount * 100
                ELSE (amount - standard_cost) / amount * 100
            END) as avgMargin
        FROM sales_order
        WHERE order_date BETWEEN #{startDate} AND #{endDate}
          AND status != 'Cancelled'
    """)
    BigDecimal selectAverageMargin(
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate,
        @Param("dataSource") String dataSource
    );

    @Select("""
        SELECT 
            COUNT(CASE WHEN DATEDIFF(day, plan_delivery_date, actual_delivery_date) <= 0 THEN 1 END) * 100.0 
            / COUNT(*) as deliveryRate,
            COUNT(CASE WHEN DATEDIFF(day, plan_delivery_date, actual_delivery_date) > 0 THEN 1 END) as overdueCount
        FROM sales_order
        WHERE order_date BETWEEN #{startDate} AND #{endDate}
          AND status = 'Completed'
    """)
    Map<String, Object> selectDeliveryRate(
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate
    );
}
```

### 6. Controller示例
```java
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class KPIController {

    private final KPIService kpiService;

    @GetMapping("/kpi")
    public ResponseEntity<List<KPICardDTO>> getKPIs(
            @RequestParam(defaultValue = "last3months") String timeRange,
            @RequestParam(defaultValue = "mixed") String dataSource) {
        
        FilterParams params = FilterParams.from(timeRange, dataSource);
        return ResponseEntity.ok(kpiService.getKPICards(params));
    }
}
```

---

## 五、数据库表结构参考（K3 ERP）

```sql
-- 核心表结构
-- 销售订单
CREATE TABLE SalesOrder (
    OrderId VARCHAR(50) PRIMARY KEY,
    CustomerId VARCHAR(50) NOT NULL,
    OrderDate DATETIME NOT NULL,
    Amount DECIMAL(18,2) NOT NULL,
    StandardCost DECIMAL(18,2),
    ActualCost DECIMAL(18,2),
    PlanDeliveryDate DATETIME,
    ActualDeliveryDate DATETIME,
    PaymentTerms VARCHAR(100),
    Status VARCHAR(20),
    CreateTime DATETIME DEFAULT GETDATE()
);

-- 客户档案
CREATE TABLE Customer (
    CustomerId VARCHAR(50) PRIMARY KEY,
    CustomerName NVARCHAR(200) NOT NULL,
    Contact NVARCHAR(50),
    Phone VARCHAR(50),
    CreditLevel VARCHAR(10),
    DSO INT -- 应收账款周转天数
);

-- 产品档案
CREATE TABLE Product (
    ProductId VARCHAR(50) PRIMARY KEY,
    ProductName NVARCHAR(200),
    Category VARCHAR(50),
    StandardCost DECIMAL(18,2),
    Unit VARCHAR(20)
);

-- 采购订单
CREATE TABLE PurchaseOrder (
    PurchaseId VARCHAR(50) PRIMARY KEY,
    SupplierId VARCHAR(50),
    OrderDate DATETIME,
    Amount DECIMAL(18,2),
    PaymentTerms VARCHAR(100),
    Status VARCHAR(20)
);

-- 应收账款
CREATE TABLE AccountsReceivable (
    ARId VARCHAR(50) PRIMARY KEY,
    CustomerId VARCHAR(50),
    OrderId VARCHAR(50),
    Amount DECIMAL(18,2),
    DueDate DATETIME,
    ExpectedDate DATETIME,
    Status VARCHAR(20)
);

-- 应付账款
CREATE TABLE AccountsPayable (
    APId VARCHAR(50) PRIMARY KEY,
    SupplierId VARCHAR(50),
    PurchaseId VARCHAR(50),
    Amount DECIMAL(18,2),
    DueDate DATETIME,
    Status VARCHAR(20)
);
```

---

## 六、下一步行动计划

### 短期（1-2周）
1. [ ] 确定数据库连接方案（Node.js或Spring Boot）
2. [ ] 配置SQL Server连接
3. [ ] 编写核心SQL查询
4. [ ] 替换模拟数据为真实数据

### 中期（2-4周）
1. [ ] 实现数据缓存（Redis）
2. [ ] 添加数据导出功能
3. [ ] 实现实时刷新
4. [ ] 添加预警通知中心

### 长期（1-2月）
1. [ ] 优化查询性能
2. [ ] 添加数据权限控制
3. [ ] 支持自定义看板
4. [ ] 移动端适配
