import React from 'react';
import { Row, Col, Card, Table, Tag, Space } from 'antd';
import ReactECharts from 'echarts-for-react';
import PageKPI from '../components/PageKPI';
import KPIDetailDrawer from '../components/KPIDetailDrawer';
import type { KPIItem } from '../components/PageKPI';
import { useFinancialPressure, useOrderFunnel, useKPIData } from '../hooks/useQueries';
import {
  getMultiScenarioChartOption,
  getAgingChartOption,
  getDSOChartOption
} from '../components/charts/chartConfigs';

const FinancialPressure: React.FC = () => {
  const { data: financialData, isLoading } = useFinancialPressure();
  const { data: funnelData } = useOrderFunnel();
  const { data: kpiData } = useKPIData();

  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [selectedKpi, setSelectedKpi] = React.useState<KPIItem | null>(null);
  const [detailData, setDetailData] = React.useState<any>(null);

  const pageKPIs = React.useMemo(() => {
    if (!financialData || !funnelData || !kpiData) return [];

    const receivables = kpiData.find(k => k.id === 'receivables');
    
    const totalReceivables = financialData.aging.receivables.reduce((a, b) => a + b.amount, 0);
    const totalPayables = financialData.aging.payables.reduce((a, b) => a + b.amount, 0);
    
    const avgDSO = financialData.dsoRank.reduce((a, b) => a + b.dso, 0) / financialData.dsoRank.length;
    
    const orderToPurchaseRate = funnelData.conversionRates[funnelData.conversionRates.length - 1];

    // 模拟环比数据
    const prevReceivables = Math.round(totalReceivables * 1.05);
    const prevPayables = Math.round(totalPayables * 1.03);
    const prevDSO = avgDSO - 2;
    const prevConversionRate = orderToPurchaseRate - 3.2;

    const calcTrend = (current: number, prev: number) => {
      const change = ((current - prev) / prev * 100);
      return {
        trend: change >= 0 ? 'up' as const : 'down' as const,
        trendValue: parseFloat(Math.abs(change).toFixed(1))
      };
    };

    return [
      {
        title: '应收账款余额',
        value: receivables?.value || totalReceivables,
        unit: '元',
        color: '#667eea',
        detailType: 'receivables',
        ...calcTrend(totalReceivables, prevReceivables),
        subValue: `上月 ${(prevReceivables / 10000).toFixed(0)}万`
      },
      {
        title: '应付账款余额',
        value: totalPayables,
        unit: '元',
        color: '#1890ff',
        detailType: 'payables',
        ...calcTrend(totalPayables, prevPayables),
        subValue: `上月 ${(prevPayables / 10000).toFixed(0)}万`
      },
      {
        title: '平均DSO',
        value: avgDSO.toFixed(0),
        unit: '天',
        color: avgDSO > 45 ? '#ff4d4f' : avgDSO > 40 ? '#faad14' : '#52c41a',
        detailType: 'dso',
        ...calcTrend(avgDSO, prevDSO),
        subValue: `上月 ${prevDSO.toFixed(0)}天`
      },
      {
        title: '订单-采购转化率',
        value: orderToPurchaseRate.toFixed(1),
        unit: '%',
        color: orderToPurchaseRate >= 90 ? '#52c41a' : orderToPurchaseRate >= 80 ? '#faad14' : '#ff4d4f',
        detailType: 'conversion',
        ...calcTrend(orderToPurchaseRate, prevConversionRate),
        subValue: `上月 ${prevConversionRate.toFixed(1)}%`
      }
    ];
  }, [financialData, funnelData, kpiData]);

  const handleCardClick = (item: KPIItem) => {
    setSelectedKpi(item);
    setDrawerOpen(true);

    let data: any = {};

    switch (item.detailType) {
      case 'receivables':
        data = {
          summary: {
            '应收账款总额': item.value,
            '30天内': financialData?.aging.receivables[0].amount || 0,
            '31-60天': financialData?.aging.receivables[1].amount || 0,
            '60天以上': (financialData?.aging.receivables[2].amount || 0) + (financialData?.aging.receivables[3].amount || 0)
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
          list: [
            { '客户': '华为技术', '应收金额': 520000, '账期': '30天内', '到期日': '2024-02-15' },
            { '客户': '比亚迪', '应收金额': 380000, '账期': '31-60天', '到期日': '2024-01-20' },
            { '客户': '宁德时代', '应收金额': 295000, '账期': '30天内', '到期日': '2024-02-10' },
            { '客户': '立讯精密', '应收金额': 245000, '账期': '60天以上', '到期日': '2023-12-15' },
            { '客户': '歌尔股份', '应收金额': 198000, '账期': '31-60天', '到期日': '2024-01-25' }
          ]
        };
        break;

      case 'payables':
        data = {
          summary: {
            '应付账款总额': item.value,
            '30天内': financialData?.aging.payables[0].amount || 0,
            '31-60天': financialData?.aging.payables[1].amount || 0,
            '60天以上': (financialData?.aging.payables[2].amount || 0) + (financialData?.aging.payables[3].amount || 0)
          },
          trend: financialData ? {
            xData: financialData.months,
            yData: [2350000, 2280000, 2420000, 2180000, 2250000, 2356000],
            legend: ['应付账款']
          } : undefined,
          pieData: financialData?.aging.payables.map(r => ({
            name: r.range,
            value: r.amount
          })),
          list: [
            { '供应商': '供应商A', '应付金额': 420000, '账期': '30天内', '到期日': '2024-02-10' },
            { '供应商': '供应商B', '应付金额': 380000, '账期': '30天内', '到期日': '2024-02-15' },
            { '供应商': '供应商C', '应付金额': 295000, '账期': '31-60天', '到期日': '2024-01-25' },
            { '供应商': '供应商D', '应付金额': 245000, '账期': '60天以上', '到期日': '2023-12-20' },
            { '供应商': '供应商E', '应付金额': 198000, '账期': '31-60天', '到期日': '2024-01-30' }
          ]
        };
        break;

      case 'dso':
        data = {
          summary: {
            '平均DSO': item.value + '天',
            '最短DSO': Math.min(...(financialData?.dsoRank.map(d => d.dso) || [])),
            '最长DSO': Math.max(...(financialData?.dsoRank.map(d => d.dso) || []))
          },
          trend: financialData ? {
            xData: financialData.months,
            yData: [42, 44, 41, 45, 43, 44],
            legend: ['DSO']
          } : undefined,
          list: financialData?.dsoRank.map(d => ({
            '客户': d.name,
            'DSO(天)': d.dso,
            '等级': d.dso > 45 ? '高风险' : d.dso > 40 ? '中等' : '正常'
          }))
        };
        break;

      case 'conversion':
        data = {
          summary: {
            '转化率': item.value + '%',
            '销售订单': funnelData?.values[0] || 0,
            '实际到货': funnelData?.values[4] || 0
          },
          pieData: funnelData?.stages.map((s, i) => ({
            name: s,
            value: funnelData.values[i]
          })),
          list: funnelData?.stages.map((stage, i) => ({
            '阶段': stage,
            '金额': funnelData.values[i],
            '转化率': funnelData.conversionRates[i] + '%'
          }))
        };
        break;
    }

    setDetailData(data);
  };

  const abnormalColumns = [
    { title: '订单号', dataIndex: 'orderId', key: 'orderId', width: 120 },
    { 
      title: '类型', 
      dataIndex: 'type', 
      key: 'type',
      width: 100,
      render: (v: string) => (
        <Tag color={v === '采购缺失' ? 'red' : 'orange'}>
          {v}
        </Tag>
      )
    },
    { 
      title: '金额', 
      dataIndex: 'amount', 
      key: 'amount',
      width: 100,
      render: (v: number) => `¥${(v / 10000).toFixed(1)}万`
    },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100 }
  ];

  return (
    <div style={{ padding: '24px', background: '#f0f2f5', minHeight: '100vh' }}>
      <PageKPI data={pageKPIs} onCardClick={handleCardClick} />

      <Row gutter={16} style={{ marginBottom: '16px' }}>
        <Col span={24}>
          <Card title="资金流预测（多场景）" loading={isLoading}>
            {financialData && (
              <>
                <ReactECharts
                  option={getMultiScenarioChartOption({
                    months: financialData.months,
                    ...financialData.scenarios
                  })}
                  style={{ height: '350px' }}
                />
                <div style={{ marginTop: '16px', textAlign: 'center' }}>
                  <Space size="large">
                    <div>
                      <div style={{ fontSize: '12px', color: '#8c8c8c' }}>基准场景净现金流</div>
                      <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#667eea' }}>
                        -{Math.abs(financialData.scenarios.baseline.reduce((a, b) => a + b, 0) / 10000).toFixed(0)}万
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#8c8c8c' }}>乐观场景净现金流</div>
                      <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#52c41a' }}>
                        -{Math.abs(financialData.scenarios.optimistic.reduce((a, b) => a + b, 0) / 10000).toFixed(0)}万
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#8c8c8c' }}>悲观场景净现金流</div>
                      <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#ff4d4f' }}>
                        -{Math.abs(financialData.scenarios.pessimistic.reduce((a, b) => a + b, 0) / 10000).toFixed(0)}万
                      </div>
                    </div>
                  </Space>
                </div>
              </>
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: '16px' }}>
        <Col span={16}>
          <Card title="订单-采购匹配分析" loading={isLoading}>
            {financialData && (
              <ReactECharts
                option={{
                  tooltip: { trigger: 'axis' },
                  legend: { data: ['订单金额', '采购金额'], bottom: 0 },
                  grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
                  xAxis: { type: 'category', data: financialData.orderPurchase.months },
                  yAxis: {
                    type: 'value',
                    axisLabel: { formatter: (v: number) => (v / 10000).toFixed(0) + '万' }
                  },
                  series: [
                    {
                      name: '订单金额',
                      type: 'bar',
                      data: financialData.orderPurchase.orderAmount,
                      itemStyle: { color: '#667eea' }
                    },
                    {
                      name: '采购金额',
                      type: 'bar',
                      data: financialData.orderPurchase.purchaseAmount,
                      itemStyle: { color: '#52c41a' }
                    }
                  ]
                }}
                style={{ height: '300px' }}
              />
            )}
          </Card>
        </Col>
        <Col span={8}>
          <Card title="异常订单列表" loading={isLoading}>
            {financialData && (
              <Table
                columns={abnormalColumns}
                dataSource={financialData.abnormalOrders}
                pagination={false}
                size="small"
                rowKey="orderId"
              />
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: '16px' }}>
        <Col span={12}>
          <Card title="应收账款账期分布" loading={isLoading}>
            {financialData && (
              <ReactECharts
                option={getAgingChartOption(financialData.aging.receivables, true)}
                style={{ height: '300px' }}
              />
            )}
          </Card>
        </Col>
        <Col span={12}>
          <Card title="应付账款账期分布" loading={isLoading}>
            {financialData && (
              <ReactECharts
                option={getAgingChartOption(financialData.aging.payables, false)}
                style={{ height: '300px' }}
              />
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Card title="客户DSO排名" loading={isLoading}>
            {financialData && (
              <ReactECharts
                option={getDSOChartOption(financialData.dsoRank)}
                style={{ height: '250px' }}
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

export default FinancialPressure;
