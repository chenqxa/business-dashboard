import React from 'react';
import { Form, Select, DatePicker, Space, Button } from 'antd';

const { RangePicker } = DatePicker;

interface Props {
  onFilter: (values: any) => void;
}

const GlobalFilter: React.FC<Props> = ({ onFilter }) => {
  const [form] = Form.useForm();

  const timeRange = Form.useWatch('timeRange', form);

  return (
    <Form
      form={form}
      layout="inline"
      initialValues={{
        timeRange: 'last3months',
        dataSource: 'mixed',
        status: 'all'
      }}
      onFinish={onFilter}
    >
      <Form.Item name="timeRange" label="时间范围">
        <Select style={{ width: 150 }}>
          <Select.Option value="last3months">近3个月</Select.Option>
          <Select.Option value="last6months">近6个月</Select.Option>
          <Select.Option value="last12months">近12个月</Select.Option>
          <Select.Option value="next30days">未来30天</Select.Option>
          <Select.Option value="next60days">未来60天</Select.Option>
          <Select.Option value="next90days">未来90天</Select.Option>
          <Select.Option value="custom">自定义</Select.Option>
        </Select>
      </Form.Item>
      
      {timeRange === 'custom' && (
        <Form.Item name="dateRange" label="选择日期">
          <RangePicker />
        </Form.Item>
      )}

      <Form.Item name="dataSource" label="数据来源">
        <Select style={{ width: 150 }}>
          <Select.Option value="standard">仅预估（标准成本）</Select.Option>
          <Select.Option value="actual">仅核算（实际成本）</Select.Option>
          <Select.Option value="mixed">混合</Select.Option>
        </Select>
      </Form.Item>

      <Form.Item name="status" label="订单状态">
        <Select style={{ width: 120 }}>
          <Select.Option value="all">全部</Select.Option>
          <Select.Option value="completed">已完成</Select.Option>
          <Select.Option value="inProgress">进行中</Select.Option>
          <Select.Option value="notStarted">未开始</Select.Option>
        </Select>
      </Form.Item>

      <Form.Item name="customer" label="客户">
        <Select
          style={{ width: 200 }}
          mode="multiple"
          placeholder="选择客户"
          allowClear
          options={[
            { label: '华为技术有限公司', value: 'C001' },
            { label: '比亚迪股份有限公司', value: 'C002' },
            { label: '宁德时代新能源', value: 'C003' },
            { label: '立讯精密工业', value: 'C004' },
            { label: '歌尔股份有限公司', value: 'C005' }
          ]}
        />
      </Form.Item>

      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit">
            应用筛选
          </Button>
          <Button onClick={() => form.resetFields()}>
            重置
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default GlobalFilter;
