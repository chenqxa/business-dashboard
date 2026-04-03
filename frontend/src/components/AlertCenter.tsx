import React from 'react';
import { Badge, Dropdown, List, Button, Space, Tag, Empty, Tabs } from 'antd';
import { BellOutlined, WarningOutlined, CloseCircleOutlined } from '@ant-design/icons';

interface Alert {
  id: number;
  type: 'overdue' | 'cashflow' | 'cost';
  level: 'high' | 'medium' | 'low';
  message: string;
  time: string;
}

interface Props {
  alerts: Alert[];
  onMarkRead?: (id: number) => void;
  onMarkAllRead?: () => void;
}

const colors = {
  high: '#ff4d4f',
  medium: '#faad14',
  low: '#1890ff'
};

const icons = {
  overdue: <WarningOutlined />,
  cashflow: <CloseCircleOutlined />,
  cost: <WarningOutlined />
};

const AlertCenter: React.FC<Props> = ({ alerts, onMarkRead, onMarkAllRead }) => {
  const highAlerts = alerts.filter(a => a.level === 'high');
  const mediumAlerts = alerts.filter(a => a.level === 'medium');
  const lowAlerts = alerts.filter(a => a.level === 'low');
  void lowAlerts;

  const renderAlertItem = (item: Alert) => (
    <List.Item
      actions={[
        <Button 
          type="link" 
          size="small" 
          onClick={() => onMarkRead?.(item.id)}
        >
          处理
        </Button>
      ]}
    >
      <List.Item.Meta
        avatar={
          <span style={{ color: colors[item.level], fontSize: '16px' }}>
            {icons[item.type]}
          </span>
        }
        title={
          <Space>
            <span>{item.message}</span>
            <Tag color={colors[item.level]}>
              {item.level === 'high' ? '高' : item.level === 'medium' ? '中' : '低'}
            </Tag>
          </Space>
        }
        description={<span style={{ fontSize: '12px', color: '#8c8c8c' }}>{item.time}</span>}
      />
    </List.Item>
  );

  const dropdownContent = (
    <div style={{ width: 380, maxHeight: 500, overflow: 'auto' }}>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: 600 }}>预警中心</span>
        <Button type="link" size="small" onClick={onMarkAllRead}>
          全部已读
        </Button>
      </div>
      
      {alerts.length === 0 ? (
        <Empty description="暂无预警" style={{ padding: '40px 0' }} />
      ) : (
        <Tabs 
          defaultActiveKey="all" 
          size="small"
          items={[
            {
              key: 'all',
              label: `全部 (${alerts.length})`,
              children: (
                <List
                  dataSource={alerts}
                  renderItem={renderAlertItem}
                  size="small"
                />
              )
            },
            {
              key: 'high',
              label: (
                <span style={highAlerts.length > 0 ? { color: colors.high } : undefined}>
                  高风险 ({highAlerts.length})
                </span>
              ),
              children: (
                <List
                  dataSource={highAlerts}
                  renderItem={renderAlertItem}
                  size="small"
                />
              )
            },
            {
              key: 'medium',
              label: `中风险 (${mediumAlerts.length})`,
              children: (
                <List
                  dataSource={mediumAlerts}
                  renderItem={renderAlertItem}
                  size="small"
                />
              )
            }
          ]}
        />
      )}
    </div>
  );

  return (
    <Dropdown 
      dropdownRender={() => dropdownContent} 
      trigger={['click']}
      placement="bottomRight"
    >
      <Badge count={highAlerts.length} size="small" offset={[-2, 2]}>
        <Button 
          type="text" 
          icon={<BellOutlined style={{ fontSize: '18px' }} />}
          style={{ color: highAlerts.length > 0 ? colors.high : undefined }}
        />
      </Badge>
    </Dropdown>
  );
};

export default AlertCenter;
