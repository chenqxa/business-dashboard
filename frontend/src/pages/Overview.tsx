import React from 'react';
import { Row, Col, Card, Table, Space, Tag } from 'antd';
import ReactECharts from 'echarts-for-react';
import PageKPI from '../components/PageKPI';
import KPIDetailDrawer from '../components/KPIDetailDrawer';
import type { KPIItem } from '../components/PageKPI';
import {
  useKPIData,
  useCashFlowForecast,
  useCustomerMatrix,
  useOrderFunnel,
  useOverdueOrders,
  useCostDeviation,
  useOrderQuality,
  useFinancialPressure
} from '../hooks/useQueries';
import {
  getCashFlowChartOption,
  getCustomerMatrixChartOption,
  getFunnelChartOption
} from '../components/charts/chartConfigs';

const Overview: React.FC = () => {
  const { data: kpiData } = useKPIData();
  const { data: cashFlowData } = useCashFlowForecast();
  const { data: customerData } = useCustomerMatrix();
  const { data: funnelData } = useOrderFunnel();
  const { data: overdueData } = useOverdueOrders();
  const { data: costData } = useCostDeviation();
  const { data: orderQuality } = useOrderQuality();
  const { data: financialData } = useFinancialPressure();

  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [selectedKpi, setSelectedKpi] = React.useState<KPIItem | null>(null);
  const [detailData, setDetailData] = React.useState<any>(null);

  const pageKPIs = React.useMemo(() => {
    if (!kpiData) return [];
    
    return kpiData.map(kpi => ({
      title: kpi.title,
      value: kpi.value,
      unit: kpi.unit,
      trend: kpi.trend,
      trendValue: kpi.trendValue,
      alert: kpi.alert,
      color: kpi.alert ? '#ff4d4f' : kpi.trend === 'up' ? '#52c41a' : '#faad14',
      detailType: kpi.id
    }));
  }, [kpiData]);

  const handleCardClick = (item: KPIItem, _index: number) => {
    setSelectedKpi(item);
    setDrawerOpen(true);

    let data: any = {};
    const kpi = kpiData?.find(k => k.id === item.detailType);

    switch (item.detailType) {
      case 'avgGrossMargin':
        data = {
          summary: {
            '当前毛利率': kpi?.value + '%',
            '环比变化': (kpi?.trendValue || 0) + '%',
            '预估偏差': kpi?.historical && kpi.forecast 
              ? (kpi.forecast[0] - kpi.value).toFixed(1) + '%' 
              : '-'
          },
          trend: kpi?.historical && kpi.forecast ? {
            xData: ['3月前', '2月前', '1月前', '本月', '下月', '下2月'],
            yData: [...(kpi.historical || []), kpi?.value, ...(kpi.forecast || [])],
            legend: ['毛利率']
          } : undefined,
          pieData: orderQuality?.marginDistribution.map(m => ({
            name: m.range,
            value: m.count
          })),
          list: orderQuality?.customerMarginRank.slice(0, 5).map(c => ({
            '客户': c.name,
            '毛利率': c.margin + '%',
            '订单数': c.orderCount
          }))
        };
        break;

      case 'deliveryRate':
        data = {
          summary: {
            '当前达成率': kpi?.value + '%',
            '环比变化': (kpi?.trendValue || 0) + '%',
            '异常订单': kpi?.abnormalOrders || 0
          },
          trend: orderQuality ? {
            xData: orderQuality.deliveryTrend.months,
            yData: orderQuality.deliveryTrend.rate,
            legend: ['达成率']
          } : undefined,
          pieData: orderQuality?.overdueReasons.map(r => ({
            name: r.reason,
            value: r.count
          })),
          list: overdueData?.map(o => ({
            '订单号': o.orderId,
            '客户': o.customer,
            '逾期天数': o.overdueDays,
            '严重度': o.severity === 'high' ? '高' : o.severity === 'medium' ? '中' : '低',
            '状态': o.status
          }))
        };
        break;

      case 'receivables':
        data = {
          summary: {
            '应收总额': kpi?.value,
            '30天内': kpi?.aging?.thirty || 0,
            '31-60天': kpi?.aging?.sixty || 0,
            '60天以上': kpi?.aging?.ninety || 0
          },
          trend: financialData ? {
            xData: financialData.months,
            yData: [2850000, 2780000, 2920000, 2680000, 2750000, 2856000],
            legend: ['应收账款']
          } : undefined,
          pieData: financialData?.aging.receivables.map(r => ({
            name: r.range,
            value: r.amount
          })),
          list: (() => {
            const now = new Date();
            const fmtDate = (offsetDays: number) => {
              const d = new Date(now.getTime() + offsetDays * 86400000);
              return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
            };
            return [
              { '客户': '华为技术', '应收金额': 520000, '账期': '30天内', '到期日': fmtDate(15) },
              { '客户': '比亚迪', '应收金额': 380000, '账期': '31-60天', '到期日': fmtDate(-10) },
              { '客户': '宁德时代', '应收金额': 295000, '账期': '30天内', '到期日': fmtDate(10) },
              { '客户': '立讯精密', '应收金额': 245000, '账期': '60天以上', '到期日': fmtDate(-45) },
              { '客户': '歌尔股份', '应收金额': 198000, '账期': '31-60天', '到期日': fmtDate(-20) }
            ];
          })()
        };
        break;

      case 'netCashFlow':
        data = {
          summary: {
            '预测净现金流': kpi?.value,
            '置信区间下限': kpi?.confidenceInterval?.[0] || 0,
            '置信区间上限': kpi?.confidenceInterval?.[1] || 0,
            '预警状态': kpi?.alert ? '资金缺口预警' : '正常'
          },
          trend: financialData ? {
            xData: financialData.months,
            yData: financialData.scenarios.baseline,
            yData2: financialData.scenarios.optimistic,
            legend: ['基准场景', '乐观场景']
          } : undefined,
          pieData: [
            { name: '预计回款', value: cashFlowData?.receivables.reduce((a, b) => a + b, 0) || 0 },
            { name: '预计付款', value: cashFlowData?.payments.reduce((a, b) => a + b, 0) || 0 }
          ],
          list: cashFlowData?.timeline.slice(0, 6).map((t, i) => ({
            '时间': t,
            '预计回款': cashFlowData.receivables[i],
            '预计付款': cashFlowData.payments[i],
            '净现金流': cashFlowData.netFlow[i]
          }))
        };
        break;
    }

    setDetailData(data);
  };

  const overdueColumns = [
    { title: '订单号', dataIndex: 'orderId', key: 'orderId', width: 120 },
    { title: '客户', dataIndex: 'customer', key: 'customer', width: 100 },
    { 
      title: '金额', 
      dataIndex: 'amount', 
      key: 'amount',
      width: 100,
      render: (v: number) => `¥${(v / 10000).toFixed(1)}万`
    },
    { 
      title: '逾期天数', 
      dataIndex: 'overdueDays', 
      key: 'overdueDays',
      width: 100,
      render: (v: number, record: any) => (
        <Tag color={record.severity === 'high' ? 'red' : record.severity === 'medium' ? 'orange' : 'blue'}>
          {v}天
        </Tag>
      )
    },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100 }
  ];

  const costColumns = [
    { title: '产品', dataIndex: 'name', key: 'name', width: 150 },
    { 
      title: '标准成本', 
      dataIndex: 'standardCost', 
      key: 'standardCost',
      width: 100,
      render: (v: number) => `¥${v}`
    },
    { 
      title: '实际成本', 
      dataIndex: 'actualCost', 
      key: 'actualCost',
      width: 100,
      render: (v: number) => `¥${v}`
    },
    { 
      title: '偏差率', 
      dataIndex: 'deviationRate', 
      key: 'deviationRate',
      width: 100,
      render: (v: number) => (
        <Tag color={v < -5 ? 'red' : 'orange'}>
          {v}%
        </Tag>
      )
    }
  ];

  return (
    <div style={{ padding: '24px', background: '#f0f2f5', minHeight: '100vh' }}>
      <PageKPI data={pageKPIs} onCardClick={handleCardClick} />

      <Row gutter={16} style={{ marginBottom: '16px' }}>
        <Col span={14}>
          <Card title="资金流预测时间轴" loading={!cashFlowData}>
            {cashFlowData && (
              <ReactECharts
                option={getCashFlowChartOption(cashFlowData)}
                style={{ height: '350px' }}
              />
            )}
          </Card>
        </Col>
        <Col span={10}>
          <Card title="客户盈利矩阵" loading={!customerData}>
            {customerData && (
              <ReactECharts
                option={getCustomerMatrixChartOption(customerData)}
                style={{ height: '350px' }}
              />
            )}
            <div style={{ marginTop: '8px', fontSize: '12px', color: '#8c8c8c' }}>
              <Space>
                <Tag color="#52c41a">达成率 ≥90%</Tag>
                <Tag color="#faad14">达成率 75-90%</Tag>
                <Tag color="#ff4d4f">达成率 &lt;75%</Tag>
              </Space>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={8}>
          <Card title="订单-采购转化漏斗" loading={!funnelData}>
            {funnelData && (
              <ReactECharts
                option={getFunnelChartOption(funnelData)}
                style={{ height: '280px' }}
              />
            )}
          </Card>
        </Col>
        <Col span={8}>
          <Card title="逾期订单TOP5" loading={!overdueData}>
            {overdueData && (
              <Table
                columns={overdueColumns}
                dataSource={overdueData}
                pagination={false}
                size="small"
                rowKey="orderId"
              />
            )}
          </Card>
        </Col>
        <Col span={8}>
          <Card title="成本偏差TOP5产品" loading={!costData}>
            {costData && (
              <Table
                columns={costColumns}
                dataSource={costData}
                pagination={false}
                size="small"
                rowKey="productId"
              />
            )}
          </Card>
        </Col>
      </Row>

      <KPIDetailDrawer
        open={drawerOpen}
        kpiItem={selectedKpi}
        detailData={detailData}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
};

export default Overview;
