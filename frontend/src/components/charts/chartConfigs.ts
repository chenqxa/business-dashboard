import type { EChartsOption } from 'echarts';

export const colors = {
  primary: '#667eea',
  success: '#52c41a',
  warning: '#faad14',
  error: '#ff4d4f',
  info: '#1890ff'
};

export const getCashFlowChartOption = (data: {
  timeline: string[];
  receivables: number[];
  payments: number[];
  netFlow: number[];
}): EChartsOption => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'cross'
    }
  },
  legend: {
    data: ['预计回款', '预计付款', '净现金流'],
    bottom: 0
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '15%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: data.timeline
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: (value: number) => (value / 10000).toFixed(0) + '万'
    }
  },
  series: [
    {
      name: '预计回款',
      type: 'bar',
      stack: 'positive',
      data: data.receivables,
      itemStyle: {
        color: colors.success
      }
    },
    {
      name: '预计付款',
      type: 'bar',
      stack: 'negative',
      data: data.payments.map(v => -v),
      itemStyle: {
        color: colors.error
      }
    },
    {
      name: '净现金流',
      type: 'line',
      data: data.netFlow,
      itemStyle: {
        color: colors.primary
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
});

export const getCustomerMatrixChartOption = (data: Array<{
  customerId: string;
  name: string;
  orderAmount: number;
  grossMargin: number;
  orderCount: number;
  deliveryRate: number;
}>): EChartsOption => ({
  tooltip: {
    trigger: 'item',
    formatter: (params: any) => {
      return `${params.data[3]}<br/>订单金额: ${(params.data[0] / 10000).toFixed(0)}万<br/>毛利率: ${params.data[1]}%<br/>订单量: ${params.data[2]}<br/>交期达成率: ${params.data[4]}%`;
    }
  },
  grid: {
    left: '3%',
    right: '7%',
    bottom: '7%',
    containLabel: true
  },
  xAxis: {
    type: 'value',
    name: '订单金额',
    axisLabel: {
      formatter: (value: number) => (value / 10000).toFixed(0) + '万'
    }
  },
  yAxis: {
    type: 'value',
    name: '毛利率(%)',
    min: 0,
    max: 35
  },
  series: [
    {
      type: 'scatter',
      symbolSize: (val: number[]) => Math.sqrt(val[2]) * 3,
      data: data.map(item => [
        item.orderAmount,
        item.grossMargin,
        item.orderCount,
        item.name,
        item.deliveryRate
      ]),
      itemStyle: {
        color: (params: any) => {
          const rate = params.data[4];
          if (rate >= 90) return colors.success;
          if (rate >= 75) return colors.warning;
          return colors.error;
        }
      }
    }
  ]
});

export const getFunnelChartOption = (data: {
  stages: string[];
  values: number[];
  conversionRates: number[];
}): EChartsOption => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: data.stages,
    axisLabel: {
      interval: 0,
      rotate: 30
    }
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: (value: number) => (value / 10000).toFixed(0) + '万'
    }
  },
  series: [
    {
      type: 'bar',
      data: data.values.map((value, _index) => ({
        value,
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: colors.primary },
              { offset: 1, color: colors.info }
            ]
          }
        }
      })),
      label: {
        show: true,
        position: 'top',
        formatter: (params: any) => {
          const rate = data.conversionRates[params.dataIndex];
          return rate === 100 ? '' : `${rate}%`;
        }
      }
    }
  ]
});

export const getOverdueOrdersChartOption = (data: Array<{
  orderId: string;
  customer: string;
  amount: number;
  overdueDays: number;
  severity: string;
}>): EChartsOption => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  grid: {
    left: '3%',
    right: '10%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'value',
    axisLabel: {
      formatter: (value: number) => (value / 10000).toFixed(0) + '万'
    }
  },
  yAxis: {
    type: 'category',
    data: data.map(item => item.orderId).reverse(),
    axisLabel: {
      width: 100,
      overflow: 'truncate'
    }
  },
  series: [
    {
      type: 'bar',
      data: data.map(item => ({
        value: item.amount,
        itemStyle: {
          color: item.severity === 'high' ? colors.error : item.severity === 'medium' ? colors.warning : colors.info
        }
      })).reverse()
    }
  ]
});

export const getCostDeviationChartOption = (data: Array<{
  productId: string;
  name: string;
  standardCost: number;
  actualCost: number;
  deviationRate: number;
}>): EChartsOption => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  grid: {
    left: '3%',
    right: '10%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'value',
    axisLabel: {
      formatter: '{value}%'
    }
  },
  yAxis: {
    type: 'category',
    data: data.map(item => item.name).reverse(),
    axisLabel: {
      width: 120,
      overflow: 'truncate'
    }
  },
  series: [
    {
      type: 'bar',
      data: data.map(item => ({
        value: item.deviationRate,
        itemStyle: {
          color: item.deviationRate < -5 ? colors.error : colors.warning
        }
      })).reverse()
    }
  ]
});

export const getMarginTrendChartOption = (data: {
  months: string[];
  estimated: number[];
  actual: number[];
}): EChartsOption => ({
  tooltip: {
    trigger: 'axis'
  },
  legend: {
    data: ['预估毛利率', '实际毛利率'],
    bottom: 0
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '15%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: data.months
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: '{value}%'
    }
  },
  series: [
    {
      name: '预估毛利率',
      type: 'line',
      data: data.estimated,
      itemStyle: {
        color: colors.primary
      }
    },
    {
      name: '实际毛利率',
      type: 'line',
      data: data.actual,
      itemStyle: {
        color: colors.success
      }
    }
  ]
});

export const getMarginDistributionChartOption = (data: Array<{
  range: string;
  count: number;
}>): EChartsOption => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: data.map(item => item.range)
  },
  yAxis: {
    type: 'value',
    name: '订单数'
  },
  series: [
    {
      type: 'bar',
      data: data.map(item => item.count),
      itemStyle: {
        color: colors.primary
      }
    }
  ]
});

export const getDeliveryTrendChartOption = (data: {
  months: string[];
  rate: number[];
}): EChartsOption => ({
  tooltip: {
    trigger: 'axis'
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: data.months
  },
  yAxis: {
    type: 'value',
    min: 80,
    max: 100,
    axisLabel: {
      formatter: '{value}%'
    }
  },
  series: [
    {
      type: 'line',
      data: data.rate,
      smooth: true,
      itemStyle: {
        color: colors.success
      },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(82,196,26,0.3)' },
            { offset: 1, color: 'rgba(82,196,26,0.05)' }
          ]
        }
      }
    }
  ]
});

export const getOverdueReasonsChartOption = (data: Array<{
  reason: string;
  count: number;
  percentage: number;
}>): EChartsOption => ({
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'vertical',
    right: '5%',
    top: 'center'
  },
  series: [
    {
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: false,
      label: {
        show: false
      },
      data: data.map(item => ({
        name: item.reason,
        value: item.count
      })),
      itemStyle: {
        color: (params: any) => {
          const colorList = [colors.error, colors.warning, colors.info, colors.primary, colors.success];
          return colorList[params.dataIndex];
        }
      }
    }
  ]
});

export const getHeatmapChartOption = (data: Array<{
  customer: string;
  jan: number;
  feb: number;
  mar: number;
  apr: number;
  may: number;
  jun: number;
}>): EChartsOption => {
  const months = ['1月', '2月', '3月', '4月', '5月', '6月'];
  const customers = data.map(item => item.customer);
  const heatmapData: [number, number, number][] = [];
  
  data.forEach((item, i) => {
    months.forEach((_, j) => {
      const values = [item.jan, item.feb, item.mar, item.apr, item.may, item.jun];
      heatmapData.push([j, i, values[j]]);
    });
  });

  return {
    tooltip: {
      position: 'top',
      formatter: (params: any) => `${customers[params.data[1]]}<br/>${months[params.data[0]]}: ${params.data[2]}%`
    },
    grid: {
      left: '15%',
      right: '5%',
      bottom: '10%',
      top: '5%'
    },
    xAxis: {
      type: 'category',
      data: months,
      splitArea: {
        show: true
      }
    },
    yAxis: {
      type: 'category',
      data: customers,
      splitArea: {
        show: true
      }
    },
    visualMap: {
      min: 50,
      max: 100,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '0%',
      inRange: {
        color: [colors.error, colors.warning, colors.success]
      }
    },
    series: [
      {
        type: 'heatmap',
        data: heatmapData,
        label: {
          show: true,
          formatter: (params: any) => `${params.data[2]}%`
        }
      }
    ]
  };
};

export const getMultiScenarioChartOption = (data: {
  months: string[];
  baseline: number[];
  optimistic: number[];
  pessimistic: number[];
}): EChartsOption => ({
  tooltip: {
    trigger: 'axis'
  },
  legend: {
    data: ['基准场景', '乐观场景', '悲观场景'],
    bottom: 0
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '15%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: data.months
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: (value: number) => (value / 10000).toFixed(0) + '万'
    }
  },
  series: [
    {
      name: '基准场景',
      type: 'line',
      data: data.baseline,
      itemStyle: {
        color: colors.primary
      }
    },
    {
      name: '乐观场景',
      type: 'line',
      data: data.optimistic,
      itemStyle: {
        color: colors.success
      }
    },
    {
      name: '悲观场景',
      type: 'line',
      data: data.pessimistic,
      itemStyle: {
        color: colors.error
      }
    }
  ]
});

export const getAgingChartOption = (data: Array<{
  range: string;
  amount: number;
  percentage: number;
}>, _isReceivable: boolean): EChartsOption => ({
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c}元 ({d}%)'
  },
  legend: {
    orient: 'vertical',
    right: '5%',
    top: 'center'
  },
  series: [
    {
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['35%', '50%'],
      data: data.map(item => ({
        name: item.range,
        value: item.amount
      })),
      itemStyle: {
        color: (params: any) => {
          const colorList = [colors.success, colors.info, colors.warning, colors.error];
          return colorList[params.dataIndex];
        }
      },
      label: {
        show: true,
        formatter: '{d}%'
      }
    }
  ]
});

export const getDSOChartOption = (data: Array<{
  name: string;
  dso: number;
}>): EChartsOption => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'value',
    name: '天数'
  },
  yAxis: {
    type: 'category',
    data: data.map(item => item.name).reverse()
  },
  series: [
    {
      type: 'bar',
      data: data.map(item => ({
        value: item.dso,
        itemStyle: {
          color: item.dso > 45 ? colors.error : item.dso > 40 ? colors.warning : colors.success
        }
      })).reverse()
    }
  ]
});

export const getDeviationTrendChartOption = (data: {
  months: string[];
  rate: number[];
}): EChartsOption => ({
  tooltip: {
    trigger: 'axis'
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: data.months
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: '{value}%'
    }
  },
  series: [
    {
      type: 'line',
      data: data.rate,
      itemStyle: {
        color: colors.error
      },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(255,77,79,0.3)' },
            { offset: 1, color: 'rgba(255,77,79,0.05)' }
          ]
        }
      }
    }
  ]
});

export const getSupplierImpactChartOption = (data: Array<{
  supplier: string;
  cost: number;
  deviation: number;
}>): EChartsOption => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  grid: {
    left: '3%',
    right: '10%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'value',
    axisLabel: {
      formatter: '{value}%'
    }
  },
  yAxis: {
    type: 'category',
    data: data.map(item => item.supplier).reverse()
  },
  series: [
    {
      type: 'bar',
      data: data.map(item => ({
        value: item.deviation,
        itemStyle: {
          color: item.deviation < -5 ? colors.error : colors.warning
        }
      })).reverse()
    }
  ]
});
