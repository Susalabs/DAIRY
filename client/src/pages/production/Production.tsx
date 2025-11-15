import { useState } from "react";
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
  BarChartOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { useProduction } from "../../hooks/useProduction";
import AnimalsTab from "./AnimalsTab";
import ProductionTab from "./ProductionTab";
import StatsTab from "./StatsTab";



const { Title, Text } = Typography;


export default function Production() {
  const {
    animals,

    monthlySummary,

  } = useProduction();

  const [activeTab, setActiveTab] = useState("animals");


  // Calculate quick stats
  const totalAnimals = animals.length;
  const totalCows = animals.filter(a => a.type === 'cow').length;
  const totalBuffaloes = animals.filter(a => a.type === 'buffalo').length;
  const activeAnimals = animals.filter(a => a.status === 'active').length;

  // Calculate total milk from monthly summary
  const totalMilkThisMonth = monthlySummary.reduce((sum, item) => sum + item.totalLitres, 0);
  const cowMilk = monthlySummary.find(item => item.type === 'cow')?.totalLitres || 0;
  const buffaloMilk = monthlySummary.find(item => item.type === 'buffalo')?.totalLitres || 0;

  const tabItems = [
    {
      key: "animals",
      label: (
        <span>
          <TeamOutlined />
          Animals ({totalAnimals})
        </span>
      ),
      children: <AnimalsTab />,
    },
    {
      key: "production",
      label: (
        <span>
          🐄
          Daily Production
        </span>
      ),
      children: <ProductionTab />,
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
          <Title level={2} className="!mb-2 text-green-800">
            🐄 Production Management
          </Title>
          <Text type="secondary">
            Track milk production from cows and buffaloes
          </Text>
        </div>
      </div>

      {/* Quick Stats */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Animals"
              value={totalAnimals}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
            <div className="mt-2 text-sm text-gray-600">
              <Tag color="blue">{totalCows} Cows</Tag>
              <Tag color="orange">{totalBuffaloes} Buffaloes</Tag>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Active Animals"
              value={activeAnimals}
              prefix="🐮"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Milk This Month"
              value={totalMilkThisMonth}
              suffix="L"
              prefix="🥛"
              valueStyle={{ color: '#722ed1' }}
            />
            <div className="mt-2 text-sm text-gray-600">
              <Tag color="blue">Cow: {cowMilk}L</Tag>
              <Tag color="orange">Buffalo: {buffaloMilk}L</Tag>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Daily Average"
              value={totalMilkThisMonth / 30}
              suffix="L/day"
              precision={1}
              prefix="📊"
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Main Content */}
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          size="large"
        />
      </Card>
    </div>
  );
}