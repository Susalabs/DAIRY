import  { useState, useEffect } from "react";
import {
  Tabs,
  Card,
  Typography,
  Row,
  Col,
  Statistic,
  Tag,

} from "antd";
import {
  ShoppingCartOutlined,
  BarChartOutlined,
  TeamOutlined,
  InboxOutlined,
} from "@ant-design/icons";
import { usePurchase } from "../../hooks/usePurchase";
import { useLocation, useNavigate } from "react-router-dom";
import VendorsTab from "./VendorsTab";
import ItemsTab from "./ItemsTab";
import OrdersTab from "./OrdersTab";
import StatsTab from "./StatsTab";



const { Title, Text } = Typography;


export default function Purchase() {
  const {
    vendors,

    monthlyStats,

  } = usePurchase();

  const location = useLocation();
  const navigate = useNavigate();
  
  // Determine active tab based on route
  const getActiveTabFromRoute = () => {
    if (location.pathname.includes('/purchase/vendors')) return 'vendors';
    if (location.pathname.includes('/purchase/orders')) return 'orders';
    return 'vendors'; // default
  };

  const [activeTab, setActiveTab] = useState(getActiveTabFromRoute());

  // Update active tab when route changes
  useEffect(() => {
    setActiveTab(getActiveTabFromRoute());
  }, [location.pathname]);

  // Handle tab change
  const handleTabChange = (key: string) => {
    setActiveTab(key);
    if (key === 'vendors') {
      navigate('/admin/purchase/vendors');
    } else if (key === 'orders') {
      navigate('/admin/purchase/orders');
    } else {
      navigate('/admin/purchase');
    }
  };

  // Calculate quick stats
  const totalVendors = vendors.length;
  const activeVendors = vendors.filter(v => v.status === 'active').length;
  const feedVendors = vendors.filter(v => v.vendorType === 'feed').length;


  // Calculate totals from monthly stats
  const totalOrdersThisMonth = monthlyStats?.overall.totalOrders || 0;
  const totalAmountThisMonth = monthlyStats?.overall.totalAmount || 0;
  const totalQuantityThisMonth = monthlyStats?.overall.totalQuantity || 0;

  // Calculate feed purchases
  const feedStats = monthlyStats?.categories.find(cat => cat._id === 'feed');
  const feedQuantity = feedStats?.categoryTotalQuantity || 0;
  const feedAmount = feedStats?.categoryTotalAmount || 0;

  const tabItems = [
    {
      key: "vendors",
      label: (
        <span>
          <TeamOutlined />
          Vendors ({totalVendors})
        </span>
      ),
      children: <VendorsTab />,
    },
    {
      key: "items",
      label: (
        <span>
          <InboxOutlined />
          Purchase Items
        </span>
      ),
      children: <ItemsTab />,
    },
    {
      key: "orders",
      label: (
        <span>
          <ShoppingCartOutlined />
          Purchase Orders
        </span>
      ),
      children: <OrdersTab />,
    },
    {
      key: "stats",
      label: (
        <span>
          <BarChartOutlined />
          Statistics
        </span>
      ),
      children: <StatsTab />,
    },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <Title level={2} className="!mb-2 text-blue-800">
            🛒 Purchase Management
          </Title>
          <Text type="secondary">
            Manage animal feed and supply purchases
          </Text>
        </div>
      </div>

      {/* Quick Stats */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Vendors"
              value={totalVendors}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
            <div className="mt-2 text-sm text-gray-600">
              <Tag color="green">{activeVendors} Active</Tag>
              <Tag color="orange">{feedVendors} Feed</Tag>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Orders This Month"
              value={totalOrdersThisMonth}
              prefix="📦"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Amount"
              value={totalAmountThisMonth}
              prefix="₹"
              precision={2}
              valueStyle={{ color: '#722ed1' }}
            />
            <div className="mt-2 text-sm text-gray-600">
              <Tag color="green">Feed: ₹{feedAmount.toFixed(2)}</Tag>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Quantity"
              value={totalQuantityThisMonth}
              suffix="kg"
              prefix="⚖️"
              valueStyle={{ color: '#fa8c16' }}
            />
            <div className="mt-2 text-sm text-gray-600">
              <Tag color="green">Feed: {feedQuantity}kg</Tag>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Main Content */}
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          items={tabItems}
          size="large"
        />
      </Card>
    </div>
  );
}