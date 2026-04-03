import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { ConfigProvider, Layout, Menu, Space } from 'antd';
import Overview from './pages/Overview';
import OrderQuality from './pages/OrderQuality';
import FinancialPressure from './pages/FinancialPressure';
import CostAnalysis from './pages/CostAnalysis';
import GlobalFilter from './components/GlobalFilter';
import AlertCenter from './components/AlertCenter';
import ToolBar from './components/ToolBar';
import { useAlerts } from './hooks/useQueries';

const { Header, Content } = Layout;

const queryClient = new QueryClient();

const menuItems = [
  { key: '/overview', label: '总览' },
  { key: '/order-quality', label: '订单质量' },
  { key: '/financial-pressure', label: '资金压力' },
  { key: '/cost-analysis', label: '成本分析' }
];

const AppContent: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { data: alerts = [] } = useAlerts();
  
  const [refreshing, setRefreshing] = React.useState(false);
  const [lastUpdateTime, setLastUpdateTime] = React.useState<string>(
    new Date().toLocaleTimeString()
  );

  const handleMenuClick = (e: { key: string }) => {
    navigate(e.key);
  };

  const [filterParams, setFilterParams] = React.useState<any>({ months: 3 });
  const handleFilter = (values: any) => {
    if (values.timeRange === 'last3months') setFilterParams({ months: 3 });
    else if (values.timeRange === 'last6months') setFilterParams({ months: 6 });
    else if (values.timeRange === 'last12months') setFilterParams({ months: 12 });
    else if (values.timeRange === 'custom' && values.dateRange && values.dateRange.length === 2) {
      setFilterParams({
        startDate: values.dateRange[0].format('YYYY-MM-DD'),
        endDate: values.dateRange[1].format('YYYY-MM-DD')
      });
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries();
    setLastUpdateTime(new Date().toLocaleTimeString());
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleMarkRead = (id: number) => {
    console.log('Mark as read:', id);
  };

  const handleMarkAllRead = () => {
    console.log('Mark all as read');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', background: '#fff', borderBottom: '1px solid #f0f0f0', padding: '0 24px' }}>
        <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#667eea', marginRight: '40px' }}>
          企业经营分析看板
        </div>
        <Menu
          mode="horizontal"
          selectedKeys={[location.pathname]}
          onClick={handleMenuClick}
          style={{ flex: 1, border: 'none' }}
          items={menuItems}
        />
        <Space size="middle">
          <ToolBar 
            lastUpdateTime={lastUpdateTime}
            onRefresh={handleRefresh}
            loading={refreshing}
          />
          <AlertCenter 
            alerts={alerts} 
            onMarkRead={handleMarkRead}
            onMarkAllRead={handleMarkAllRead}
          />
        </Space>
      </Header>
      <Content style={{ background: '#f0f2f5' }}>
        <div style={{ background: '#fff', padding: '16px 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <GlobalFilter onFilter={handleFilter} />
        </div>
        <Routes>
          <Route path="/" element={<Navigate to="/overview" replace />} />
          <Route path="/overview" element={<Overview />} />
          <Route path="/order-quality" element={<OrderQuality filterParams={filterParams} />} />
          <Route path="/financial-pressure" element={<FinancialPressure />} />
          <Route path="/cost-analysis" element={<CostAnalysis />} />
        </Routes>
      </Content>
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#667eea',
          colorSuccess: '#52c41a',
          colorWarning: '#faad14',
          colorError: '#ff4d4f'
        }
      }}
    >
      <QueryClientProvider client={queryClient}>
        <Router>
          <AppContent />
        </Router>
      </QueryClientProvider>
    </ConfigProvider>
  );
};

export default App;
