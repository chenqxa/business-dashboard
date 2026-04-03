import React from 'react';
import { Space, Button, Select, Tooltip, message } from 'antd';
import { ReloadOutlined, FullscreenOutlined, DownloadOutlined } from '@ant-design/icons';

interface Props {
  lastUpdateTime?: string;
  onRefresh: () => void;
  loading?: boolean;
}

const ToolBar: React.FC<Props> = ({ lastUpdateTime, onRefresh, loading }) => {
  const [autoRefresh, setAutoRefresh] = React.useState<string>('off');

  React.useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    
    if (autoRefresh !== 'off') {
      const seconds = parseInt(autoRefresh);
      interval = setInterval(() => {
        onRefresh();
      }, seconds * 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, onRefresh]);

  const handleExport = () => {
    message.info('导出功能开发中...');
  };

  const handleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen();
    }
  };

  return (
    <Space>
      {lastUpdateTime && (
        <span style={{ fontSize: '12px', color: '#8c8c8c' }}>
          更新于: {lastUpdateTime}
        </span>
      )}
      
      <Select
        value={autoRefresh}
        onChange={setAutoRefresh}
        style={{ width: 120 }}
        size="small"
        options={[
          { value: 'off', label: '自动刷新: 关闭' },
          { value: '30', label: '每30秒' },
          { value: '60', label: '每1分钟' },
          { value: '300', label: '每5分钟' }
        ]}
      />

      <Tooltip title="刷新数据">
        <Button 
          type="text" 
          icon={<ReloadOutlined spin={loading} />} 
          onClick={onRefresh}
          loading={loading}
        />
      </Tooltip>

      <Tooltip title="导出报表">
        <Button 
          type="text" 
          icon={<DownloadOutlined />} 
          onClick={handleExport}
        />
      </Tooltip>

      <Tooltip title="全屏">
        <Button 
          type="text" 
          icon={<FullscreenOutlined />} 
          onClick={handleFullscreen}
        />
      </Tooltip>
    </Space>
  );
};

export default ToolBar;
