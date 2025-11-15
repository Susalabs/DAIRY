import { Card, Row, Col, Statistic, Typography, Tag, Space, Progress } from "antd";
import {
  UserOutlined,
  CoffeeOutlined,

  ShopOutlined,
  ClockCircleOutlined,
  BarChartOutlined,

  ArrowUpOutlined,
  ArrowDownOutlined,

} from "@ant-design/icons";

const { Text } = Typography;

interface DashboardStatsProps {
  stats: {
    overview: {
      animals: {
        total: number;
        active: number;
        types: {
          cow?: number;
          buffalo?: number;
        };
      };
      customers: {
        total: number;
        active: number;
        autoEntry: number;
        status: {
          active: number;
          inactive: number;
        };
      };
      vendors: {
        total: number;
        active: number;
        types: {
          feed?: number;
          medicine?: number;
          equipment?: number;
          other?: number;
        };
      };
      purchases: {
        total: number;
        pending: number;
        delivered: number;
      };
    };
    production: {
      today: number;
      thisMonth: number;
      trends: Array<{
        month: string;
        litres: number;
        entries: number;
      }>;
    };
    sales: {
      today: {
        litres: number;
        amount: number;
      };
      thisMonth: {
        litres: number;
        amount: number;
      };
    };
    summary: {
      totalRevenue: number;
      totalExpenses: number;
      netProfit: number;
      efficiency: number;
    };
  };
}

export default function DashboardStats({ stats }: DashboardStatsProps) {
  const { overview, production, sales, summary } = stats;

  // Calculate growth indicators
  const productionGrowth = production.trends.length > 1 
    ? ((production.trends[production.trends.length - 1]?.litres || 0) - (production.trends[production.trends.length - 2]?.litres || 0)) / (production.trends[production.trends.length - 2]?.litres || 1) * 100
    : 0;

  return (
    <>
      {/* Quick Stats Row */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Animals"
              value={overview.animals.active}
              prefix="🐄"
              valueStyle={{ color: '#1890ff' }}
              suffix={
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  / {overview.animals.total}
                </Text>
              }
            />
            <div className="mt-2 text-sm text-gray-600">
              <Space size="small">
                {overview.animals.types.cow && (
                  <Tag color="blue">{overview.animals.types.cow} Cows</Tag>
                )}
                {overview.animals.types.buffalo && (
                  <Tag color="orange">{overview.animals.types.buffalo} Buffalo</Tag>
                )}
              </Space>
            </div>
          </Card>
        </Col>

        <Col span={6}>
          <Card>
            <Statistic
              title="Active Customers"
              value={overview.customers.active}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#52c41a' }}
              suffix={
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  / {overview.customers.total}
                </Text>
              }
            />
            <div className="mt-2 text-sm text-gray-600">
              <Tag color="green">{overview.customers.autoEntry} Auto Entry</Tag>
            </div>
          </Card>
        </Col>

        <Col span={6}>
          <Card>
            <Statistic
              title="Today's Production"
              value={production.today}
              suffix="L"
              prefix={<CoffeeOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
            <div className="mt-2 text-sm text-gray-600">
              <Space>
                {productionGrowth > 0 ? (
                  <ArrowUpOutlined style={{ color: '#52c41a' }} />
                ) : (
                  <ArrowDownOutlined style={{ color: '#ff4d4f' }} />
                )}
                <Text type="secondary">
                  {Math.abs(productionGrowth).toFixed(1)}% from last month
                </Text>
              </Space>
            </div>
          </Card>
        </Col>

        <Col span={6}>
          <Card>
            <Statistic
              title="Today's Sales"
              value={sales.today.amount}
              prefix="₹"
              precision={2}
              valueStyle={{ color: '#722ed1' }}
            />
            <div className="mt-2 text-sm text-gray-600">
              <Text type="secondary">{sales.today.litres}L milk</Text>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Second Row - Business Metrics */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="Active Vendors"
              value={overview.vendors.active}
              prefix={<ShopOutlined />}
              valueStyle={{ color: '#13c2c2' }}
              suffix={
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  / {overview.vendors.total}
                </Text>
              }
            />
            <div className="mt-2 text-sm text-gray-600">
              {Object.entries(overview.vendors.types).map(([type, count]) => (
                <Tag key={type} color="cyan" className="mb-1">
                  {count} {type}
                </Tag>
              ))}
            </div>
          </Card>
        </Col>

        <Col span={6}>
          <Card>
            <Statistic
              title="Pending Orders"
              value={overview.purchases.pending}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
              suffix={
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  / {overview.purchases.total}
                </Text>
              }
            />
            <div className="mt-2 text-sm text-gray-600">
              <Tag color="green">{overview.purchases.delivered} Delivered</Tag>
            </div>
          </Card>
        </Col>

        <Col span={6}>
          <Card>
            <Statistic
              title="Monthly Production"
              value={production.thisMonth}
              suffix="L"
              prefix={<BarChartOutlined />}
              valueStyle={{ color: '#eb2f96' }}
            />
            <div className="mt-2">
              <Progress
                percent={Math.min((production.thisMonth / 10000) * 100, 100)}
                size="small"
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068',
                }}
              />
            </div>
          </Card>
        </Col>

        <Col span={6}>
          <Card>
            <Statistic
              title="Monthly Revenue"
              value={summary.totalRevenue}
              prefix="₹"
              precision={2}
              valueStyle={{ color: '#52c41a' }}
            />
            <div className="mt-2">
              <Progress
                percent={Math.min((summary.totalRevenue / 50000) * 100, 100)}
                size="small"
                strokeColor={{
                  '0%': '#ff4d4f',
                  '100%': '#52c41a',
                }}
              />
            </div>
          </Card>
        </Col>
      </Row>
    </>
  );
}