import { useState, useEffect } from "react";
import {
  Modal,
  Calendar,
  Typography,
  Space,
  Button,
  Card,
  Statistic,
  Row,
  Col,
  Select,
  message,
} from "antd";
import {
  CalendarOutlined,
  CloseCircleOutlined,
  LeftOutlined,
  RightOutlined,
} from "@ant-design/icons";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import type { CalendarProps } from "antd";
import type { Customer } from "../services/customerService";
import type { AutoStatus, CalendarData, DailyEntry } from "../services/customerService";
import { markAbsentToday, getCalendarData } from "../services/customerService";

const { Title, Text } = Typography;
const { Option } = Select;

interface SimpleCalendarProps {
  customer: Customer;
  autoStatus: AutoStatus;
  open: boolean;
  onClose: () => void;
}

export default function SimpleCalendar({ customer,  open, onClose }: SimpleCalendarProps) {
  const [selectedMonth, setSelectedMonth] = useState<Dayjs>(dayjs());
  const [calendarData, setCalendarData] = useState<CalendarData | null>(null);
  const [loading, setLoading] = useState(false);
  const [api, contextHolder] = message.useMessage();

  // Load data when modal opens or month changes
  useEffect(() => {
    if (open) {
      loadCalendarData();
    }
  }, [open, selectedMonth, customer]);

  const loadCalendarData = async () => {
    if (!customer._id) return;
    
    setLoading(true);
    try {
      const data = await getCalendarData(
        customer._id, 
        selectedMonth.year(), 
        selectedMonth.month() + 1
      );
      setCalendarData(data);
    } catch (error) {
      console.error("Failed to load calendar data:", error);
      api.error("Failed to load calendar data");
    } finally {
      setLoading(false);
    }
  };

  // Handle marking today as absent
  const handleMarkAbsent = async () => {
    try {
      await markAbsentToday(customer._id);
      api.success("Customer marked as absent for today!");
      // Refresh the calendar data
      loadCalendarData();
    } catch (err: any) {
      api.error(err.message);
    }
  };

  // Get entry for specific date
  const getEntryForDate = (date: Dayjs): DailyEntry | undefined => {
    if (!calendarData?.dailyEntries) return undefined;
    const dateStr = date.format('YYYY-MM-DD');
    return calendarData.dailyEntries.find(entry => entry.date === dateStr);
  };

  // Navigate to previous month
  const goToPreviousMonth = () => {
    setSelectedMonth(selectedMonth.subtract(1, 'month'));
  };

  // Navigate to next month
  const goToNextMonth = () => {
    setSelectedMonth(selectedMonth.add(1, 'month'));
  };

  // Custom date cell renderer
  const dateCellRender: CalendarProps<Dayjs>['cellRender'] = (value) => {
    const entry = getEntryForDate(value);
    const isToday = value.isSame(dayjs(), 'day');
    
    if (entry) {
      if (entry.absent) {
        return (
          <div className="w-full h-full flex items-center justify-center bg-red-50 border border-red-200 rounded">
            <CloseCircleOutlined className="text-red-500 text-sm" />
          </div>
        );
      } else {
        return (
          <div className="w-full h-full p-1">
            <div className="text-xs text-center font-medium text-green-600">
              {entry.totalLitres}L
            </div>
            <div className="text-xs text-center text-gray-600">
              ₹{entry.amount.toFixed(0)}
            </div>
          </div>
        );
      }
    }

    if (isToday) {
      return (
        <div 
          className="w-full h-full flex items-center justify-center bg-blue-50 border border-blue-200 rounded cursor-pointer hover:bg-blue-100"
          onClick={handleMarkAbsent}
        >
          <div className="text-xs text-blue-600 font-medium">Today</div>
        </div>
      );
    }

    return null;
  };

  // Quick month selector
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handleMonthChange = (monthIndex: number) => {
    const newMonth = selectedMonth.month(monthIndex);
    setSelectedMonth(newMonth);
  };

  const handleYearChange = (year: number) => {
    const newMonth = selectedMonth.year(year);
    setSelectedMonth(newMonth);
  };

  return (
    <Modal
      title={
        <div className="flex items-center space-x-2">
          <CalendarOutlined className="text-blue-500" />
          <span>Milk Calendar - {customer.name}</span>
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          Close
        </Button>
      ]}
      width={900}
      style={{ top: 20 }}
    >
      {contextHolder}

      {/* Monthly Stats */}
      {calendarData?.monthlyStats && (
        <Card className="mb-4">
          <Row gutter={16}>
            <Col span={6}>
              <Statistic
                title="Total Milk"
                value={calendarData.monthlyStats.totalLitres}
                suffix="L"
                prefix="🥛"
                valueStyle={{ color: '#1890ff' }}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="Total Amount"
                value={calendarData.monthlyStats.totalAmount}
                prefix="₹"
                precision={2}
                valueStyle={{ color: '#52c41a' }}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="Present Days"
                value={calendarData.monthlyStats.presentDays}
                suffix={`/ ${calendarData.monthlyStats.totalDays}`}
                valueStyle={{ color: '#52c41a' }}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="Absent Days"
                value={calendarData.monthlyStats.absentDays}
                prefix={<CloseCircleOutlined />}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Col>
          </Row>
        </Card>
      )}

      {/* Month Navigation */}
      <Card className="mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              icon={<LeftOutlined />} 
              onClick={goToPreviousMonth}
              className="flex items-center"
            >
              Previous
            </Button>
            
            <div className="flex items-center space-x-2">
              <Select
                value={selectedMonth.month()}
                onChange={handleMonthChange}
                style={{ width: 120 }}
              >
                {months.map((month, index) => (
                  <Option key={month} value={index}>
                    {month}
                  </Option>
                ))}
              </Select>
              
              <Select
                value={selectedMonth.year()}
                onChange={handleYearChange}
                style={{ width: 100 }}
              >
                {[2023, 2024, 2025].map(year => (
                  <Option key={year} value={year}>
                    {year}
                  </Option>
                ))}
              </Select>
            </div>
            
            <Button 
              icon={<RightOutlined />} 
              onClick={goToNextMonth}
              className="flex items-center"
            >
              Next
            </Button>
          </div>
          
          <div className="text-lg font-semibold text-gray-700">
            {selectedMonth.format('MMMM YYYY')}
          </div>
        </div>
      </Card>

      {/* Legend */}
      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
        <Title level={5} className="!mb-3">Legend</Title>
        <Space size="large">
          <div className="flex items-center space-x-2">
            <CloseCircleOutlined className="text-red-500" />
            <Text>Absent Day</Text>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-200 rounded border border-green-300"></div>
            <Text>Present Day (Shows litres & amount)</Text>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-200 rounded border border-blue-300"></div>
            <Text>Today (Click to mark absent)</Text>
          </div>
        </Space>
      </div>

      {/* Calendar */}
      <Card>
        <div className="relative">
          {loading && (
            <div className="absolute inset-0 bg-white bg-opacity-50 flex items-center justify-center z-10">
              <div className="text-lg">Loading...</div>
            </div>
          )}
          <Calendar
            value={selectedMonth}
            onPanelChange={(date) => setSelectedMonth(date)}
            cellRender={dateCellRender}
            className="simple-calendar"
            headerRender={() => null} // Hide default header since we have custom navigation
          />
        </div>
      </Card>

      {/* Auto Entry Info */}
      <Card className="mt-4 bg-green-50 border-green-200">
        <div className="flex items-center space-x-3">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <div>
            <Text strong className="text-green-700">
              {calendarData?.autoEnabled ? "Auto Entry Active" : "Auto Entry Not Active"}
            </Text>
            <div className="text-sm text-green-600">
              {calendarData?.autoEnabled && calendarData.autoSettings
                ? `Daily: ${calendarData.autoSettings.morningLitres}L morning + ${calendarData.autoSettings.eveningLitres}L evening = ${calendarData.autoSettings.morningLitres + calendarData.autoSettings.eveningLitres}L total @ ₹${calendarData.autoSettings.ratePerLitre}/L`
                : "Auto entry is not active. Start auto entry to see calendar data."
              }
            </div>
          </div>
        </div>
      </Card>
    </Modal>
  );
}
