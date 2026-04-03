import React from 'react';
import { Drawer, Table, Row, Col, Card, Space, Tag, Empty, Button, message, Progress, Divider } from 'antd';
import { DownloadOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import type { KPIItem } from './PageKPI';

interface DetailData {
  summary?: Record<string, any>;
  trend?: {
    xData: string[];
    yData: number[];
    yData2?: number[];
    legend?: string[];
  };
  comparisonTrend?: {
    xData: string[];
    yData: number[];
    yData2: number[];
    legend: string[];
  };
  list?: any[];
  pieData?: Array<{ name: string; value: number }>;
}

interface Props {
  open: boolean;
  kpiItem: KPIItem | null;
  detailData: DetailData | null;
  onClose: () => void;
  drillMonth?: string | null;
}

const palette = {
  primary: '#5B5FDE',
  cyan: '#06B6D4',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
  purple: '#8B5CF6',
  border: '#E5E7EB',
  bg: '#F9FAFB',
  textPrimary: '#1F2937',
  textSecondary: '#6B7280',
};

const exportToCSV = (data: any[], filename: string) => {
  if (!data || data.length === 0) { message.warning('暂无数据可导出'); return; }
  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map(row => headers.map(h => {
      const val = row[h] ?? '';
      return typeof val === 'string' && val.includes(',') ? `"${val}"` : val;
    }).join(','))
  ];
  const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `${filename}_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click(); URL.revokeObjectURL(url);
  message.success(`已导出 ${data.length} 条记录`);
};

const formatNum = (val: any, key = '') => {
  if (typeof val === 'string') return val;
  if (typeof val !== 'number') return String(val ?? '-');
  if (key.includes('率') || key.includes('%') || String(val).includes('%')) return `${val.toFixed(1)}%`;
  if (key.includes('金额') || key.includes('成本') || key.includes('金')) {
    if (Math.abs(val) >= 100000000) return `¥${(val / 100000000).toFixed(2)}亿`;
    if (Math.abs(val) >= 10000) return `¥${(val / 10000).toFixed(1)}万`;
    return `¥${val.toLocaleString()}`;
  }
  if (key.includes('天') || key.includes('期')) return `${val.toFixed(1)}天`;
  if (key.includes('数') || key.includes('笔') || key.includes('个')) return String(Math.round(val));
  return val.toLocaleString();
};

const KPIDetailDrawer: React.FC<Props> = ({ open, kpiItem, detailData, onClose }) => {
  if (!kpiItem) return null;

  const renderFormulaCard = () => {
    if (!kpiItem.tip) return null;
    return (
      <div style={{
        background: 'linear-gradient(135deg,#EFF6FF,#F0FDF4)',
        border: '1px solid #BFDBFE',
        borderRadius: 12, padding: '12px 16px', marginBottom: 16
      }}>
        <div style={{ fontSize: 12, color: '#1D4ED8', fontWeight: 700, marginBottom: 6 }}>
          📐 计算说明
        </div>
        <div style={{ fontSize: 12, color: '#374151', whiteSpace: 'pre-line', lineHeight: 1.8 }}>
          {kpiItem.tip}
        </div>
      </div>
    );
  };

  const renderSummaryCards = () => {
    if (!detailData?.summary) return null;
    const entries = Object.entries(detailData.summary);
    return (
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        {entries.map(([key, value], i) => {
          const isRate = key.includes('率') || key.includes('%') || String(value).includes('%');
          const isAmount = key.includes('金额') || key.includes('成本') || key.includes('金');
          const numVal = typeof value === 'number' ? value : parseFloat(String(value));
          const gradients = [
            'linear-gradient(135deg,#5B5FDE,#8B5CF6)',
            'linear-gradient(135deg,#06B6D4,#3B82F6)',
            'linear-gradient(135deg,#10B981,#059669)',
            'linear-gradient(135deg,#F59E0B,#EF4444)',
          ];
          return (
            <Col span={entries.length <= 2 ? 12 : entries.length === 3 ? 8 : 12} key={key}>
              <div style={{
                background: '#fff', borderRadius: 12, padding: '16px 20px',
                border: `1px solid ${palette.border}`,
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                position: 'relative', overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: 3,
                  background: gradients[i % gradients.length], borderRadius: '12px 12px 0 0'
                }} />
                <div style={{ fontSize: 12, color: palette.textSecondary, marginBottom: 8, fontWeight: 500 }}>{key}</div>
                <div style={{
                  fontSize: isAmount ? 22 : 28, fontWeight: 700,
                  background: gradients[i % gradients.length],
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                  lineHeight: 1.2
                }}>
                  {formatNum(value, key)}
                </div>
                {isRate && !isNaN(numVal) && (
                  <Progress
                    percent={Math.min(Math.abs(numVal), 100)}
                    size="small"
                    showInfo={false}
                    strokeColor={gradients[i % gradients.length]}
                    style={{ marginTop: 8 }}
                  />
                )}
              </div>
            </Col>
          );
        })}
      </Row>
    );
  };

  const renderComparisonChart = () => {
    if (!detailData?.comparisonTrend) return null;
    const { xData, yData, yData2, legend } = detailData.comparisonTrend;
    const delta = yData.map((v, i) => parseFloat((v - (yData2[i] ?? 0)).toFixed(2)));
    const option = {
      tooltip: {
        trigger: 'axis',
        formatter: (params: any[]) => {
          const month = params[0].axisValue;
          let html = `<div style="font-weight:600;margin-bottom:6px">${month}</div>`;
          params.forEach((p: any) => {
            html += `<div>${p.marker}${p.seriesName}: <b>${p.value}%</b></div>`;
          });
          const d = yData[params[0].dataIndex] - (yData2[params[0].dataIndex] ?? 0);
          const color = d >= 0 ? palette.success : palette.danger;
          html += `<div style="margin-top:6px;color:${color};font-weight:600">差异: ${d >= 0 ? '+' : ''}${d.toFixed(2)}%</div>`;
          return html;
        }
      },
      legend: { data: legend, bottom: 0, textStyle: { fontSize: 12 } },
      grid: { left: 40, right: 16, top: 24, bottom: 40 },
      xAxis: { type: 'category', data: xData, axisLabel: { fontSize: 11, color: palette.textSecondary } },
      yAxis: {
        type: 'value',
        axisLabel: { formatter: (v: number) => `${v}%`, fontSize: 11, color: palette.textSecondary },
        splitLine: { lineStyle: { color: '#F3F4F6' } }
      },
      series: [
        {
          name: legend[0], type: 'line', data: yData, smooth: true,
          symbol: 'circle', symbolSize: 7,
          lineStyle: { color: palette.success, width: 2.5 },
          itemStyle: { color: palette.success },
          areaStyle: { color: 'rgba(16,185,129,0.08)' }
        },
        {
          name: legend[1], type: 'line', data: yData2, smooth: true,
          symbol: 'circle', symbolSize: 7,
          lineStyle: { color: palette.cyan, width: 2.5 },
          itemStyle: { color: palette.cyan },
          areaStyle: { color: 'rgba(6,182,212,0.08)' }
        },
        {
          name: '差异', type: 'bar', data: delta, barMaxWidth: 14,
          yAxisIndex: 0,
          itemStyle: {
            color: (p: any) => delta[p.dataIndex] >= 0 ? 'rgba(16,185,129,0.5)' : 'rgba(239,68,68,0.5)',
            borderRadius: [4, 4, 0, 0]
          },
          tooltip: { show: false }
        }
      ]
    };
    return (
      <Card size="small" title={
        <Space>
          <span>对比趋势</span>
          <Tag color="green">{legend[0]}</Tag>
          <span style={{ color: palette.textSecondary }}>vs</span>
          <Tag color="cyan">{legend[1]}</Tag>
        </Space>
      } style={{ marginBottom: 16 }}>
        <ReactECharts option={option} style={{ height: 240 }} />
        <Divider style={{ margin: '12px 0' }} />
        <Row gutter={16}>
          {xData.slice(-3).map((m, i) => {
            const idx = xData.length - 3 + i;
            const d = (yData[idx] ?? 0) - (yData2[idx] ?? 0);
            return (
              <Col span={8} key={m}>
                <div style={{ textAlign: 'center', padding: '8px 0' }}>
                  <div style={{ fontSize: 11, color: palette.textSecondary }}>{m}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: d >= 0 ? palette.success : palette.danger, marginTop: 4 }}>
                    {d >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />} {Math.abs(d).toFixed(2)}%
                  </div>
                  <div style={{ fontSize: 10, color: palette.textSecondary }}>差异</div>
                </div>
              </Col>
            );
          })}
        </Row>
      </Card>
    );
  };

  const renderTrendChart = () => {
    if (!detailData?.trend || detailData.comparisonTrend) return null;
    const { xData, yData, yData2, legend } = detailData.trend;
    const isRate = legend?.[0]?.includes('率') || legend?.[0]?.includes('%');
    const isAmount = !isRate && (legend?.[0]?.includes('金额') || legend?.[0]?.includes('开票') || legend?.[0]?.includes('订单金'));
    const isDays = !isRate && !isAmount && (legend?.[0]?.includes('期限') || legend?.[0]?.includes('天'));
    const fmtAxis = (v: number) => {
      if (isRate) return `${v}%`;
      if (isAmount) return v >= 10000 ? `¥${(v / 10000).toFixed(0)}万` : `¥${v}`;
      if (isDays) return `${v}天`;
      return String(v);
    };
    const fmtTip = (v: number) => {
      if (isRate) return `${v}%`;
      if (isAmount) return v >= 10000 ? `¥${(v / 10000).toFixed(1)}万` : `¥${v.toLocaleString()}`;
      if (isDays) return `${v.toFixed(1)}天`;
      return String(v);
    };
    const series: any[] = [{
      name: legend?.[0] || '数值', type: 'line', data: yData, smooth: true,
      symbol: 'circle', symbolSize: 7,
      lineStyle: { color: palette.primary, width: 2.5 },
      itemStyle: { color: palette.primary },
      areaStyle: {
        color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: 'rgba(91,95,222,0.25)' }, { offset: 1, color: 'rgba(91,95,222,0.02)' }] }
      }
    }];
    if (yData2) {
      series.push({
        name: legend?.[1] || '对比值', type: 'line', data: yData2, smooth: true,
        symbol: 'circle', symbolSize: 7,
        lineStyle: { color: palette.success, width: 2.5 },
        itemStyle: { color: palette.success }
      });
    }
    return (
      <Card size="small" title="趋势分析" style={{ marginBottom: 16 }}>
        <ReactECharts option={{
          tooltip: {
            trigger: 'axis',
            formatter: (params: any[]) => {
              let html = `<div style="font-weight:600;margin-bottom:4px">${params[0].axisValue}</div>`;
              params.forEach((p: any) => {
                html += `<div>${p.marker}${p.seriesName}: <b>${fmtTip(p.value)}</b></div>`;
              });
              return html;
            }
          },
          legend: { data: legend || ['数值'], bottom: 0 },
          grid: { left: 50, right: 16, top: 16, bottom: 40 },
          xAxis: { type: 'category', data: xData, axisLabel: { fontSize: 11, color: palette.textSecondary } },
          yAxis: {
            type: 'value',
            axisLabel: { formatter: fmtAxis, fontSize: 11, color: palette.textSecondary },
            splitLine: { lineStyle: { color: '#F3F4F6' } }
          },
          series
        }} style={{ height: 220 }} />
      </Card>
    );
  };

  const renderPieChart = () => {
    if (!detailData?.pieData) return null;
    const colorList = [palette.primary, palette.success, palette.warning, palette.danger, palette.cyan, palette.purple];
    return (
      <Card size="small" title="分布情况" style={{ marginBottom: 16 }}>
        <ReactECharts option={{
          tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
          legend: { orient: 'vertical', right: '5%', top: 'center', textStyle: { fontSize: 12 } },
          series: [{
            type: 'pie', radius: ['42%', '68%'], center: ['35%', '50%'],
            data: detailData.pieData,
            itemStyle: { color: (p: any) => colorList[p.dataIndex % colorList.length], borderRadius: 4 },
            label: { formatter: '{d}%', fontSize: 11 }
          }]
        }} style={{ height: 220 }} />
      </Card>
    );
  };

  const renderList = () => {
    if (!detailData?.list || detailData.list.length === 0) return null;
    const keys = Object.keys(detailData.list[0]);
    const columns = keys.map(key => ({
      title: key, dataIndex: key, key,
      width: key.length > 5 ? 130 : 90,
      render: (value: any) => {
        if (key.includes('状态') || key.includes('等级')) {
          const map: Record<string, string> = {
            '已完成': 'success', '生产中': 'processing', '待发货': 'warning',
            '逾期': 'error', '异常': 'error', '正常': 'success', '高风险': 'error', '中等': 'warning'
          };
          return <Tag color={map[value] || 'default'}>{value}</Tag>;
        }
        return <span style={{ fontSize: 13 }}>{formatNum(value, key)}</span>;
      }
    }));
    return (
      <Card size="small" title={`明细列表 (${detailData.list.length} 条)`} style={{ marginBottom: 16 }}>
        <Table
          columns={columns}
          dataSource={detailData.list.map((r, i) => ({ ...r, key: i }))}
          pagination={{ pageSize: 8, size: 'small', showSizeChanger: false }}
          size="small"
          scroll={{ x: 'max-content' }}
        />
      </Card>
    );
  };

  const getExportData = () => {
    if (detailData?.list?.length) return detailData.list;
    if (detailData?.summary) return [Object.fromEntries(Object.entries(detailData.summary).map(([k, v]) => [k, v]))];
    return [];
  };

  return (
    <Drawer
      title={
        <Space>
          <span style={{ fontSize: 16, fontWeight: 700, color: palette.textPrimary }}>{kpiItem.title}</span>
          <Tag style={{ borderRadius: 20, fontSize: 12, padding: '0 10px' }}
            color={kpiItem.detailType?.includes('Margin') || kpiItem.detailType?.includes('margin') ? 'green' : 'blue'}>
            详细分析
          </Tag>
        </Space>
      }
      placement="right"
      width={680}
      onClose={onClose}
      open={open}
      styles={{ body: { background: palette.bg, padding: 20 } }}
      footer={
        <div style={{ textAlign: 'right' }}>
          <Button icon={<DownloadOutlined />} type="primary"
            onClick={() => exportToCSV(getExportData(), kpiItem.title)}
            style={{ borderRadius: 8 }}>
            导出 CSV
          </Button>
        </div>
      }
    >
      {detailData ? (
        <div>
          {renderFormulaCard()}
          {renderSummaryCards()}
          {renderComparisonChart()}
          {renderTrendChart()}
          {renderPieChart()}
          {renderList()}
        </div>
      ) : (
        <Empty description="暂无详细数据" style={{ padding: 60 }} />
      )}
    </Drawer>
  );
};

export default KPIDetailDrawer;
