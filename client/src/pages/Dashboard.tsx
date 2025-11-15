import { useState, useEffect } from "react";
import { Typography, Spin, message } from "antd";
import api from "../lib/axios";
import dayjs from "dayjs";
import DashboardStats from "../components/DashboardStats";
import DashboardActivities from "../components/DashboardActivities";
import DashboardMetrics from "../components/DashboardMetrics";

const { Title, Text } = Typography;

interface DashboardStatsData {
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
  summary: {
    totalRevenue: number;
    totalExpenses: number;
    netProfit: number;
    efficiency: number;
  };
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [messageApi, contextHolder] = message.useMessage();

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/dashboard/stats");
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error("Failed to load dashboard stats:", error);
      messageApi.error("Failed to load dashboard statistics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardStats();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center h-64">
          <Spin size="large" />
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-6">
        <div className="text-center">
          <Title level={3}>Failed to load dashboard data</Title>
          <Text type="secondary">Please try refreshing the page</Text>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {contextHolder}

      {/* Header */}
      <div className="mb-6">
        <Title level={2} className="!mb-2 text-blue-800">
          🐄 Suvan Dairy Dashboard
        </Title>
        <Text type="secondary">
          Welcome to your dairy management dashboard - {dayjs().format('DD MMMM YYYY')}
        </Text>
      </div>

      {/* Stats Component */}
      <DashboardStats stats={stats} />

      {/* Activities Component */}
      <DashboardActivities stats={stats} />

      {/* Metrics Component */}
      <DashboardMetrics stats={stats} />
    </div>
  );
}