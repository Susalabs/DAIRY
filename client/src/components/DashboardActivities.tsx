import { Card, Row, Col, Timeline, List, Tag, Typography, Space } from "antd";
import {
  CalendarOutlined,
  ShoppingCartOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CoffeeOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

const { Text } = Typography;

interface DashboardActivitiesProps {
  stats: {
    recentActivities: {
      orders: Array<{
        id: string;
        orderNumber: string;
        vendor: string;
        amount: number;
        status: string;
        date: string;
      }>;
      production: Array<{
        id: string;
        animal: string;
        litres: number;
        date: string;
        absent: boolean;
      }>;
    };
  };
}

export default function DashboardActivities({ stats }: DashboardActivitiesProps) {
  const { recentActivities } = stats;

  return (
    <Row gutter={16} className="mb-6">
      <Col span={12}>
        <Card 
          title={
            <Space>
              <CalendarOutlined />
              <span>Recent Activities</span>
            </Space>
          }
        >
          <Timeline>
            {recentActivities.orders.slice(0, 3).map((order) => (
              <Timeline.Item
                key={order.id}
                dot={
                  order.status === 'delivered' ? (
                    <CheckCircleOutlined style={{ color: '#52c41a' }} />
                  ) : (
                    <ClockCircleOutlined style={{ color: '#faad14' }} />
                  )
                }
                color={order.status === 'delivered' ? 'green' : 'orange'}
              >
                <div>
                  <Text strong>Purchase Order #{order.orderNumber}</Text>
                  <div className="text-sm text-gray-600">
                    Vendor: {order.vendor} • Amount: ₹{order.amount.toFixed(2)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {dayjs(order.date).format('DD MMM YYYY')}
                  </div>
                </div>
              </Timeline.Item>
            ))}
            {recentActivities.production.slice(0, 2).map((prod) => (
              <Timeline.Item
                key={prod.id}
                dot={<CoffeeOutlined style={{ color: '#1890ff' }} />}
                color="blue"
              >
                <div>
                  <Text strong>Milk Production</Text>
                  <div className="text-sm text-gray-600">
                    {prod.animal}: {prod.litres}L {prod.absent && '(Absent)'}
                  </div>
                  <div className="text-xs text-gray-500">
                    {dayjs(prod.date).format('DD MMM YYYY')}
                  </div>
                </div>
              </Timeline.Item>
            ))}
          </Timeline>
        </Card>
      </Col>

      <Col span={12}>
        <Card 
          title={
            <Space>
              <ShoppingCartOutlined />
              <span>Recent Purchase Orders</span>
            </Space>
          }
        >
          <List
            dataSource={recentActivities.orders.slice(0, 5)}
            renderItem={(order) => (
              <List.Item>
                <List.Item.Meta
                  avatar={
                    <Tag 
                      color={
                        order.status === 'delivered' ? 'green' : 
                        order.status === 'pending' ? 'orange' : 'red'
                      }
                    >
                      {order.status}
                    </Tag>
                  }
                  title={
                    <Text strong>#{order.orderNumber}</Text>
                  }
                  description={
                    <div>
                      <div>Vendor: {order.vendor}</div>
                      <div>Amount: ₹{order.amount.toFixed(2)}</div>
                      <div className="text-xs text-gray-500">
                        {dayjs(order.date).format('DD MMM YYYY')}
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        </Card>
      </Col>
    </Row>
  );
}