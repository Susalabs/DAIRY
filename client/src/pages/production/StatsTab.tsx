import { useState, useEffect } from "react";
import {
  Table,
  Card,
  Typography,
  Row,
  Col,
  Statistic,
  Tag,
  DatePicker,
  Select,
  Space,
} from "antd";
import {
  BarChartOutlined,
  CalendarOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { useProduction } from "../../hooks/useProduction";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

export default function StatsTab() {
  const {
    dailyStats,
    monthlySummary,
    animals,
    fetchProductionStats,
    fetchMonthlySummary,
  } = useProduction();

  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null);
  const [animalType, setAnimalType] = useState<'all' | 'cow' | 'buffalo'>('all');

  // Load stats on mount and when filters change
  useEffect(() => {
    const params: any = {};
    
    if (dateRange) {
      params.from = dateRange[0].format('YYYY-MM-DD');
      params.to = dateRange[1].format('YYYY-MM-DD');
    }
    
    if (animalType !== 'all') {
      params.type = animalType;
    }

    fetchProductionStats(params);
    fetchMonthlySummary();
  }, [dateRange, animalType, fetchProductionStats, fetchMonthlySummary]);

  // Calculate overall stats
  const totalAnimals = animals.length;
  const totalCows = animals.filter(a => a.type === 'cow').length;
  const totalBuffaloes = animals.filter(a => a.type === 'buffalo').length;

  // Calculate totals from daily stats
  const totalMilk = dailyStats.reduce((sum, day) => sum + day.dailyTotal, 0);
  const totalDays = dailyStats.length;
  const averageDaily = totalDays > 0 ? totalMilk / totalDays : 0;

  // Calculate cow and buffalo totals
  const cowTotal = dailyStats.reduce((sum, day) => {
    const cowData = day.animals.find(a => a.type === 'cow');
    return sum + (cowData?.total || 0);
  }, 0);

  const buffaloTotal = dailyStats.reduce((sum, day) => {
    const buffaloData = day.animals.find(a => a.type === 'buffalo');
    return sum + (buffaloData?.total || 0);
  }, 0);

  // Stats table columns
  const statsColumns = [
    {
      title: "Date",
      dataIndex: "_id",
      key: "date",
      render: (date: string) => (
        <div className="flex items-center">
          <CalendarOutlined className="mr-2 text-blue-500" />
          {dayjs(date).format('DD MMM YYYY')}
        </div>
      ),
    },
    {
      title: "Total Milk",
      dataIndex: "dailyTotal",
      key: "dailyTotal",
      render: (total: number) => (
        <Text strong className="text-purple-600">
          {total}L
        </Text>
      ),
    },
    {
      title: "Cows",
      key: "cows",
      render: (_: any, record: any) => {
        const cowData = record.animals.find((a: any) => a.type === 'cow');
        return cowData ? (
          <div className="text-center">
            <div className="font-medium text-blue-600">{cowData.total}L</div>
            <div className="text-xs text-gray-500">
              {cowData.morning}L + {cowData.evening}L
            </div>
          </div>
        ) : (
          <Text type="secondary">-</Text>
        );
      },
    },
    {
      title: "Buffaloes",
      key: "buffaloes",
      render: (_: any, record: any) => {
        const buffaloData = record.animals.find((a: any) => a.type === 'buffalo');
        return buffaloData ? (
          <div className="text-center">
            <div className="font-medium text-orange-600">{buffaloData.total}L</div>
            <div className="text-xs text-gray-500">
              {buffaloData.morning}L + {buffaloData.evening}L
            </div>
          </div>
        ) : (
          <Text type="secondary">-</Text>
        );
      },
    },
    {
      title: "Animals Count",
      key: "animalCount",
      render: (_: any, record: any) => (
        <div className="text-center">
          <TeamOutlined className="text-green-500 mr-1" />
          {record.animals.reduce((sum: number, animal: any) => sum + animal.count, 0)}
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <Title level={4} className="!mb-1">
            Production Statistics
          </Title>
          <Text type="secondary">
            Analyze milk production data and trends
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
          <Select
            value={animalType}
            onChange={setAnimalType}
            size="large"
            style={{ width: 120 }}
          >
            <Option value="all">All Types</Option>
            <Option value="cow">Cows</Option>
            <Option value="buffalo">Buffaloes</Option>
          </Select>
        </Space>
      </div>

      {/* Summary Stats */}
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
              title="Total Milk"
              value={totalMilk}
              suffix="L"
              prefix="🥛"
              valueStyle={{ color: '#722ed1' }}
            />
            <div className="mt-2 text-sm text-gray-600">
              <Tag color="blue">Cow: {cowTotal}L</Tag>
              <Tag color="orange">Buffalo: {buffaloTotal}L</Tag>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Average Daily"
              value={averageDaily}
              suffix="L/day"
              precision={1}
              prefix="📊"
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Days Tracked"
              value={totalDays}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Monthly Summary */}
      <Row gutter={16} className="mb-6">
        {monthlySummary.map((summary) => (
          <Col span={12} key={summary.type}>
            <Card 
              title={
                <div className="flex items-center">
                  {summary.type === 'cow' ? (
                    <span className="text-blue-500 mr-2">🐄</span>
                  ) : (
                    <span className="text-orange-500 mr-2">🐃</span>
                  )}
                  {summary.type.charAt(0).toUpperCase() + summary.type.slice(1)} Production
                </div>
              }
            >
              <Row gutter={16}>
                <Col span={8}>
                  <Statistic
                    title="Total Milk"
                    value={summary.totalLitres}
                    suffix="L"
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="Morning"
                    value={summary.totalMorning}
                    suffix="L"
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="Evening"
                    value={summary.totalEvening}
                    suffix="L"
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Col>
              </Row>
              <div className="mt-4 text-sm text-gray-600">
                <Tag color={summary.type === 'cow' ? 'blue' : 'orange'}>
                  {summary.animalCount} {summary.type}(s)
                </Tag>
                <Tag color="purple">
                  Avg: {(summary.totalLitres / summary.animalCount).toFixed(1)}L/animal
                </Tag>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Daily Stats Table */}
      <Card
        title={
          <div className="flex items-center">
            <BarChartOutlined className="text-green-500 mr-2" />
            Daily Production Breakdown
          </div>
        }
      >
        <Table
          columns={statsColumns}
          dataSource={dailyStats}
          rowKey="_id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
          }}
        />
      </Card>
    </div>
  );
}