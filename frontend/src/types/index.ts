export interface KPICard {
  id: string;
  title: string;
  value: number;
  unit: string;
  trend: 'up' | 'down';
  trendValue: number;
  historical?: number[];
  forecast?: number[];
  aging?: {
    thirty: number;
    sixty: number;
    ninety: number;
  };
  confidenceInterval?: [number, number];
  alert?: boolean;
  abnormalOrders?: number;
  type: string;
}

export interface CashFlowForecast {
  timeline: string[];
  receivables: number[];
  payments: number[];
  netFlow: number[];
}

export interface CustomerMatrixItem {
  customerId: string;
  name: string;
  orderAmount: number;
  grossMargin: number;
  orderCount: number;
  deliveryRate: number;
}

export interface FunnelData {
  stages: string[];
  values: number[];
  conversionRates: number[];
}

export interface OverdueOrder {
  orderId: string;
  customer: string;
  amount: number;
  overdueDays: number;
  severity: 'high' | 'medium' | 'low';
  status: string;
}

export interface CostDeviation {
  productId: string;
  name: string;
  standardCost: number;
  actualCost: number;
  deviationRate: number;
}

export interface OrderQuality {
  marginTrend: {
    months: string[];
    estimated: number[];
    actual: number[];
  };
  customerMarginRank: Array<{
    name: string;
    margin: number;
    orderCount: number;
  }>;
  marginDistribution: Array<{
    range: string;
    count: number;
  }>;
  deliveryTrend: {
    months: string[];
    rate: number[];
  };
  overdueReasons: Array<{
    reason: string;
    count: number;
    percentage: number;
  }>;
  customerDeliveryMatrix: Array<{
    customer: string;
    jan: number;
    feb: number;
    mar: number;
    apr: number;
    may: number;
    jun: number;
  }>;
}

export interface FinancialPressure {
  scenarios: {
    baseline: number[];
    optimistic: number[];
    pessimistic: number[];
  };
  months: string[];
  orderPurchase: {
    months: string[];
    orderAmount: number[];
    purchaseAmount: number[];
  };
  abnormalOrders: Array<{
    orderId: string;
    type: string;
    amount: number;
    status: string;
  }>;
  aging: {
    receivables: Array<{
      range: string;
      amount: number;
      percentage: number;
    }>;
    payables: Array<{
      range: string;
      amount: number;
      percentage: number;
    }>;
  };
  dsoRank: Array<{
    name: string;
    dso: number;
  }>;
}

export interface CostAnalysis {
  productDeviation: Array<{
    product: string;
    standard: number;
    actual: number;
    deviation: number;
  }>;
  deviationTrend: {
    months: string[];
    rate: number[];
  };
  deviationReasons: Array<{
    reason: string;
    amount: number;
    percentage: number;
  }>;
  supplierImpact: Array<{
    supplier: string;
    cost: number;
    deviation: number;
  }>;
}

export interface Alert {
  id: number;
  type: 'overdue' | 'cashflow' | 'cost';
  level: 'high' | 'medium' | 'low';
  message: string;
  time: string;
}

export interface CustomerDetail {
  id: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
  address: string;
  credit: string;
  totalOrders: number;
  totalAmount: number;
  avgMargin: number;
  deliveryRate: number;
  receivables: number;
  orders: Array<{
    orderId: string;
    amount: number;
    margin: number;
    status: string;
    deliveryDate: string;
  }>;
  deliveryHistory: Array<{
    month: string;
    rate: number;
  }>;
}

export interface FilterParams {
  timeRange: string;
  dataSource: 'standard' | 'actual' | 'mixed';
  status: 'all' | 'completed' | 'inProgress' | 'notStarted';
  customer?: string[];
  product?: string[];
}
