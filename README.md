# Business Dashboard

企业业务数据仪表盘，展示订单、毛利、交付、资金压力等核心业务指标。

## 功能特性

- 📊 **概览页**：KPI 卡片、现金流预测、客户矩阵、订单漏斗、逾期订单
- 💰 **资金压力**：应收账款、应付账款、DSO 分析、多场景现金流预测
- 📈 **订单质量**：毛利率分析、交付达成率、交付周期、开票金额
- 💵 **成本分析**：标准成本 vs 实际成本、偏差分析、供应商影响
- 🔔 **预警中心**：逾期预警、资金预警、成本预警

## 技术栈

- **前端**：React 19 + TypeScript + Vite + Ant Design + ECharts
- **后端**：Node.js + Express + SQL Server (mssql)
- **部署**：Docker + Docker Compose

## 快速开始

### 方式一：Docker 部署（推荐）

```bash
# 克隆项目
git clone https://github.com/yourusername/business-dashboard.git
cd business-dashboard

# 设置环境变量（数据库连接）
export DB_SERVER=your-sql-server
export DB_NAME=your-database
export DB_USER=your-username
export DB_PASSWORD=your-password

# 启动服务
docker-compose up -d

# 访问 http://localhost:8080
```

### 方式二：源码运行

```bash
# 启动后端
cd backend
npm install
npm start

# 启动前端（新终端）
cd frontend
npm install
npm run dev

# 访问 http://localhost:5231
```

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `DB_SERVER` | SQL Server 地址 | localhost |
| `DB_PORT` | SQL Server 端口 | 1433 |
| `DB_NAME` | 数据库名称 | master |
| `DB_USER` | 数据库用户名 | sa |
| `DB_PASSWORD` | 数据库密码 | - |
| `DB_ENCRYPT` | 启用加密 | false |

## Docker 镜像

### 从 Docker Hub 拉取

```bash
# 后端
docker pull yourusername/dashboard-backend:latest

# 前端
docker pull yourusername/dashboard-frontend:latest
```

### 使用 Docker Compose

```yaml
version: '3.8'

services:
  backend:
    image: yourusername/dashboard-backend:latest
    ports:
      - "3001:3001"
    environment:
      - DB_SERVER=${DB_SERVER}
      - DB_NAME=${DB_NAME}
      - DB_USER=${DB_USER}
      - DB_PASSWORD=${DB_PASSWORD}

  frontend:
    image: yourusername/dashboard-frontend:latest
    ports:
      - "8080:80"
    depends_on:
      - backend
```

## 项目结构

```
projects/
├── backend/           # Node.js 后端服务
│   ├── server.js      # 主服务入口
│   ├── Dockerfile     # 后端 Docker 配置
│   └── ...
├── frontend/          # React 前端应用
│   ├── src/           # 源码目录
│   ├── Dockerfile     # 前端 Docker 配置
│   └── ...
└── docker-compose.yml # Docker Compose 配置
```

## API 接口

| 接口 | 说明 |
|------|------|
| `GET /api/kpi` | KPI 数据 |
| `GET /api/cash-flow-forecast` | 现金流预测 |
| `GET /api/customer-matrix` | 客户矩阵 |
| `GET /api/order-funnel` | 订单漏斗 |
| `GET /api/order-quality` | 订单质量 |
| `GET /api/financial-pressure` | 资金压力 |
| `GET /api/cost-analysis` | 成本分析 |
| `GET /api/alerts` | 预警信息 |

## 许可证

MIT
