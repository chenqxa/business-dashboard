import React from 'react';
import { Row, Col, Tooltip } from 'antd';
import {
  ArrowUpOutlined, ArrowDownOutlined,
  WarningOutlined, InfoCircleOutlined,
  OrderedListOutlined, AccountBookOutlined, RiseOutlined,
  AreaChartOutlined, ClockCircleOutlined, BarChartOutlined,
  DollarOutlined, FundOutlined
} from '@ant-design/icons';

interface KPIItem {
  title: string;
  value: number | string;
  unit?: string;
  trend?: 'up' | 'down' | 'flat';
  trendValue?: number;
  prevValue?: number;
  suffix?: string;
  prefix?: string;
  alert?: boolean;
  alertText?: string;
  color?: string;
  subValue?: string;
  detailType?: string;
  tip?: string;
  desc?: string;
  secondaryValue?: number;
  secondaryUnit?: string;
  secondaryLabel?: string;
  secondaryTrend?: {
    trend: 'up' | 'down' | 'flat';
    trendValue: number;
    prevValue?: number;
  };
}

interface Props {
  data: KPIItem[];
  onCardClick?: (item: KPIItem, index: number) => void;
}

type CardTheme = {
  color: string;
  bg: string;
  border: string;
  iconBg: string;
  Icon: React.ComponentType<any>;
};

const THEMES: Record<string, CardTheme> = {
  orderCount:      { color: '#4F46E5', bg: '#F5F3FF', border: '#C4B5FD', iconBg: '#EDE9FE', Icon: OrderedListOutlined },
  orderAmount:     { color: '#1D4ED8', bg: '#EFF6FF', border: '#BFDBFE', iconBg: '#DBEAFE', Icon: AccountBookOutlined },
  invoiceAmount:   { color: '#0891B2', bg: '#ECFEFF', border: '#67E8F9', iconBg: '#CFFAFE', Icon: DollarOutlined },
  avgMargin:       { color: '#047857', bg: '#F0FDF4', border: '#86EFAC', iconBg: '#D1FAE5', Icon: RiseOutlined },
  orderMargin:     { color: '#047857', bg: '#F0FDF4', border: '#86EFAC', iconBg: '#D1FAE5', Icon: RiseOutlined },
  actualMargin:    { color: '#0E7490', bg: '#ECFEFF', border: '#67E8F9', iconBg: '#CFFAFE', Icon: AreaChartOutlined },
  avgDeliveryTerm: { color: '#B45309', bg: '#FFFBEB', border: '#FCD34D', iconBg: '#FEF3C7', Icon: ClockCircleOutlined },
  receivables:     { color: '#7C3AED', bg: '#F5F3FF', border: '#C4B5FD', iconBg: '#EDE9FE', Icon: DollarOutlined },
  payables:        { color: '#1D4ED8', bg: '#EFF6FF', border: '#BFDBFE', iconBg: '#DBEAFE', Icon: FundOutlined },
  dso:             { color: '#B45309', bg: '#FFFBEB', border: '#FCD34D', iconBg: '#FEF3C7', Icon: ClockCircleOutlined },
  conversion:      { color: '#047857', bg: '#F0FDF4', border: '#86EFAC', iconBg: '#D1FAE5', Icon: BarChartOutlined },
  standardCost:    { color: '#7C3AED', bg: '#F5F3FF', border: '#C4B5FD', iconBg: '#EDE9FE', Icon: AccountBookOutlined },
  actualCost:      { color: '#1D4ED8', bg: '#EFF6FF', border: '#BFDBFE', iconBg: '#DBEAFE', Icon: BarChartOutlined },
  deviationRate:   { color: '#0E7490', bg: '#ECFEFF', border: '#67E8F9', iconBg: '#CFFAFE', Icon: AreaChartOutlined },
  abnormalProducts:{ color: '#B91C1C', bg: '#FEF2F2', border: '#FECACA', iconBg: '#FEE2E2', Icon: WarningOutlined },
};

const DEFAULT_THEME: CardTheme = { color: '#4F46E5', bg: '#F5F3FF', border: '#C4B5FD', iconBg: '#EDE9FE', Icon: BarChartOutlined };
const ALERT_THEME: CardTheme  = { color: '#B91C1C', bg: '#FEF2F2', border: '#FECACA', iconBg: '#FEE2E2', Icon: WarningOutlined };

const fmtValue = (value: number | string | undefined, unit?: string): string => {
  if (value === undefined || value === null) return '-';
  if (typeof value === 'string') return value;
  if (unit === '%') return value.toFixed(1);
  if (unit === '元') {
    if (Math.abs(value) >= 100000000) return `${(value / 100000000).toFixed(2)}亿`;
    if (Math.abs(value) >= 10000) return `${(value / 10000).toFixed(1)}万`;
    return value.toFixed(0);
  }
  return value.toString();
};

const fmtSuffix = (unit?: string, value?: number): string => {
  if (unit === '%') return '%';
  if (unit === '元') {
    if (value !== undefined && Math.abs(value) >= 100000000) return '亿';
    if (value !== undefined && Math.abs(value) >= 10000) return '万';
    return '元';
  }
  return unit || '';
};

const fmtPrev = (value: number, unit?: string): string => {
  if (unit === '%') return `${value.toFixed(1)}%`;
  if (unit === '元') {
    if (Math.abs(value) >= 10000) return `${(value / 10000).toFixed(1)}万`;
    return `${value.toFixed(0)}元`;
  }
  if (unit === '天') return `${value.toFixed(1)}天`;
  if (unit === '笔') return `${Math.round(value)}笔`;
  return value.toString();
};

const TrendBadge: React.FC<{
  trend?: 'up' | 'down' | 'flat';
  trendValue?: number;
}> = ({ trend, trendValue }) => {
  if (!trend || trendValue === undefined || trend === 'flat') return null;
  const isUp = trend === 'up';
  const tc = isUp ? '#059669' : '#DC2626';
  const tbg = isUp ? 'rgba(5,150,105,0.08)' : 'rgba(220,38,38,0.08)';
  const tborder = isUp ? 'rgba(5,150,105,0.2)' : 'rgba(220,38,38,0.2)';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 10px', borderRadius: 20,
      background: tbg, border: `1px solid ${tborder}`,
      fontSize: 12, color: tc, fontWeight: 700
    }}>
      {isUp ? <ArrowUpOutlined style={{ fontSize: 10 }} /> : <ArrowDownOutlined style={{ fontSize: 10 }} />}
      {isUp ? '+' : ''}{trendValue.toFixed(1)}%
    </span>
  );
};

const PageKPI: React.FC<Props> = ({ data, onCardClick }) => {
  const [hovered, setHovered] = React.useState<number | null>(null);
  React.useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    return () => {
      if (interval) clearInterval(interval);
    };
  }, []);

  return (
    <div style={{ marginBottom: 28 }}>
      <Row gutter={[16, 16]}>
        {data.map((item, index) => {
          const theme = item.alert
            ? ALERT_THEME
            : (THEMES[item.detailType || ''] || DEFAULT_THEME);
          const { color, bg, border, iconBg, Icon } = theme;
          const isHovered = hovered === index;
          const hasSec = item.secondaryValue !== undefined;

          return (
            <Col xs={24} sm={12} lg={data.length >= 5 ? Math.floor(24 / data.length) : 6} key={index}>
              <div
                onClick={() => onCardClick?.(item, index)}
                onMouseEnter={() => setHovered(index)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  background: bg,
                  borderRadius: 20,
                  border: `1.5px solid ${isHovered ? color : border}`,
                  padding: '20px 22px 18px',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: isHovered
                    ? `0 8px 32px ${color}22, 0 2px 8px rgba(0,0,0,0.06)`
                    : '0 1px 4px rgba(0,0,0,0.05)',
                  transition: 'all 0.25s ease',
                  transform: isHovered ? 'translateY(-3px)' : 'none',
                }}
              >
                {/* 大型装饰图标（背景） */}
                <Icon style={{
                  position: 'absolute', right: -8, bottom: -10,
                  fontSize: 88, color: color, opacity: 0.055,
                  pointerEvents: 'none', userSelect: 'none'
                }} />

                {/* ── 标题行 ── */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: 10,
                    background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {item.alert
                      ? <WarningOutlined style={{ fontSize: 16, color }} />
                      : <Icon style={{ fontSize: 16, color }} />
                    }
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#374151', flex: 1, lineHeight: 1.3 }}>
                    {item.title}
                  </span>
                  {item.tip && (
                    <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{item.tip}</span>} placement="top">
                      <InfoCircleOutlined style={{ fontSize: 13, color: '#9CA3AF', cursor: 'help', flexShrink: 0 }} />
                    </Tooltip>
                  )}
                </div>

                {/* ── 主体数值区 ── */}
                <div style={{ flex: 1 }}>
                  {hasSec && item.secondaryUnit !== '元' ? (
                    /* 双指标并排（如订单总数+交货数） */
                    <div style={{ display: 'flex', gap: 0 }}>
                      {/* 主指标 */}
                      <div style={{ flex: 1, paddingRight: 12 }}>
                        <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 500, marginBottom: 6, letterSpacing: 0.3 }}>
                          本月合同
                        </div>
                        <div style={{ fontSize: 34, fontWeight: 800, color, lineHeight: 1, marginBottom: 8 }}>
                          {fmtValue(item.value, item.unit)}
                          <span style={{ fontSize: 13, fontWeight: 500, color: '#9CA3AF', marginLeft: 3 }}>
                            {fmtSuffix(item.unit, typeof item.value === 'number' ? item.value : undefined)}
                          </span>
                        </div>
                        <TrendBadge trend={item.trend} trendValue={item.trendValue} />
                      </div>
                      {/* 分隔线 */}
                      <div style={{ width: 1, background: border, margin: '4px 0' }} />
                      {/* 副指标 */}
                      <div style={{ flex: 1, paddingLeft: 12 }}>
                        <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 500, marginBottom: 6, letterSpacing: 0.3 }}>
                          {item.secondaryLabel}
                        </div>
                        <div style={{ fontSize: 34, fontWeight: 800, color: '#059669', lineHeight: 1, marginBottom: 8 }}>
                          {fmtValue(item.secondaryValue, item.secondaryUnit)}
                          <span style={{ fontSize: 13, fontWeight: 500, color: '#9CA3AF', marginLeft: 3 }}>
                            {fmtSuffix(item.secondaryUnit, item.secondaryValue)}
                          </span>
                        </div>
                        {item.secondaryTrend && (
                          <TrendBadge trend={item.secondaryTrend.trend} trendValue={item.secondaryTrend.trendValue} />
                        )}
                      </div>
                    </div>
                  ) : (
                    /* 单指标（或带金额副指标）布局 */
                    <>
                      <div style={{ fontSize: 40, fontWeight: 800, color, lineHeight: 1, marginBottom: 10 }}>
                        {item.prefix}{fmtValue(item.value, item.unit)}
                        <span style={{ fontSize: 17, fontWeight: 500, color: '#9CA3AF', marginLeft: 4 }}>
                          {fmtSuffix(item.unit, typeof item.value === 'number' ? item.value : undefined)}
                        </span>
                      </div>

                      {/* 副指标（金额型，显示为小标签） */}
                      {hasSec && (
                        <div style={{
                          display: 'inline-flex', alignItems: 'center', gap: 6,
                          background: iconBg, borderRadius: 8, padding: '4px 10px',
                          marginBottom: 10, fontSize: 12, color: '#4B5563', fontWeight: 500
                        }}>
                          <span style={{ color: '#9CA3AF' }}>{item.secondaryLabel}</span>
                          <span style={{ fontWeight: 700, color }}>
                            {fmtValue(item.secondaryValue, item.secondaryUnit)}
                            {fmtSuffix(item.secondaryUnit, item.secondaryValue)}
                          </span>
                        </div>
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <TrendBadge trend={item.trend} trendValue={item.trendValue} />
                        {item.prevValue !== undefined && (
                          <span style={{ fontSize: 11, color: '#9CA3AF' }}>
                            上月 {fmtPrev(item.prevValue, item.unit)}
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* 底部警告文本 */}
                {item.alertText && (
                  <div style={{
                    marginTop: 10, fontSize: 11, color: '#DC2626',
                    fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4
                  }}>
                    <WarningOutlined style={{ fontSize: 10 }} /> {item.alertText}
                  </div>
                )}

                {/* hover 时底部亮条 */}
                <div style={{
                  position: 'absolute', bottom: 0, left: 0, right: 0, height: 3,
                  background: `linear-gradient(90deg, ${color}00, ${color}, ${color}00)`,
                  opacity: isHovered ? 1 : 0,
                  transition: 'opacity 0.25s ease',
                  borderRadius: '0 0 20px 20px'
                }} />
              </div>
            </Col>
          );
        })}
      </Row>
    </div>
  );
};

export default PageKPI;
export type { KPIItem };
