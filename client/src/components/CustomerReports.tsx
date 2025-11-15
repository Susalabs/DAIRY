import { useState, useEffect } from "react";
import {
  Modal,
  Table,
  Typography,
  
  Button,
  Card,
  Statistic,
  Row,
  Col,
  Select,
  Input,
  Tag,
  message,
  Tooltip,
} from "antd";
import {
  FileTextOutlined,
  UserOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import type { Customer } from "../services/customerService";
import type { AutoStatus } from "../services/customerService";
import { getMonthlyReports } from "../services/customerService";
import MonthlyInvoice from "./MonthlyInvoice";

const {  Text } = Typography;
const { Option } = Select;
const { Search } = Input;

interface CustomerReportsProps {
  customer: Customer;
  autoStatus: AutoStatus;
  open: boolean;
  onClose: () => void;
}



export default function CustomerReports({ customer, autoStatus, open, onClose }: CustomerReportsProps) {
  const [reports, setReports] = useState<any[]>([]);
  const [filteredReports, setFilteredReports] = useState<any[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [searchText, setSearchText] = useState<string>("");
  const [selectedMonth, setSelectedMonth] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [api, contextHolder] = message.useMessage();

  // Load reports when modal opens
  useEffect(() => {
    if (open) {
      loadReports();
    }
  }, [open, customer, autoStatus]);

  const loadReports = async () => {
    if (!customer._id) return;
    
    setLoading(true);
    try {
      const data = await getMonthlyReports(customer._id, selectedYear);
      if (data.autoEnabled) {
        setReports(data.monthlyReports || []);
        setFilteredReports(data.monthlyReports || []);
      } else {
        setReports([]);
        setFilteredReports([]);
        api.warning(data.message || "Auto entry not enabled for this customer");
      }
    } catch (error) {
      console.error("Failed to load reports:", error);
      api.error("Failed to load monthly reports");
      setReports([]);
      setFilteredReports([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter reports when year changes
  useEffect(() => {
    if (open && customer._id) {
      loadReports();
    }
  }, [selectedYear]);

  // Filter reports by search text
  useEffect(() => {
    const filtered = reports.filter(report => 
      report.month.toLowerCase().includes(searchText.toLowerCase())
    );
    setFilteredReports(filtered);
  }, [searchText, reports]);

  // Generate invoice for specific month
  const handleGenerateInvoice = (monthData: any) => {
    setSelectedMonth(monthData);
  };

  const handleCloseMonthInvoice = () => {
    setSelectedMonth(null);
  };

  // Calculate yearly totals
  const yearlyTotals = filteredReports.reduce((totals, report) => ({
    totalLitres: totals.totalLitres + report.totalLitres,
    totalAmount: totals.totalAmount + report.totalAmount,
    totalMonths: totals.totalMonths + 1,
  }), { totalLitres: 0, totalAmount: 0, totalMonths: 0 });

  const years = [new Date().getFullYear() - 1, new Date().getFullYear(), new Date().getFullYear() + 1];

  // Table columns
  const columns = [
    {
      title: "Month",
      dataIndex: "month",
      key: "month",
      render: (month: string) => (
        <div className="flex items-center">
          <CalendarOutlined className="mr-2 text-blue-500" />
          <span className="font-medium">{month}</span>
        </div>
      ),
    },
    {
      title: "Year",
      dataIndex: "year",
      key: "year",
      render: (year: number) => (
        <Tag color="blue">{year}</Tag>
      ),
    },
    {
      title: "Total Days",
      dataIndex: "totalDays",
      key: "totalDays",
      render: (days: number) => (
        <div className="text-center">
          <Text strong>{days}</Text>
        </div>
      ),
    },
    {
      title: "Total Milk",
      dataIndex: "totalLitres",
      key: "totalLitres",
      render: (litres: number) => (
        <div className="text-center">
          <Text strong className="text-blue-600">{litres}L</Text>
        </div>
      ),
    },
    {
      title: "Rate/Litre",
      dataIndex: "ratePerLitre",
      key: "ratePerLitre",
      render: (rate: number) => (
        <div className="text-center">
          <Text className="text-green-600">₹{rate}</Text>
        </div>
      ),
    },
    {
      title: "Total Amount",
      dataIndex: "totalAmount",
      key: "totalAmount",
      render: (amount: number) => (
        <div className="text-center">
          <Text strong className="text-green-600">₹{amount.toLocaleString()}</Text>
        </div>
      ),
    },
    {
      title: "Invoice",
      key: "invoice",
      render: (_: any, record: any) => (
        <Tooltip title="Generate Invoice">
          <Button
            type="default"
            size="small"
            icon={<DownloadOutlined />}
            onClick={() => handleGenerateInvoice(record)}
            className="bg-red-50 border-red-200 text-red-600 hover:bg-red-100 hover:border-red-300"
          />
        </Tooltip>
      ),
    },
  ];



  return (
    <Modal
      title={
        <div className="flex items-center space-x-2">
          <FileTextOutlined className="text-orange-500" />
          <span>Monthly Reports - {customer.name}</span>
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          Close
        </Button>
      ]}
      width={1000}
      style={{ top: 20 }}
    >
      {contextHolder}

      {/* Customer Info */}
      <Card className="mb-4 bg-blue-50 border-blue-200">
        <Row gutter={16}>
          <Col span={8}>
            <div className="flex items-center space-x-3">
              <UserOutlined className="text-blue-600 text-lg" />
              <div>
                <Text strong className="text-blue-800">
                  {customer.name}
                </Text>
                <div className="text-sm text-blue-600">Customer Name</div>
              </div>
            </div>
          </Col>
          <Col span={8}>
            <div className="flex items-center space-x-3">
              <PhoneOutlined className="text-green-600 text-lg" />
              <div>
                <Text strong className="text-green-800">
                  {customer.mobile}
                </Text>
                <div className="text-sm text-green-600">Mobile Number</div>
              </div>
            </div>
          </Col>
          <Col span={8}>
            <div className="flex items-center space-x-3">
              <EnvironmentOutlined className="text-orange-600 text-lg" />
              <div>
                <Text strong className="text-orange-800">
                  {customer.address || "No address"}
                </Text>
                <div className="text-sm text-orange-600">Address</div>
              </div>
            </div>
          </Col>
        </Row>
      </Card>

      {/* Auto Entry Info */}
      {autoStatus.autoEnabled && (
        <Card className="mb-4 bg-green-50 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <Text strong className="text-green-700">
                Auto Entry Settings
              </Text>
              <div className="text-sm text-green-600">
                Daily: {autoStatus.morningLitres}L morning + {autoStatus.eveningLitres}L evening = {autoStatus.morningLitres + autoStatus.eveningLitres}L total @ ₹{autoStatus.ratePerLitre}/L
              </div>
            </div>
            <Tag color="green">Auto Entry Active</Tag>
          </div>
        </Card>
      )}

      {/* Yearly Stats */}
      <Card className="mb-4">
        <Row gutter={16}>
          <Col span={6}>
            <Statistic
              title="Total Months"
              value={yearlyTotals.totalMonths}
              prefix="📅"
              valueStyle={{ color: '#1890ff' }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="Total Milk"
              value={yearlyTotals.totalLitres}
              suffix="L"
              prefix="🥛"
              valueStyle={{ color: '#52c41a' }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="Total Amount"
              value={yearlyTotals.totalAmount}
              prefix="₹"
              precision={2}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="Avg Monthly"
              value={yearlyTotals.totalMonths > 0 ? yearlyTotals.totalAmount / yearlyTotals.totalMonths : 0}
              prefix="₹"
              precision={2}
              valueStyle={{ color: '#722ed1' }}
            />
          </Col>
        </Row>
      </Card>

      {/* Filters */}
      <Card className="mb-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Text strong>Filter by Year:</Text>
            <Select
              value={selectedYear}
              onChange={setSelectedYear}
              style={{ width: 120 }}
            >
              {years.map(year => (
                <Option key={year} value={year}>
                  {year}
                </Option>
              ))}
            </Select>
          </div>
          
          <div className="flex items-center space-x-2">
            <Text strong>Search Month:</Text>
            <Search
              placeholder="Search month..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 200 }}
            />
          </div>
          
          <div className="flex-1"></div>
          
          <Text className="text-gray-600">
            Showing {filteredReports.length} of {reports.length} months
          </Text>
        </div>
      </Card>

      {/* Monthly Reports Table */}
      <Card>
        <div className="relative">
          {loading && (
            <div className="absolute inset-0 bg-white bg-opacity-50 flex items-center justify-center z-10">
              <div className="text-lg">Loading reports...</div>
            </div>
          )}
          <Table
            columns={columns}
            dataSource={filteredReports}
            pagination={{
              pageSize: 6,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} months`,
            }}
            scroll={{ x: 800 }}
            loading={loading}
          />
        </div>
      </Card>

      {/* Note */}
      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
        <Text className="text-yellow-700 text-sm">
          💡 <strong>Note:</strong> These reports are calculated based on auto entry settings. 
          Actual amounts may vary based on absent days and manual adjustments.
        </Text>
      </div>

      {/* Monthly Invoice Modal */}
      {selectedMonth && (
        <MonthlyInvoice
          customer={customer}
          monthData={selectedMonth}
          autoStatus={autoStatus}
          open={!!selectedMonth}
          onClose={handleCloseMonthInvoice}
        />
      )}
    </Modal>
  );
}