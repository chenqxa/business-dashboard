import React from 'react';
import { Card, Statistic, Badge, Space, Button, Modal } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined, InfoCircleOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import type { KPICard as KPICardType } from '../types';

interface Props {
  data: KPICardType[];
}

const KPICard: React.FC<Props> = ({ data }) => {
  const [selectedKpi, setSelectedKpi] = React.useState<KPICardType | null>(null);

  const formatValue = (value: number, unit: string) => {
    if (unit === '%') return `${value.toFixed(1)}%`;
    if (unit === '元') {
      if (Math.abs(value) >= 10000) {
        return `${(value / 10000).toFixed(1)}万`;
      }
      return value.toFixed(0);
    }
    return value.toString();
  };

  const getTrendIcon = (trend: string) => {
    return trend === 'up' ? <ArrowUpOutlined /> : <ArrowDownOutlined />;
  };

  const getTrendColor = (trend: string, isNegative = false) => {
    if (isNegative) {
      return trend === 'down' ? '#52c41a' : '#ff4d4f';
    }
    return trend === 'up' ? '#52c41a' : '#ff4d4f';
  };

  const isNegativeIndicator = (id: string) => {
    return id === 'netCashFlow';
  };

  const getKpiTrendChartOption = (kpi: KPICardType) => {
    const months = ['4月前', '3月前', '2月前', '1月前', '本月', '下月', '下2月'];
    const historical = kpi.historical || [];
    const forecast = kpi.forecast || [];
    const allValues = [...historical, kpi.value, ...forecast];

    return {
      tooltip: {
        trigger: 'axis'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '10%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: months.slice(0, allValues.length)
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          formatter: kpi.unit === '%' ? '{value}%' : (v: number) => (v / 10000).toFixed(0) + '万'
        }
      },
      series: [
        {
          type: 'line',
          data: allValues,
          smooth: true,
          itemStyle: {
            color: '#667eea'
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(102,126,234,0.3)' },
                { offset: 1, color: 'rgba(102,126,234,0.05)' }
              ]
            }
          }
        }
      ]
    };
  };

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        {data.map((kpi) => (
          <Badge.Ribbon 
            key={kpi.id}
            text={kpi.alert ? '预警' : undefined}
            color={kpi.alert ? '#ff4d4f' : undefined}
          >
            <Card
              hoverable
              onClick={() => setSelectedKpi(kpi)}
              style={{ 
                borderColor: kpi.alert ? '#ff4d4f' : undefined,
                cursor: 'pointer'
              }}
            >
              <Statistic
                title={
                  <Space>
                    <span>{kpi.title}</span>
                    {kpi.id === 'avgGrossMargin' && (
                      <Button size="small" type="link" icon={<InfoCircleOutlined />}>
                        预估
                      </Button>
                    )}
                  </Space>
                }
                value={formatValue(kpi.value, kpi.unit)}
                suffix={kpi.unit !== '%' && kpi.unit !== '元' ? kpi.unit : undefined}
                valueStyle={{ 
                  color: kpi.alert ? '#ff4d4f' : getTrendColor(kpi.trend, isNegativeIndicator(kpi.id)),
                  fontSize: '28px'
                }}
              />
              <div style={{ marginTop: '8px', fontSize: '12px', color: '#8c8c8c' }}>
                <span style={{ marginRight: '16px' }}>
                  {getTrendIcon(kpi.trend)} 
                  <span style={{ 
                    marginLeft: '4px',
                    color: getTrendColor(kpi.trend, isNegativeIndicator(kpi.id))
                  }}>
                    {Math.abs(kpi.trendValue)}%
                  </span>
                </span>
                {kpi.abnormalOrders && (
                  <span style={{ color: '#ff4d4f' }}>
                    异常订单: {kpi.abnormalOrders}笔
                  </span>
                )}
              </div>
            </Card>
          </Badge.Ribbon>
        ))}
      </div>

      <Modal
        title={selectedKpi?.title}
        open={!!selectedKpi}
        onCancel={() => setSelectedKpi(null)}
        footer={null}
        width={800}
      >
        {selectedKpi && (
          <div>
            <ReactECharts
              option={getKpiTrendChartOption(selectedKpi)}
              style={{ height: '300px' }}
            />
            {selectedKpi.id === 'receivables' && selectedKpi.aging && (
              <div style={{ marginTop: '16px' }}>
                <h4>账期分布</h4>
                <Space size="large">
                  <div>
                    <div style={{ color: '#52c41a' }}>0-30天</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                      ¥{(selectedKpi.aging.thirty / 10000).toFixed(0)}万
                    </div>
                  </div>
                  <div>
                    <div style={{ color: '#1890ff' }}>31-60天</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                      ¥{(selectedKpi.aging.sixty / 10000).toFixed(0)}万
                    </div>
                  </div>
                  <div>
                    <div style={{ color: '#faad14' }}>61-90天</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                      ¥{(selectedKpi.aging.ninety / 10000).toFixed(0)}万
                    </div>
                  </div>
                </Space>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
};

export default KPICard;
