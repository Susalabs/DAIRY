import  { useState, useEffect } from "react";
import {
  Table,
  Card,
  Typography,
  Row,
  Col,
  Statistic,
  Tag,
  DatePicker,

  Space,
} from "antd";
import {
  BarChartOutlined,

  TeamOutlined,
  ShoppingCartOutlined,
} from "@ant-design/icons";
import { usePurchase } from "../../hooks/usePurchase";
import type { Dayjs } from "dayjs";


const { Title, Text } = Typography;
const { RangePicker } = DatePicker;


export default function StatsTab() {
  const {
    monthlyStats,
    vendorStats,
    fetchMonthlyStats,
    fetchVendorStats,
  } = usePurchase();

  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null);

  // Load stats on mount and when filters change
  useEffect(() => {
    const params: any = {};
    
    if (dateRange) {
      params.from = dateRange[0].format('YYYY-MM-DD');
      params.to = dateRange[1].format('YYYY-MM-DD');
    }

    fetchMonthlyStats(params);
    fetchVendorStats(params);
  }, [dateRange, fetchMonthlyStats, fetchVendorStats]);

  // Calculate overall stats
  const totalOrders = monthlyStats?.overall.totalOrders || 0;
  const totalAmount = monthlyStats?.overall.totalAmount || 0;
  const totalQuantity = monthlyStats?.overall.totalQuantity || 0;

  // Calculate feed purchases
  const feedStats = monthlyStats?.categories.find(cat => cat._id === 'feed');
  const feedQuantity = feedStats?.categoryTotalQuantity || 0;
  const feedAmount = feedStats?.categoryTotalAmount || 0;



  // Monthly stats table columns
  const monthlyColumns = [
    {
      title: "Category",
      dataIndex: "_id",
      key: "category",
      render: (category: string) => {
        const categoryConfig = {
          feed: { color: 'green', text: 'Animal Feed', icon: '🌾' },
          medicine: { color: 'red', text: 'Medicine', icon: '💊' },
          equipment: { color: 'blue', text: 'Equipment', icon: '🔧' },
          other: { color: 'gray', text: 'Other', icon: '📦' },
        };
        const config = categoryConfig[category as keyof typeof categoryConfig] || { color: 'gray', text: category, icon: '📦' };
        return (
          <Tag color={config.color}>
            {config.icon} {config.text}
          </Tag>
        );
      },
    },
    {
      title: "Total Quantity",
      dataIndex: "categoryTotalQuantity",
      key: "quantity",
      render: (quantity: number) => (
        <Text strong className="text-orange-600">
          {quantity} kg
        </Text>
      ),
    },
    {
      title: "Total Amount",
      dataIndex: "categoryTotalAmount",
      key: "amount",
      render: (amount: number) => (
        <Text strong className="text-purple-600">
          ₹{amount.toFixed(2)}
        </Text>
      ),
    },
    {
      title: "Items",
      dataIndex: "items",
      key: "items",
      render: (items: any[]) => (
        <div className="text-sm text-gray-600">
          {items.length} items
        </div>
      ),
    },
  ];

  // Vendor stats table columns
  const vendorColumns = [
    {
      title: "Vendor",
      dataIndex: "vendorName",
      key: "vendorName",
      render: (name: string, record: any) => (
        <div>
          <div className="font-medium">{name}</div>
          <div className="text-xs text-gray-500">{record.vendorType}</div>
        </div>
      ),
    },
    {
      title: "Total Orders",
      dataIndex: "totalOrders",
      key: "totalOrders",
      render: (orders: number) => (
        <Text strong className="text-blue-600">
          {orders}
        </Text>
      ),
    },
    {
      title: "Total Amount",
      dataIndex: "totalAmount",
      key: "totalAmount",
      render: (amount: number) => (
        <Text strong className="text-purple-600">
          ₹{amount.toFixed(2)}
        </Text>
      ),
    },
    {
      title: "Total Quantity",
      dataIndex: "totalQuantity",
      key: "totalQuantity",
      render: (quantity: number) => (
        <Text strong className="text-orange-600">
          {quantity} kg
        </Text>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <Title level={4} className="!mb-1">
            Purchase Statistics
          </Title>
          <Text type="secondary">
            Analyze purchase data and vendor performance
          </Text>
        </div>
        <Space>
          <RangePicker
            value={dateRange}
            onChange={(dates) => {
              if (dates && dates[0] && dates[1]) {
                setDateRange([dates[0], dates[1]]);
              } else {
                setDateRange(null);
              }
            }}
            size="large"
            placeholder={['Start Date', 'End Date']}
          />
        </Space>
      </div>

      {/* Summary Stats */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Orders"
              value={totalOrders}
              prefix={<ShoppingCartOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Amount"
              value={totalAmount}
              prefix="₹"
              precision={2}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Quantity"
              value={totalQuantity}
              suffix="kg"
              prefix="⚖️"
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Feed Purchases"
              value={feedAmount}
              prefix="₹"
              precision={2}
              valueStyle={{ color: '#52c41a' }}
            />
            <div className="mt-2 text-sm text-gray-600">
              <Tag color="green">{feedQuantity} kg</Tag>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Monthly Breakdown */}
      <Row gutter={16} className="mb-6">
        <Col span={12}>
          <Card
            title={
              <div className="flex items-center">
                <BarChartOutlined className="text-green-500 mr-2" />
                Monthly Purchase Breakdown
              </div>
            }
          >
            <Table
              columns={monthlyColumns}
              dataSource={monthlyStats?.categories || []}
              rowKey="_id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card
            title={
              <div className="flex items-center">
                <TeamOutlined className="text-blue-500 mr-2" />
                Vendor Performance
              </div>
            }
          >
            <Table
              columns={vendorColumns}
              dataSource={vendorStats}
              rowKey="_id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      {/* Detailed Item Breakdown */}
      {monthlyStats?.categories.map(category => (
        <Card
          key={category._id}
          title={
            <div className="flex items-center">
              {category._id === 'feed' ? '🌾' : 
               category._id === 'medicine' ? '💊' : 
               category._id === 'equipment' ? '🔧' : '📦'}
              <span className="ml-2">
                {category._id.charAt(0).toUpperCase() + category._id.slice(1)} Items
              </span>
            </div>
          }
          className="mb-4"
        >
          <Table
            columns={[
              {
                title: "Item Name",
                dataIndex: "name",
                key: "name",
              },
              {
                title: "Unit",
                dataIndex: "unit",
                key: "unit",
                render: (unit: string) => (
                  <Tag color="blue">{unit}</Tag>
                ),
              },
              {
                title: "Quantity",
                dataIndex: "quantity",
                key: "quantity",
                render: (quantity: number) => (
                  <Text strong>{quantity}</Text>
                ),
              },
              {
                title: "Amount",
                dataIndex: "amount",
                key: "amount",
                render: (amount: number) => (
                  <Text strong className="text-purple-600">
                    ₹{amount.toFixed(2)}
                  </Text>
                ),
              },
              {
                title: "Orders",
                dataIndex: "orderCount",
                key: "orderCount",
                render: (count: number) => (
                  <Text type="secondary">{count}</Text>
                ),
              },
            ]}
            dataSource={category.items}
            rowKey="name"
            pagination={false}
            size="small"
          />
        </Card>
      ))}
    </div>
  );
}