import React from 'react';
import {
  Row, Col, Card, Table, Tag, Breadcrumb, Skeleton, Empty,
  Space, Typography, Tooltip, Drawer, Button
} from 'antd';
import { HomeOutlined, FileTextOutlined } from '@ant-design/icons';
import type { TableProps } from 'antd';
import ReactECharts from 'echarts-for-react';
import PageKPI from '../components/PageKPI';
import KPIDetailDrawer from '../components/KPIDetailDrawer';
import type { KPIItem } from '../components/PageKPI';
import {
  useOverdueOrders,
  useOrderStats, useAvgDeliveryTerm, useOrderCountDetail, useOrderAmountDetail,
  useDeliveryCount, useOrderMonthlyTrend, useOrderList,
  useOrderMargin, useActualMargin, useInvoiceAmountDetail,
  useAvgDeliveryTermDetail, useInvoiceList
} from '../hooks/useQueries';

const { Title } = Typography;

// ============================================================
// 订单明细表格列定义
// ============================================================
interface OrderRow {
  contractNo: string;
  checkDate: string;
  customer: string;
  totalAmount: number;
  avgDeliveryTerm: number;
  entryCount: number;
}

type Props = { filterParams?: any };

const OrderQuality: React.FC<Props> = ({ filterParams }) => {
  // ── 数据获取 ──────────────────────────────────────────────
  const fp = filterParams || { months: 3 };
  const { data: overdueOrders } = useOverdueOrders();
  const { data: avgDeliveryTermData } = useAvgDeliveryTerm(fp);
  const { data: avgDeliveryTermDetail } = useAvgDeliveryTermDetail(fp);
  const { data: orderStats, isLoading: statsLoading } = useOrderStats(fp);
  const { data: orderCountDetail } = useOrderCountDetail(fp);
  const { data: orderAmountDetail } = useOrderAmountDetail(fp);
  const { data: deliveryCountData } = useDeliveryCount(fp);
  const { data: monthlyTrend, isLoading: trendLoading } = useOrderMonthlyTrend();
  const { data: orderMargin } = useOrderMargin(fp);
  const { data: actualMargin } = useActualMargin(fp);
  const { data: invoiceAmountDetail } = useInvoiceAmountDetail(fp);

  // ── 表格状态 ──────────────────────────────────────────────
  const [tableParams, setTableParams] = React.useState({
    page: 1, pageSize: 10, sortField: 'checkDate', sortOrder: 'descend'
  });
  const { data: orderListData, isLoading: listLoading } = useOrderList({
    ...fp, ...tableParams
  });

  // ── 发票明细抽屉状态 ───────────────────────────────────────
  const [invoiceDrawerOpen, setInvoiceDrawerOpen] = React.useState(false);
  const [invoiceListPage, setInvoiceListPage] = React.useState(1);
  const invoiceListParams = React.useMemo(
    () => invoiceDrawerOpen ? { ...fp, page: invoiceListPage, pageSize: 10 } : undefined,
    [invoiceDrawerOpen, fp, invoiceListPage]
  );
  const { data: invoiceListData, isLoading: invoiceListLoading } = useInvoiceList(invoiceListParams);

  // ── 抽屉状态 ──────────────────────────────────────────────
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [selectedKpi, setSelectedKpi] = React.useState<KPIItem | null>(null);
  const [detailData, setDetailData] = React.useState<any>(null);

  // ── 图表点击钻取状态 ──────────────────────────────────────
  const [drillMonth, setDrillMonth] = React.useState<string | null>(null);

  // ── KPI 数据组装 ──────────────────────────────────────────
  const pageKPIs = React.useMemo(() => {
    if (!orderStats || !avgDeliveryTermData || !deliveryCountData || !orderMargin || !actualMargin) return [];

    const totalOrders = orderStats.totalOrders;
    const totalAmount = orderStats.totalAmount;
    const invoiceAmount = actualMargin.summary.invoiceAmount;
    const avgDeliveryTerm = avgDeliveryTermData.avgDeliveryTerm;
    const deliveryCount = deliveryCountData.deliveryCount;
    const orderMarginRate = orderMargin.summary.marginRate;
    const actualMarginRate = actualMargin.summary.actualMarginRate;

    // 模拟环比数据（后续可从后端 /api/order-stats?prevPeriod=1 获取）
    const prevTotalOrders = Math.round(totalOrders * 0.92);
    const prevTotalAmount = Math.round(totalAmount * 0.95);
    const prevInvoiceAmount = Math.round(invoiceAmount * 0.94);
    const prevAvgDeliveryTerm = avgDeliveryTerm * 0.95;
    const prevDeliveryCount = Math.round(deliveryCount * 0.85);
    const prevOrderMargin = orderMarginRate * 0.96;
    const prevActualMargin = actualMarginRate * 0.97;

    const calcTrend = (current: number, prev: number) => {
      if (prev === 0) return { trend: 'flat' as const, trendValue: 0, prevValue: 0 };
      const change = (current - prev) / prev * 100;
      return {
        trend: change >= 0 ? 'up' as const : 'down' as const,
        trendValue: Math.abs(change),
        prevValue: prev
      };
    };

    return [
      {
        title: '订单总数',
        value: totalOrders,
        unit: '笔',
        detailType: 'orderCount',
        tip: '本月合同订单：按销售合同头去重，周期=合同审核日期(FCheckDate)\n本月交货单据：按合同明细表交货日期(FDeliveryDate)统计，同样按合同头去重',
        secondaryValue: deliveryCount,
        secondaryUnit: '笔',
        secondaryLabel: '本月交货',
        secondaryTrend: calcTrend(deliveryCount, prevDeliveryCount),
        ...calcTrend(totalOrders, prevTotalOrders),
        prevValue: prevTotalOrders
      },
      {
        title: '订单总金额',
        value: totalAmount,
        unit: '元',
        detailType: 'orderAmount',
        tip: '合同分录价税合计（本位币）汇总\n来源：t_RPContractEntry.FAmountIncludeTax\n周期：合同审核日期(FCheckDate)',
        ...calcTrend(totalAmount, prevTotalAmount),
        prevValue: prevTotalAmount
      },
      {
        title: '开票总金额',
        value: invoiceAmount,
        unit: '元',
        detailType: 'invoiceAmount',
        tip: '销售发票价税合计（本位币）汇总\n来源：ICSaleEntry.FStdAmountincludetax\n周期：发票日期(FDate)',
        ...calcTrend(invoiceAmount, prevInvoiceAmount),
        prevValue: prevInvoiceAmount
      },
      {
        title: '平均接单毛利',
        value: orderMarginRate.toFixed(1),
        unit: '%',
        color: orderMarginRate >= 20 ? '#10B981' : orderMarginRate >= 15 ? '#F59E0B' : '#EF4444',
        detailType: 'orderMargin',
        tip: '按合同创建月统计的加权平均接单毛利率\n来源：t_RPContractEntry.FGrossprofit\n计算：SUM(FAmountIncludeTax × FGrossprofit) / SUM(FAmountIncludeTax)',
        secondaryValue: orderMargin.summary.totalAmount,
        secondaryUnit: '元',
        secondaryLabel: '关联订单金额',
        secondaryTrend: calcTrend(orderMargin.summary.totalAmount, orderMargin.summary.totalAmount * 0.94),
        ...calcTrend(orderMarginRate, prevOrderMargin),
        prevValue: prevOrderMargin
      },
      {
        title: '平均实际毛利',
        value: actualMarginRate.toFixed(1),
        unit: '%',
        color: actualMarginRate >= 20 ? '#10B981' : actualMarginRate >= 15 ? '#F59E0B' : '#EF4444',
        detailType: 'actualMargin',
        tip: '按开票月统计的加权平均实际毛利率\n来源：ICSale 关联 ICStockBillEntry 成本计算\n计算：(不含税金额 - 成本) / 不含税金额',
        secondaryValue: actualMargin.summary.invoiceAmount,
        secondaryUnit: '元',
        secondaryLabel: '开票金额',
        secondaryTrend: calcTrend(actualMargin.summary.invoiceAmount, actualMargin.summary.invoiceAmount * 0.96),
        ...calcTrend(actualMarginRate, prevActualMargin),
        prevValue: prevActualMargin
      },
      {
        title: '平均交货期限',
        value: avgDeliveryTerm.toFixed(1),
        unit: '天',
        alert: avgDeliveryTerm > 20,
        color: avgDeliveryTerm > 20 ? '#EF4444' : avgDeliveryTerm > 15 ? '#F59E0B' : '#10B981',
        detailType: 'avgDeliveryTerm',
        tip: '合同明细表交货期限平均值\n来源：t_RPContractEntry.FDeliveryTerm\n计算：AVG(FDeliveryTerm)\n周期：本月审核的合同',
        ...calcTrend(avgDeliveryTerm, prevAvgDeliveryTerm),
        prevValue: prevAvgDeliveryTerm
      }
    ];
  }, [orderStats, avgDeliveryTermData, deliveryCountData, orderMargin, actualMargin]);

  // ── KPI 卡片点击 → 抽屉 ────────────────────────────────────
  const handleCardClick = (item: KPIItem) => {
    setSelectedKpi(item);
    let data: any = {};
    switch (item.detailType) {
      case 'orderCount':
        data = {
          summary: {
            '本月合同订单': pageKPIs[0]?.value,
            '本月交货单据': deliveryCountData?.deliveryCount,
          },
          trend: orderCountDetail?.trend ? {
            xData: orderCountDetail.trend.map((t: any) => t.month),
            yData: orderCountDetail.trend.map((t: any) => t.orderCount),
            legend: ['订单数']
          } : undefined,
          pieData: orderCountDetail?.customerRank?.map((c: any) => ({
            name: c.customer?.slice(0, 6) ?? '-', value: c.orderCount
          })) || [],
          list: orderCountDetail?.customerRank?.map((c: any) => ({
            '客户名称': c.customer?.slice(0, 10) ?? '-',
            '订单数量': c.orderCount,
          })) || []
        };
        break;
      case 'orderAmount':
        data = {
          summary: {
            '订单总金额': orderAmountDetail?.summary?.totalAmount || 0,
            '平均订单额': Math.round(orderAmountDetail?.summary?.avgAmount || 0),
            '最大订单': orderAmountDetail?.summary?.maxAmount || 0
          },
          trend: orderAmountDetail?.trend ? {
            xData: orderAmountDetail.trend.map((t: any) => t.month),
            yData: orderAmountDetail.trend.map((t: any) => t.totalAmount),
            legend: ['订单金额']
          } : undefined,
          list: orderAmountDetail?.customerRank?.map((c: any) => ({
            '客户': c.customer?.slice(0, 8) ?? '-',
            '订单金额': c.totalAmount,
            '订单数': c.orderCount,
            '平均订单额': Math.round(c.avgAmount)
          })) || []
        };
        break;
      case 'invoiceAmount':
        setInvoiceDrawerOpen(true);
        setInvoiceListPage(1);
        return;  // 只打开发票明细抽屉，不触发KPIDetailDrawer
      case 'orderMargin':
        data = {
          summary: {
            '平均接单毛利': item.value + '%',
            '对应订单金额': orderMargin?.summary.totalAmount || 0,
            '实际毛利率': (actualMargin?.summary.actualMarginRate ?? '-') + '%'
          },
          trend: orderMargin?.trend ? {
            xData: orderMargin.trend.months,
            yData: orderMargin.trend.marginRates,
            legend: ['接单毛利率']
          } : undefined,
          comparisonTrend: (orderMargin?.trend && actualMargin?.trend) ? {
            xData: orderMargin.trend.months,
            yData: orderMargin.trend.marginRates,
            yData2: actualMargin.trend.actualRates,
            legend: ['接单毛利率', '实际毛利率']
          } : undefined
        };
        break;
      case 'actualMargin':
        data = {
          summary: {
            '平均实际毛利': item.value + '%',
            '不含税开票金额': actualMargin?.summary.totalAmount || 0,
            '价税合计开票金额': actualMargin?.summary.invoiceAmount || 0,
            '接单毛利率': (orderMargin?.summary.marginRate ?? '-') + '%'
          },
          trend: actualMargin?.trend ? {
            xData: actualMargin.trend.months,
            yData: actualMargin.trend.actualRates,
            legend: ['实际毛利率']
          } : undefined,
          comparisonTrend: (orderMargin?.trend && actualMargin?.trend) ? {
            xData: actualMargin.trend.months,
            yData: actualMargin.trend.actualRates,
            yData2: orderMargin.trend.marginRates,
            legend: ['实际毛利率', '接单毛利率']
          } : undefined
        };
        break;
      case 'avgDeliveryTerm':
        data = {
          summary: {
            '平均交货期限': item.value + '天',
            '最短期限': avgDeliveryTermDetail?.summary?.minDeliveryTerm?.toFixed(1) + '天',
            '最长期限': avgDeliveryTermDetail?.summary?.maxDeliveryTerm?.toFixed(1) + '天',
            '逾期订单数': overdueOrders?.length || 0,
          },
          trend: avgDeliveryTermDetail?.trend ? {
            xData: avgDeliveryTermDetail.trend.map((t: any) => t.month),
            yData: avgDeliveryTermDetail.trend.map((t: any) => t.avgDeliveryTerm),
            legend: ['平均交货期限']
          } : undefined,
          list: avgDeliveryTermDetail?.customerRank?.map((c: any) => ({
            '客户': c.customer?.slice(0, 8) ?? '-',
            '平均期限': c.avgDeliveryTerm.toFixed(1) + '天',
            '订单数': c.orderCount,
            '最短期限': c.minDeliveryTerm?.toFixed(1) + '天',
            '最长期限': c.maxDeliveryTerm?.toFixed(1) + '天'
          })) || []
        };
        break;
    }
    setDetailData(data);
    setDrawerOpen(true);
  };

  // ── 图表点击 → 按月钻取 ────────────────────────────────────
  const handleChartClick = (params: any) => {
    const month = monthlyTrend?.months?.[params.dataIndex];
    if (!month) return;
    setDrillMonth(month);
    setSelectedKpi({ title: `${month} 订单明细`, value: 0, detailType: 'drillMonth' } as KPIItem);
    setDetailData({
      summary: {
        '月份': month,
        '订单数': monthlyTrend?.orderCounts?.[params.dataIndex] || 0,
        '订单金额': monthlyTrend?.totalAmounts?.[params.dataIndex] || 0
      },
      list: []  // 可扩展：传 month 给后端查询当月明细
    });
    setDrawerOpen(true);
  };

  // ── ECharts 图表配置 ──────────────────────────────────────
  const amountChartOption = React.useMemo(() => {
    if (!monthlyTrend) return {};
    return {
      tooltip: {
        trigger: 'axis',
        formatter: (params: any[]) => {
          const p = params[0];
          return `${p.axisValue}<br/>${p.marker}金额：¥${(p.value / 10000).toFixed(1)}万`;
        }
      },
      grid: { left: 16, right: 16, top: 24, bottom: 40, containLabel: true },
      xAxis: {
        type: 'category',
        data: monthlyTrend.months,
        axisLabel: { fontSize: 11, color: '#6B7280' },
        axisLine: { lineStyle: { color: '#E5E7EB' } }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          fontSize: 11, color: '#6B7280',
          formatter: (v: number) => `${(v / 10000).toFixed(0)}万`
        },
        splitLine: { lineStyle: { color: '#F3F4F6' } }
      },
      series: [{
        name: '订单金额',
        type: 'line',
        data: monthlyTrend.totalAmounts,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { color: '#5B5FDE', width: 2.5 },
        itemStyle: { color: '#5B5FDE' },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(91,95,222,0.25)' },
              { offset: 1, color: 'rgba(91,95,222,0.02)' }
            ]
          }
        }
      }]
    };
  }, [monthlyTrend]);

  const countChartOption = React.useMemo(() => {
    if (!monthlyTrend) return {};
    return {
      tooltip: {
        trigger: 'axis',
        formatter: (params: any[]) => {
          const p = params[0];
          return `${p.axisValue}<br/>${p.marker}订单数：${p.value} 笔`;
        }
      },
      grid: { left: 16, right: 16, top: 24, bottom: 40, containLabel: true },
      xAxis: {
        type: 'category',
        data: monthlyTrend.months,
        axisLabel: { fontSize: 11, color: '#6B7280' },
        axisLine: { lineStyle: { color: '#E5E7EB' } }
      },
      yAxis: {
        type: 'value',
        axisLabel: { fontSize: 11, color: '#6B7280' },
        splitLine: { lineStyle: { color: '#F3F4F6' } }
      },
      series: [{
        name: '订单数',
        type: 'bar',
        data: monthlyTrend.orderCounts,
        barMaxWidth: 36,
        itemStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#8B5CF6' },
              { offset: 1, color: '#5B5FDE' }
            ]
          },
          borderRadius: [4, 4, 0, 0]
        },
        emphasis: { itemStyle: { opacity: 0.85 } }
      }]
    };
  }, [monthlyTrend]);

  // ── 表格列定义 ────────────────────────────────────────────
  const tableColumns: TableProps<OrderRow>['columns'] = [
    {
      title: '合同号', dataIndex: 'contractNo', key: 'contractNo',
      sorter: true, width: 160,
      render: (v: string) => (
        <Tooltip title="点击查看合同详情">
          <span style={{ color: '#5B5FDE', cursor: 'pointer', fontWeight: 500 }}>{v}</span>
        </Tooltip>
      )
    },
    {
      title: '审核日期', dataIndex: 'checkDate', key: 'checkDate',
      sorter: true, width: 120,
      render: (v: string) => <span style={{ color: '#6B7280' }}>{v}</span>
    },
    {
      title: '客户名称', dataIndex: 'customer', key: 'customer',
      sorter: true, ellipsis: true,
      render: (v: string) => <span style={{ fontWeight: 500 }}>{v}</span>
    },
    {
      title: '合同金额', dataIndex: 'totalAmount', key: 'totalAmount',
      sorter: true, width: 130, align: 'right',
      render: (v: number) => {
        const wan = v / 10000;
        return (
          <span style={{ color: '#1F2937', fontWeight: 600 }}>
            ¥{wan >= 1 ? wan.toFixed(1) + '万' : v.toFixed(0)}
          </span>
        );
      }
    },
    {
      title: '平均交货期', dataIndex: 'avgDeliveryTerm', key: 'avgDeliveryTerm',
      sorter: true, width: 120, align: 'center',
      render: (v: number) => {
        const color = v > 30 ? '#EF4444' : v > 20 ? '#F59E0B' : '#10B981';
        return <Tag color={color} style={{ borderRadius: 12 }}>{v.toFixed(1)} 天</Tag>;
      }
    },
    {
      title: '明细行数', dataIndex: 'entryCount', key: 'entryCount',
      width: 90, align: 'center',
      render: (v: number) => (
        <span style={{
          display: 'inline-block', minWidth: 28, textAlign: 'center',
          background: '#F3F4F6', borderRadius: 12, padding: '0 8px',
          fontSize: 12, color: '#6B7280'
        }}>{v}</span>
      )
    }
  ];

  const handleTableChange: TableProps<OrderRow>['onChange'] = (pagination, _filters, sorter: any) => {
    setTableParams({
      page: pagination.current || 1,
      pageSize: pagination.pageSize || 10,
      sortField: sorter.field || 'checkDate',
      sortOrder: sorter.order || 'descend'
    });
  };

  // ── 渲染 ──────────────────────────────────────────────────
  return (
    <div style={{ padding: '24px', background: '#F9FAFB', minHeight: '100vh' }}>

      {/* 面包屑导航 */}
      <Breadcrumb
        style={{ marginBottom: 20 }}
        items={[
          { href: '/overview', title: <><HomeOutlined /><span> 总览</span></> },
          { title: <><FileTextOutlined /><span> 订单质量</span></> }
        ]}
      />

      {/* 页面标题 */}
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'baseline', gap: 12 }}>
        <Title level={4} style={{ margin: 0, color: '#1F2937' }}>订单质量看板</Title>
        <span style={{ fontSize: 13, color: '#9CA3AF' }}>
          {fp.startDate ? `${fp.startDate} ~ ${fp.endDate}` : `近 ${fp.months || 3} 个月`}
        </span>
      </div>

      {/* ── 第一行：KPI 指标卡 ── */}
      {statsLoading
        ? <Skeleton active paragraph={{ rows: 4 }} style={{ marginBottom: 24 }} />
        : <PageKPI data={pageKPIs} onCardClick={handleCardClick} />
      }

      {/* ── 第二行：趋势图（左金额折线 / 右数量柱状） ── */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card
            title={<span style={{ fontWeight: 600, color: '#1F2937' }}>近12个月订单金额趋势</span>}
            bordered={false}
            style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}
            styles={{ header: { borderBottom: '1px solid #F3F4F6' } }}
          >
            {trendLoading ? (
              <Skeleton active paragraph={{ rows: 5 }} />
            ) : monthlyTrend?.months?.length ? (
              <ReactECharts
                option={amountChartOption}
                style={{ height: 300 }}
                onEvents={{ click: handleChartClick }}
              />
            ) : (
              <Empty description="暂无趋势数据" style={{ padding: 40 }} />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title={<span style={{ fontWeight: 600, color: '#1F2937' }}>近12个月订单数量趋势</span>}
            bordered={false}
            style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}
            styles={{ header: { borderBottom: '1px solid #F3F4F6' } }}
          >
            {trendLoading ? (
              <Skeleton active paragraph={{ rows: 5 }} />
            ) : monthlyTrend?.months?.length ? (
              <ReactECharts
                option={countChartOption}
                style={{ height: 300 }}
                onEvents={{ click: handleChartClick }}
              />
            ) : (
              <Empty description="暂无趋势数据" style={{ padding: 40 }} />
            )}
          </Card>
        </Col>
      </Row>

      {/* ── 第三行：订单明细表格 ── */}
      <Card
        title={
          <Space>
            <span style={{ fontWeight: 600, color: '#1F2937' }}>订单明细列表</span>
            {orderListData?.total !== undefined && (
              <Tag style={{ borderRadius: 12, fontWeight: 500 }}>
                共 {orderListData.total} 条
              </Tag>
            )}
          </Space>
        }
        bordered={false}
        style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}
        styles={{ header: { borderBottom: '1px solid #F3F4F6' } }}
      >
        <Table<OrderRow>
          columns={tableColumns}
          dataSource={(orderListData?.list || []).map((r: OrderRow, i: number) => ({ ...r, key: i }))}
          loading={listLoading}
          onChange={handleTableChange}
          pagination={{
            current: tableParams.page,
            pageSize: tableParams.pageSize,
            total: orderListData?.total || 0,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`
          }}
          size="middle"
          scroll={{ x: 800 }}
          locale={{ emptyText: <Empty description="当前筛选条件下无订单数据" /> }}
          rowClassName={(_, index) => index % 2 === 0 ? '' : 'ant-table-row-alt'}
        />
      </Card>

      {/* ── 详情抽屉 ── */}
      <KPIDetailDrawer
        open={drawerOpen}
        kpiItem={selectedKpi}
        detailData={detailData}
        drillMonth={drillMonth}
        onClose={() => { setDrawerOpen(false); setDrillMonth(null); }}
      />

      {/* ── 开票明细抽屉（真实发票记录 + 趋势分析）── */}
      <Drawer
        title={
          <Space>
            <span style={{ fontSize: 16, fontWeight: 700, color: '#1F2937' }}>开票总金额 · 详细分析</span>
            <Tag color="blue" style={{ borderRadius: 20 }}>详细分析</Tag>
          </Space>
        }
        placement="right"
        width={780}
        open={invoiceDrawerOpen}
        onClose={() => setInvoiceDrawerOpen(false)}
        styles={{ body: { background: '#F9FAFB', padding: 20 } }}
        footer={
          <div style={{ textAlign: 'right' }}>
            <Button type="primary" style={{ borderRadius: 8 }} onClick={() => {
              if (!invoiceListData?.list?.length) return;
              const headers = ['发票号', '发票日期', '客户', '含税金额(万)', '不含税金额(万)', '明细行数'];
              const rows = invoiceListData.list.map((r: any) => [
                r.invoiceNo, r.invoiceDate, r.customer,
                r.totalAmount.toFixed(3), r.noTaxAmount.toFixed(3), r.lineCount
              ]);
              const csv = [headers.join(','), ...rows.map((r: any[]) => r.join(','))].join('\n');
              const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
              const a = document.createElement('a');
              a.href = URL.createObjectURL(blob);
              a.download = `发票明细_${new Date().toISOString().slice(0, 10)}.csv`;
              a.click();
            }}>导出 CSV</Button>
          </div>
        }
      >
        {/* 汇总指标卡 */}
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          {[
            { label: '开票总金额', value: actualMargin?.summary.invoiceAmount || 0, color: '#5B5FDE' },
            { label: '不含税金额', value: actualMargin?.summary.totalAmount || 0, color: '#06B6D4' },
            { label: '发票张数', value: invoiceAmountDetail?.summary?.invoiceCount || 0, color: '#10B981', unit: '张' },
            { label: '平均开票额', value: Math.round((invoiceAmountDetail?.summary?.avgInvoiceAmount || 0) * 10000), color: '#F59E0B' },
          ].map(({ label, value, color, unit }, i) => (
            <Col span={12} key={i}>
              <div style={{
                background: '#fff', borderRadius: 12, padding: '14px 18px',
                border: '1px solid #E5E7EB', boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                position: 'relative', overflow: 'hidden'
              }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: color, borderRadius: '12px 12px 0 0' }} />
                <div style={{ fontSize: 12, color: '#6B7280', marginBottom: 6 }}>{label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color }}>
                  {unit ? `${value}${unit}` : (typeof value === 'number' && value >= 10000 ? `¥${(value/10000).toFixed(1)}万` : `¥${value.toLocaleString()}`)}
                </div>
              </div>
            </Col>
          ))}
        </Row>

        {/* 月度趋势图 */}
        {invoiceAmountDetail?.trend?.length ? (
          <Card size="small" title="月度开票趋势" style={{ marginBottom: 16 }}>
            <ReactECharts
              option={{
                tooltip: {
                  trigger: 'axis',
                  formatter: (params: any[]) => {
                    const p = params[0];
                    const v = Number(p.value) * 10000;
                    return `${p.axisValue}<br/>${p.marker}开票金额：¥${(v/10000).toFixed(1)}万`;
                  }
                },
                grid: { left: 50, right: 16, top: 16, bottom: 30 },
                xAxis: { type: 'category', data: invoiceAmountDetail.trend.map((t: any) => t.month), axisLabel: { fontSize: 11, color: '#6B7280' } },
                yAxis: {
                  type: 'value',
                  axisLabel: { formatter: (v: number) => `¥${v.toFixed(0)}万`, fontSize: 11, color: '#6B7280' },
                  splitLine: { lineStyle: { color: '#F3F4F6' } }
                },
                series: [{
                  name: '开票金额', type: 'bar',
                  data: invoiceAmountDetail.trend.map((t: any) => (t.totalAmount || 0)),
                  barMaxWidth: 40,
                  itemStyle: { color: '#5B5FDE', borderRadius: [4, 4, 0, 0] },
                  emphasis: { itemStyle: { opacity: 0.85 } }
                }]
              }}
              style={{ height: 180 }}
            />
          </Card>
        ) : null}

        {/* 客户排行 */}
        {invoiceAmountDetail?.customerRank?.length ? (
          <Card size="small" title="客户开票排行 TOP10" style={{ marginBottom: 16 }}>
            <Table
              dataSource={invoiceAmountDetail.customerRank.map((c: any, i: number) => ({ ...c, key: i }))}
              columns={[
                { title: '客户', dataIndex: 'customer', key: 'customer', ellipsis: true, render: (v: string) => <span style={{ fontWeight: 500 }}>{v}</span> },
                { title: '含税金额', dataIndex: 'totalAmount', key: 'totalAmount', width: 110, align: 'right' as const,
                  render: (v: number) => <span style={{ fontWeight: 600, color: '#5B5FDE' }}>¥{(v).toFixed(1)}万</span> },
                { title: '不含税', dataIndex: 'noTaxAmount', key: 'noTaxAmount', width: 100, align: 'right' as const,
                  render: (v: number) => <span style={{ color: '#6B7280' }}>¥{(v).toFixed(1)}万</span> },
                { title: '张数', dataIndex: 'invoiceCount', key: 'invoiceCount', width: 65, align: 'center' as const }
              ]}
              pagination={false}
              size="small"
            />
          </Card>
        ) : null}

        {/* 发票明细列表 */}
        <Card size="small" title={
          <Space>
            <span>发票明细</span>
            {invoiceListData?.total !== undefined && <Tag style={{ borderRadius: 20 }}>共 {invoiceListData.total} 张</Tag>}
          </Space>
        }>
          <Table
            loading={invoiceListLoading}
            dataSource={(invoiceListData?.list || []).map((r: any, i: number) => ({ ...r, key: i }))}
            columns={[
              { title: '发票号', dataIndex: 'invoiceNo', key: 'invoiceNo', width: 150, render: (v: string) => <span style={{ color: '#5B5FDE', fontWeight: 500, fontSize: 12 }}>{v || '-'}</span> },
              { title: '日期', dataIndex: 'invoiceDate', key: 'invoiceDate', width: 100, render: (v: string) => <span style={{ color: '#6B7280' }}>{v}</span> },
              { title: '客户', dataIndex: 'customer', key: 'customer', ellipsis: true, render: (v: string) => <span style={{ fontWeight: 500 }}>{v}</span> },
              { title: '含税金额', dataIndex: 'totalAmount', key: 'totalAmount', width: 100, align: 'right' as const, render: (v: number) => <span style={{ fontWeight: 600 }}>¥{v.toFixed(2)}万</span> },
              { title: '不含税', dataIndex: 'noTaxAmount', key: 'noTaxAmount', width: 100, align: 'right' as const, render: (v: number) => <span style={{ color: '#6B7280' }}>¥{v.toFixed(2)}万</span> },
              { title: '行数', dataIndex: 'lineCount', key: 'lineCount', width: 60, align: 'center' as const, render: (v: number) => <span style={{ background: '#F3F4F6', borderRadius: 12, padding: '0 6px', fontSize: 12, color: '#6B7280' }}>{v}</span> }
            ]}
            pagination={{
              current: invoiceListPage, pageSize: 10,
              total: invoiceListData?.total || 0,
              showSizeChanger: false,
              showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 张`,
              onChange: (page) => setInvoiceListPage(page)
            }}
            size="small"
            scroll={{ x: 620 }}
            locale={{ emptyText: <Empty description="暂无发票数据" /> }}
          />
        </Card>
      </Drawer>
    </div>
  );
};

export default OrderQuality;
