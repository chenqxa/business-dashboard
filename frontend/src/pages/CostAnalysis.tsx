import React from 'react';
import { Row, Col, Card, Table, Tag } from 'antd';
import ReactECharts from 'echarts-for-react';
import PageKPI from '../components/PageKPI';
import KPIDetailDrawer from '../components/KPIDetailDrawer';
import type { KPIItem } from '../components/PageKPI';
import { useCostAnalysis } from '../hooks/useQueries';
import {
  getDeviationTrendChartOption,
  getSupplierImpactChartOption
} from '../components/charts/chartConfigs';

const CostAnalysis: React.FC = () => {
  const { data: costData, isLoading } = useCostAnalysis();

  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [selectedKpi, setSelectedKpi] = React.useState<KPIItem | null>(null);
  const [detailData, setDetailData] = React.useState<any>(null);

  const pageKPIs = React.useMemo(() => {
    if (!costData) return [];

    const totalStandardCost = costData.productDeviation.reduce((a, b) => a + b.standard, 0);
    const totalActualCost = costData.productDeviation.reduce((a, b) => a + b.actual, 0);
    const avgDeviationRate = (totalActualCost - totalStandardCost) / totalStandardCost * 100;
    const abnormalProductCount = costData.productDeviation.filter(item => item.deviation < -5).length;

    // 模拟环比数据
    const prevStandardCost = Math.round(totalStandardCost * 0.95);
    const prevActualCost = Math.round(totalActualCost * 0.92);
    const prevDeviationRate = avgDeviationRate - 1.5;
    const prevAbnormalCount = Math.max(0, abnormalProductCount - 1);

    const calcTrend = (current: number, prev: number) => {
      const change = ((current - prev) / prev * 100);
      return {
        trend: change >= 0 ? 'up' as const : 'down' as const,
        trendValue: parseFloat(Math.abs(change).toFixed(1))
      };
    };

    return [
      {
        title: '标准成本总额',
        value: totalStandardCost,
        unit: '元',
        color: '#667eea',
        detailType: 'standardCost',
        ...calcTrend(totalStandardCost, prevStandardCost),
        subValue: `上月 ${(prevStandardCost / 10000).toFixed(0)}万`
      },
      {
        title: '实际成本总额',
        value: totalActualCost,
        unit: '元',
        color: '#1890ff',
        detailType: 'actualCost',
        ...calcTrend(totalActualCost, prevActualCost),
        subValue: `上月 ${(prevActualCost / 10000).toFixed(0)}万`
      },
      {
        title: '成本偏差率',
        value: avgDeviationRate.toFixed(1),
        unit: '%',
        color: avgDeviationRate < -5 ? '#ff4d4f' : avgDeviationRate < -3 ? '#faad14' : '#52c41a',
        detailType: 'deviationRate',
        ...calcTrend(avgDeviationRate, prevDeviationRate),
        subValue: `上月 ${prevDeviationRate.toFixed(1)}%`
      },
      {
        title: '异常产品数',
        value: abnormalProductCount,
        unit: '个',
        alert: abnormalProductCount >= 3,
        color: abnormalProductCount >= 3 ? '#ff4d4f' : abnormalProductCount >= 1 ? '#faad14' : '#52c41a',
        detailType: 'abnormalProducts',
        ...calcTrend(abnormalProductCount, prevAbnormalCount),
        subValue: `上月 ${prevAbnormalCount}个`
      }
    ];
  }, [costData]);

  const handleCardClick = (item: KPIItem) => {
    setSelectedKpi(item);
    setDrawerOpen(true);

    let data: any = {};

    switch (item.detailType) {
      case 'standardCost':
        data = {
          summary: {
            '标准成本总额': item.value,
            '涉及产品数': costData?.productDeviation.length || 0,
            '平均标准成本': Math.round((item.value as number) / (costData?.productDeviation.length || 1))
          },
          trend: costData ? {
            xData: costData.deviationTrend.months,
            yData: costData.productDeviation.map(p => p.standard),
            legend: ['标准成本']
          } : undefined,
          pieData: costData?.productDeviation.map(p => ({
            name: p.product.slice(0, 6),
            value: p.standard
          })),
          list: costData?.productDeviation.map(p => ({
            '产品': p.product,
            '标准成本': p.standard,
            '偏差率': p.deviation + '%'
          }))
        };
        break;

      case 'actualCost':
        data = {
          summary: {
            '实际成本总额': item.value,
            '涉及产品数': costData?.productDeviation.length || 0,
            '平均实际成本': Math.round((item.value as number) / (costData?.productDeviation.length || 1))
          },
          trend: costData ? {
            xData: costData.deviationTrend.months,
            yData: costData.productDeviation.map(p => p.actual),
            legend: ['实际成本']
          } : undefined,
          pieData: costData?.productDeviation.map(p => ({
            name: p.product.slice(0, 6),
            value: p.actual
          })),
          list: costData?.productDeviation.map(p => ({
            '产品': p.product,
            '实际成本': p.actual,
            '偏差率': p.deviation + '%'
          }))
        };
        break;

      case 'deviationRate':
        data = {
          summary: {
            '平均偏差率': item.value + '%',
            '最大偏差': Math.min(...(costData?.productDeviation.map(p => p.deviation) || [])) + '%',
            '最小偏差': Math.max(...(costData?.productDeviation.map(p => p.deviation) || [])) + '%'
          },
          trend: costData ? {
            xData: costData.deviationTrend.months,
            yData: costData.deviationTrend.rate,
            legend: ['偏差率']
          } : undefined,
          pieData: costData?.deviationReasons.map(r => ({
            name: r.reason,
            value: r.amount
          })),
          list: costData?.productDeviation.map(p => ({
            '产品': p.product,
            '标准成本': p.standard,
            '实际成本': p.actual,
            '偏差率': p.deviation + '%'
          }))
        };
        break;

      case 'abnormalProducts':
        const abnormalProducts = costData?.productDeviation.filter(p => p.deviation < -5) || [];
        data = {
          summary: {
            '异常产品数': abnormalProducts.length,
            '总偏差金额': abnormalProducts.reduce((a, b) => a + (b.actual - b.standard), 0),
            '平均偏差': abnormalProducts.length > 0 
              ? (abnormalProducts.reduce((a, b) => a + b.deviation, 0) / abnormalProducts.length).toFixed(1) + '%'
              : '0%'
          },
          pieData: abnormalProducts.map(p => ({
            name: p.product.slice(0, 6),
            value: Math.abs(p.deviation)
          })),
          list: abnormalProducts.map(p => ({
            '产品': p.product,
            '标准成本': p.standard,
            '实际成本': p.actual,
            '偏差率': p.deviation + '%',
            '状态': '异常'
          }))
        };
        break;
    }

    setDetailData(data);
  };

  const productColumns = [
    { title: '产品', dataIndex: 'product', key: 'product', width: 150 },
    { 
      title: '标准成本', 
      dataIndex: 'standard', 
      key: 'standard',
      width: 100,
      render: (v: number) => `¥${v}`
    },
    { 
      title: '实际成本', 
      dataIndex: 'actual', 
      key: 'actual',
      width: 100,
      render: (v: number) => `¥${v}`
    },
    { 
      title: '偏差率', 
      dataIndex: 'deviation', 
      key: 'deviation',
      width: 100,
      render: (v: number) => (
        <Tag color={v < -5 ? 'red' : 'orange'}>
          {v}%
        </Tag>
      )
    }
  ];

  const reasonColumns = [
    { title: '原因', dataIndex: 'reason', key: 'reason', width: 150 },
    { 
      title: '金额', 
      dataIndex: 'amount', 
      key: 'amount',
      width: 100,
      render: (v: number) => `¥${(v / 10000).toFixed(0)}万`
    },
    { 
      title: '占比', 
      dataIndex: 'percentage', 
      key: 'percentage',
      width: 100,
      render: (v: number) => `${v}%`
    }
  ];

  return (
    <div style={{ padding: '24px', background: '#f0f2f5', minHeight: '100vh' }}>
      <PageKPI data={pageKPIs} onCardClick={handleCardClick} />

      <Row gutter={16} style={{ marginBottom: '16px' }}>
        <Col span={14}>
          <Card title="产品维度成本偏差" loading={isLoading}>
            {costData && (
              <Table
                columns={productColumns}
                dataSource={costData.productDeviation}
                pagination={false}
                size="small"
                rowKey="product"
              />
            )}
          </Card>
        </Col>
        <Col span={10}>
          <Card title="成本偏差趋势" loading={isLoading}>
            {costData && (
              <ReactECharts
                option={getDeviationTrendChartOption(costData.deviationTrend)}
                style={{ height: '300px' }}
              />
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: '16px' }}>
        <Col span={12}>
          <Card title="偏差原因分类" loading={isLoading}>
            {costData && (
              <>
                <Table
                  columns={reasonColumns}
                  dataSource={costData.deviationReasons}
                  pagination={false}
                  size="small"
                  rowKey="reason"
                />
                <div style={{ marginTop: '16px' }}>
                  <ReactECharts
                    option={{
                      tooltip: { trigger: 'item' },
                      legend: { orient: 'vertical', right: '5%', top: 'center' },
                      series: [{
                        type: 'pie',
                        radius: ['40%', '70%'],
                        center: ['35%', '50%'],
                        data: costData.deviationReasons.map(item => ({
                          name: item.reason,
                          value: item.amount
                        })),
                        itemStyle: {
                          color: (params: any) => {
                            const colors = ['#ff4d4f', '#faad14', '#1890ff', '#667eea'];
                            return colors[params.dataIndex];
                          }
                        }
                      }]
                    }}
                    style={{ height: '200px' }}
                  />
                </div>
              </>
            )}
          </Card>
        </Col>
        <Col span={12}>
          <Card title="供应商成本影响分析" loading={isLoading}>
            {costData && (
              <ReactECharts
                option={getSupplierImpactChartOption(costData.supplierImpact)}
                style={{ height: '350px' }}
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

export default CostAnalysis;
