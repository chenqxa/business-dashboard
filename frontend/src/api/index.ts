import axios from 'axios';
import type {
  KPICard,
  CashFlowForecast,
  CustomerMatrixItem,
  FunnelData,
  OverdueOrder,
  CostDeviation,
  OrderQuality,
  FinancialPressure,
  CostAnalysis,
  Alert,
  CustomerDetail
} from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000
});

export const dashboardApi = {
  getKPI: () => api.get<KPICard[]>('/kpi'),
  getCashFlowForecast: () => api.get<CashFlowForecast>('/cash-flow-forecast'),
  getCustomerMatrix: () => api.get<CustomerMatrixItem[]>('/customer-matrix'),
  getOrderFunnel: () => api.get<FunnelData>('/order-funnel'),
  getOverdueOrders: () => api.get<OverdueOrder[]>('/overdue-orders'),
  getCostDeviation: () => api.get<CostDeviation[]>('/cost-deviation'),
  getOrderQuality: () => api.get<OrderQuality>('/order-quality'),
  getFinancialPressure: () => api.get<FinancialPressure>('/financial-pressure'),
  getCostAnalysis: () => api.get<CostAnalysis>('/cost-analysis'),
  getAlerts: () => api.get<Alert[]>('/alerts'),
  getCustomerDetail: (id: string) => api.get<CustomerDetail>(`/customer/${id}`),
  getMarginComparison: (params?: any) => api.get<any>('/margin-comparison', { params }),
  getOrderStats: (params?: any) => api.get<{ totalOrders: number; totalAmount: number }>('/order-stats', { params }),
  getAvgDeliveryTerm: (params?: any) => api.get<{ avgDeliveryTerm: number }>('/avg-delivery-term', { params }),
  getOrderCountDetail: (params?: any) => api.get<any>('/order-count-detail', { params }),
  getOrderAmountDetail: (params?: any) => api.get<any>('/order-amount-detail', { params }),
  getDeliveryCount: (params?: any) => api.get<{ deliveryCount: number }>('/delivery-count', { params }),
  getOrderMonthlyTrend: () => api.get<{ months: string[]; orderCounts: number[]; totalAmounts: number[] }>('/order-monthly-trend'),
  getOrderList: (params?: any) => api.get<{ total: number; list: any[] }>('/order-list', { params }),
  getOrderMargin: (params?: any) => api.get<{ summary: { marginRate: number; totalAmount: number }; trend: { months: string[]; marginRates: number[] } }>('/order-margin', { params }),
  getActualMargin: (params?: any) => api.get<{ summary: { actualMarginRate: number; orderMarginRate: number; deltaRate: number; totalAmount: number; invoiceAmount: number }; trend: { months: string[]; actualRates: number[]; orderRates: number[]; invoiceAmounts: number[] } }>('/actual-margin', { params }),
  getInvoiceAmountDetail: (params?: any) => api.get<{ trend: { month: string; totalAmount: number; noTaxAmount: number; costAmount: number; invoiceCount: number }[]; customerRank: { customer: string; totalAmount: number; noTaxAmount: number; invoiceCount: number; avgInvoiceAmount: number }[]; summary: { totalAmount: number; noTaxAmount: number; costAmount: number; invoiceCount: number; avgInvoiceAmount: number; maxInvoiceAmount: number } }>('/invoice-amount-detail', { params }),
  getAvgDeliveryTermDetail: (params?: any) => api.get<{ trend: { month: string; avgDeliveryTerm: number; minDeliveryTerm: number; maxDeliveryTerm: number; orderCount: number }[]; customerRank: { customer: string; avgDeliveryTerm: number; orderCount: number; minDeliveryTerm: number; maxDeliveryTerm: number }[]; summary: { avgDeliveryTerm: number; minDeliveryTerm: number; maxDeliveryTerm: number; orderCount: number } }>('/avg-delivery-term-detail', { params }),
  getInvoiceList: (params?: any) => api.get<{ total: number; list: { invoiceNo: string; invoiceDate: string; customer: string; totalAmount: number; noTaxAmount: number; lineCount: number }[] }>('/invoice-list', { params }),
};
