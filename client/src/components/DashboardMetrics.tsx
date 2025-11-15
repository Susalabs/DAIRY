import { Card, Row, Col, Typography, Progress } from "antd";

const { Text } = Typography;

interface DashboardMetricsProps {
  stats: {
    production: {
      today: number;
      thisMonth: number;
      trends: Array<{
        month: string;
        litres: number;
        entries: number;
      }>;
    };
    summary: {
      totalRevenue: number;
      totalExpenses: number;
      netProfit: number;
      efficiency: number;
    };
  };
}

export default function DashboardMetrics({ stats }: DashboardMetricsProps) {
  const { production, summary } = stats;

  return (
    <Row gutter={16}>
      <Col span={8}>
        <Card title="Production Trends">
          <div className="space-y-3">
            {production.trends.slice(-6).map((trend) => (
              <div key={trend.month} className="flex justify-between items-center">
                <Text className="text-sm">{trend.month}</Text>
                <div className="flex items-center space-x-2">
                  <Progress
                    percent={Math.min((trend.litres / 5000) * 100, 100)}
                    size="small"
                    style={{ width: 100 }}
                    showInfo={false}
                  />
                  <Text className="text-sm font-medium">{trend.litres}L</Text>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </Col>

      <Col span={8}>
        <Card title="Business Summary">
          <div className="space-y-4">
            <div className="flex justify-between">
              <Text>Total Revenue:</Text>
              <Text strong className="text-green-600">
                ₹{summary.totalRevenue.toFixed(2)}
              </Text>
            </div>
            <div className="flex justify-between">
              <Text>Total Expenses:</Text>
              <Text strong className="text-red-600">
                ₹{summary.totalExpenses.toFixed(2)}
              </Text>
            </div>
            <div className="flex justify-between border-t pt-2">
              <Text strong>Net Profit:</Text>
              <Text strong className={summary.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}>
                ₹{summary.netProfit.toFixed(2)}
              </Text>
            </div>
            <div className="flex justify-between">
              <Text>Production Efficiency:</Text>
              <Text strong className="text-blue-600">
                {summary.efficiency.toFixed(1)} L/animal
              </Text>
            </div>
          </div>
        </Card>
      </Col>

      <Col span={8}>
        <Card title="Performance Indicators">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <Text>Customer Satisfaction</Text>
                <Text strong>85%</Text>
              </div>
              <Progress percent={85} size="small" status="active" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <Text>Order Fulfillment</Text>
                <Text strong>92%</Text>
              </div>
              <Progress percent={92} size="small" status="active" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <Text>Production Quality</Text>
                <Text strong>88%</Text>
              </div>
              <Progress percent={88} size="small" status="active" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <Text>Inventory Health</Text>
                <Text strong>78%</Text>
              </div>
              <Progress percent={78} size="small" status="active" />
            </div>
          </div>
        </Card>
      </Col>
    </Row>
  );
}