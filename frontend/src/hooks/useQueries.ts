import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api';

export const useKPIData = () => {
  return useQuery({
    queryKey: ['kpi'],
    queryFn: async () => {
      const { data } = await dashboardApi.getKPI();
      return data;
    }
  });
};

export const useCashFlowForecast = () => {
  return useQuery({
    queryKey: ['cashFlowForecast'],
    queryFn: async () => {
      const { data } = await dashboardApi.getCashFlowForecast();
      return data;
    }
  });
};

export const useCustomerMatrix = () => {
  return useQuery({
    queryKey: ['customerMatrix'],
    queryFn: async () => {
      const { data } = await dashboardApi.getCustomerMatrix();
      return data;
    }
  });
};

export const useOrderFunnel = () => {
  return useQuery({
    queryKey: ['orderFunnel'],
    queryFn: async () => {
      const { data } = await dashboardApi.getOrderFunnel();
      return data;
    }
  });
};

export const useOrderStats = (params?: any) => {
  return useQuery({
    queryKey: ['orderStats', params],
    queryFn: async () => {
      const { data } = await dashboardApi.getOrderStats(params);
      return data;
    }
  });
};

export const useOverdueOrders = () => {
  return useQuery({
    queryKey: ['overdueOrders'],
    queryFn: async () => {
      const { data } = await dashboardApi.getOverdueOrders();
      return data;
    }
  });
};

export const useAvgDeliveryTerm = (params?: any) => {
  return useQuery({
    queryKey: ['avgDeliveryTerm', params],
    queryFn: async () => {
      const { data } = await dashboardApi.getAvgDeliveryTerm(params);
      return data;
    }
  });
};

export const useOrderCountDetail = (params?: any) => {
  return useQuery({
    queryKey: ['orderCountDetail', params],
    queryFn: async () => {
      const { data } = await dashboardApi.getOrderCountDetail(params);
      return data;
    }
  });
};

export const useOrderAmountDetail = (params?: any) => {
  return useQuery({
    queryKey: ['orderAmountDetail', params],
    queryFn: async () => {
      const { data } = await dashboardApi.getOrderAmountDetail(params);
      return data;
    }
  });
};

export const useDeliveryCount = (params?: any) => {
  return useQuery({
    queryKey: ['deliveryCount', params],
    queryFn: async () => {
      const { data } = await dashboardApi.getDeliveryCount(params);
      return data;
    }
  });
};

export const useCostDeviation = () => {
  return useQuery({
    queryKey: ['costDeviation'],
    queryFn: async () => {
      const { data } = await dashboardApi.getCostDeviation();
      return data;
    }
  });
};

export const useOrderQuality = () => {
  return useQuery({
    queryKey: ['orderQuality'],
    queryFn: async () => {
      const { data } = await dashboardApi.getOrderQuality();
      return data;
    }
  });
};

export const useMarginComparison = (params?: any) => {
  return useQuery({
    queryKey: ['marginComparison', params],
    queryFn: async () => {
      const { data } = await dashboardApi.getMarginComparison(params);
      return data;
    }
  });
};

export const useFinancialPressure = () => {
  return useQuery({
    queryKey: ['financialPressure'],
    queryFn: async () => {
      const { data } = await dashboardApi.getFinancialPressure();
      return data;
    }
  });
};

export const useCostAnalysis = () => {
  return useQuery({
    queryKey: ['costAnalysis'],
    queryFn: async () => {
      const { data } = await dashboardApi.getCostAnalysis();
      return data;
    }
  });
};

export const useAlerts = () => {
  return useQuery({
    queryKey: ['alerts'],
    queryFn: async () => {
      const { data } = await dashboardApi.getAlerts();
      return data;
    }
  });
};

export const useCustomerDetail = (id: string) => {
  return useQuery({
    queryKey: ['customerDetail', id],
    queryFn: async () => {
      const { data } = await dashboardApi.getCustomerDetail(id);
      return data;
    },
    enabled: !!id
  });
};

export const useOrderMonthlyTrend = () => {
  return useQuery({
    queryKey: ['orderMonthlyTrend'],
    queryFn: async () => {
      const { data } = await dashboardApi.getOrderMonthlyTrend();
      return data;
    }
  });
};

export const useOrderList = (params?: any) => {
  return useQuery({
    queryKey: ['orderList', params],
    queryFn: async () => {
      const { data } = await dashboardApi.getOrderList(params);
      return data;
    }
  });
};

export const useOrderMargin = (params?: any) => {
  return useQuery({
    queryKey: ['orderMargin', params],
    queryFn: async () => {
      const { data } = await dashboardApi.getOrderMargin(params);
      return data;
    }
  });
};

export const useActualMargin = (params?: any) => {
  return useQuery({
    queryKey: ['actualMargin', params],
    queryFn: async () => {
      const { data } = await dashboardApi.getActualMargin(params);
      return data;
    }
  });
};

export const useInvoiceAmountDetail = (params?: any) => {
  return useQuery({
    queryKey: ['invoiceAmountDetail', params],
    queryFn: async () => {
      const { data } = await dashboardApi.getInvoiceAmountDetail(params);
      return data;
    }
  });
};

export const useAvgDeliveryTermDetail = (params?: any) => {
  return useQuery({
    queryKey: ['avgDeliveryTermDetail', params],
    queryFn: async () => {
      const { data } = await dashboardApi.getAvgDeliveryTermDetail(params);
      return data;
    }
  });
};

export const useInvoiceList = (params?: any) => {
  return useQuery({
    queryKey: ['invoiceList', params],
    queryFn: async () => {
      const { data } = await dashboardApi.getInvoiceList(params);
      return data;
    }
  });
};
