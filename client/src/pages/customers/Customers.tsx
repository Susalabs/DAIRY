import  { useState, useEffect } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Switch,
  message,
  Card,
  
  Popconfirm,
  Typography,
  Tooltip,
  Badge,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  PhoneOutlined,
  HomeOutlined,
  EnvironmentOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  CloseCircleOutlined,
  CalendarOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { useCustomers } from "../../hooks/useCustomers";
import { useSimpleAuto } from "../../hooks/useSimpleAuto";
import type { Customer} from "../../services/customerService";
import type { AutoStatus } from "../../services/customerService";
import SimpleCalendar from "../../components/SimpleCalendar";
import CustomerReports from "../../components/CustomerReports";

const { Title, Text } = Typography;

interface CustomerFormData {
  name: string;
  mobile: string;
  houseNo?: string;
  address?: string;
}

export default function Customers() {
  const {
    customers,
    isLoading,
    error,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    toggleCustomerStatus,
    clearError,
  } = useCustomers();

  const {
    start,
    stop,
    getStatus,
    markAbsent,
  } = useSimpleAuto();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [startModal, setStartModal] = useState<Customer | null>(null);
  const [calendarModal, setCalendarModal] = useState<Customer | null>(null);
  const [invoiceModal, setInvoiceModal] = useState<Customer | null>(null);
  const [autoStatus, setAutoStatus] = useState<Record<string, AutoStatus>>({});
  const [form] = Form.useForm();
  const [startForm] = Form.useForm();
  const [api, contextHolder] = message.useMessage();

  // Load auto status for all customers
  useEffect(() => {
    const loadAutoStatus = async () => {
      const statusMap: Record<string, AutoStatus> = {};
      for (const customer of customers) {
        try {
          const status = await getStatus(customer._id);
          statusMap[customer._id] = status;
        } catch (error) {
          // Auto entry not configured for this customer
          statusMap[customer._id] = {
            autoEnabled: false,
            morningLitres: 0,
            eveningLitres: 0,
            ratePerLitre: 60
          };
        }
      }
      setAutoStatus(statusMap);
    };

    if (customers.length > 0) {
      loadAutoStatus();
    }
  }, [customers, getStatus]);

  // Handle form submission
  const handleSubmit = async (values: CustomerFormData) => {
    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer._id, values);
        api.success("Customer updated successfully!");
      } else {
        await createCustomer(values);
        api.success("Customer created successfully!");
      }
      setIsModalVisible(false);
      setEditingCustomer(null);
      form.resetFields();
    } catch (err: any) {
      api.error(err.message);
    }
  };

  // Handle delete customer
  const handleDelete = async (customer: Customer) => {
    try {
      await deleteCustomer(customer._id);
      api.success("Customer deleted successfully!");
    } catch (err: any) {
      api.error(err.message);
    }
  };

  // Handle status toggle
  const handleStatusToggle = async (customer: Customer, active: boolean) => {
    try {
      await toggleCustomerStatus(customer._id, active);
      api.success(`Customer ${active ? "activated" : "deactivated"} successfully!`);
    } catch (err: any) {
      api.error(err.message);
    }
  };

  // Open modal for editing
  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    form.setFieldsValue({
      name: customer.name,
      mobile: customer.mobile,
      houseNo: customer.houseNo,
      address: customer.address,
    });
    setIsModalVisible(true);
  };

  // Open modal for creating
  const handleCreate = () => {
    setEditingCustomer(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  // Auto entry handlers
  const handleStartAuto = async (customer: Customer, values: any) => {
    try {
      await start(customer._id, {
        morningLitres: values.morningLitres,
        eveningLitres: values.eveningLitres,
        ratePerLitre: values.ratePerLitre,
      });
      api.success("Auto entry started successfully!");
      setStartModal(null);
      startForm.resetFields();
      
      // Refresh status
      const status = await getStatus(customer._id);
      setAutoStatus(prev => ({
        ...prev,
        [customer._id]: status
      }));
    } catch (err: any) {
      api.error(err.message);
    }
  };

  const handleStopAuto = async (customer: Customer) => {
    try {
      await stop(customer._id);
      api.success("Auto entry stopped successfully!");
      
      // Refresh status
      const status = await getStatus(customer._id);
      setAutoStatus(prev => ({
        ...prev,
        [customer._id]: status
      }));
    } catch (err: any) {
      api.error(err.message);
    }
  };

  const handleMarkAbsent = async (customer: Customer) => {
    try {
      await markAbsent(customer._id);
      api.success("Customer marked as absent for today!");
    } catch (err: any) {
      api.error(err.message);
    }
  };

  const handleOpenStartModal = (customer: Customer) => {
    setStartModal(customer);
    startForm.setFieldsValue({
      morningLitres: 0,
      eveningLitres: 0,
      ratePerLitre: 60,
    });
  };

  const handleCloseStartModal = () => {
    setStartModal(null);
    startForm.resetFields();
  };

  // Calendar handlers
  const handleOpenCalendar = (customer: Customer) => {
    setCalendarModal(customer);
  };

  const handleCloseCalendar = () => {
    setCalendarModal(null);
  };

  // Invoice handlers
  const handleOpenInvoice = (customer: Customer) => {
    setInvoiceModal(customer);
  };

  const handleCloseInvoice = () => {
    setInvoiceModal(null);
  };

  // Close modal
  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingCustomer(null);
    form.resetFields();
  };

  // Table columns
  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (name: string, record: Customer) => (
        <div className="flex items-center space-x-2">
          <UserOutlined className="text-blue-500" />
          <div>
            <div className="font-medium">{name}</div>
            {record.houseNo && (
              <div className="text-xs text-gray-500 flex items-center">
                <HomeOutlined className="mr-1" />
                {record.houseNo}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: "Mobile",
      dataIndex: "mobile",
      key: "mobile",
      render: (mobile: string) => (
        <div className="flex items-center">
          <PhoneOutlined className="mr-2 text-green-500" />
          {mobile}
        </div>
      ),
    },
    {
      title: "Address",
      dataIndex: "address",
      key: "address",
      render: (address: string) => (
        address ? (
          <div className="flex items-center">
            <EnvironmentOutlined className="mr-2 text-orange-500" />
            <span className="truncate max-w-xs">{address}</span>
          </div>
        ) : (
          <Text type="secondary">-</Text>
        )
      ),
    },

    {
      title: "Status",
      dataIndex: "active",
      key: "active",
      render: (active: boolean, record: Customer) => (
        <Switch
          checked={active}
          onChange={(checked) => handleStatusToggle(record, checked)}
          checkedChildren="Active"
          unCheckedChildren="Inactive"
        />
      ),
    },
    {
      title: "Auto Entry",
      key: "autoEntry",
      render: (_: any, record: Customer) => {
        const status = autoStatus[record._id];
        const isAutoEnabled = status?.autoEnabled;
        
        return (
          <Space size="small">
            {isAutoEnabled ? (
              <>
                <Badge dot status="success">
                  <Tooltip title="Auto Entry Active">
                    <Button
                      type="default"
                      size="small"
                      icon={<PlayCircleOutlined />}
                      className="bg-green-50 border-green-200 text-green-600"
                      disabled
                    />
                  </Tooltip>
                </Badge>
                <Tooltip title="Mark Absent for Today">
                  <Button
                    type="default"
                    size="small"
                    icon={<PauseCircleOutlined />}
                    onClick={() => handleMarkAbsent(record)}
                    className="bg-yellow-50 border-yellow-200 text-yellow-600 hover:bg-yellow-100 hover:border-yellow-300"
                  />
                </Tooltip>
                <Tooltip title="Stop Auto Entry">
                  <Button
                    type="default"
                    size="small"
                    icon={<CloseCircleOutlined />}
                    onClick={() => handleStopAuto(record)}
                    className="bg-red-50 border-red-200 text-red-600 hover:bg-red-100 hover:border-red-300"
                  />
                </Tooltip>
              </>
            ) : (
              <Tooltip title="Start Auto Entry">
                <Button
                  type="default"
                  size="small"
                  icon={<PlayCircleOutlined />}
                  onClick={() => handleOpenStartModal(record)}
                  className="bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-100 hover:border-blue-300"
                />
              </Tooltip>
            )}
          </Space>
        );
      },
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, record: Customer) => (
        <Space size="small">
          <Tooltip title="View Reports">
            <Button
              type="default"
              size="small"
              icon={<FileTextOutlined />}
              onClick={() => handleOpenInvoice(record)}
              className="bg-orange-50 border-orange-200 text-orange-600 hover:bg-orange-100 hover:border-orange-300"
            />
          </Tooltip>
          <Tooltip title="View Calendar">
            <Button
              type="default"
              size="small"
              icon={<CalendarOutlined />}
              onClick={() => handleOpenCalendar(record)}
              className="bg-purple-50 border-purple-200 text-purple-600 hover:bg-purple-100 hover:border-purple-300"
            />
          </Tooltip>
          <Tooltip title="Edit customer">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="Delete Customer"
            description="Are you sure you want to delete this customer?"
            onConfirm={() => handleDelete(record)}
            okText="Yes"
            cancelText="No"
            okType="danger"
          >
            <Tooltip title="Delete customer">
              <Button
                type="primary"
                danger
                size="small"
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6">
      {contextHolder}
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <Title level={2} className="!mb-2 text-blue-800">
            🐄 Customers
          </Title>
          <Text type="secondary">
            Manage your dairy customers and their information
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          onClick={handleCreate}
          className="bg-blue-600 hover:bg-blue-700"
        >
          Add Customer
        </Button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <Text type="danger">{error}</Text>
          <Button type="link" size="small" onClick={clearError}>
            Dismiss
          </Button>
        </div>
      )}

      {/* Customers Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={customers}
          rowKey="_id"
          loading={isLoading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} customers`,
          }}
        />
      </Card>

      {/* Add/Edit Customer Modal */}
      <Modal
        title={
          <div className="flex items-center">
            {editingCustomer ? (
              <>
                <EditOutlined className="mr-2 text-blue-500" />
                Edit Customer
              </>
            ) : (
              <>
                <PlusOutlined className="mr-2 text-green-500" />
                Add New Customer
              </>
            )}
          </div>
        }
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="mt-4"
        >
          <Form.Item
            label="Customer Name"
            name="name"
            rules={[
              { required: true, message: "Please enter customer name" },
              { min: 2, message: "Name must be at least 2 characters" },
            ]}
          >
            <Input
              prefix={<UserOutlined className="text-gray-400" />}
              placeholder="Enter customer name"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Mobile Number"
            name="mobile"
            rules={[
              { required: true, message: "Please enter mobile number" },
              { pattern: /^[6-9]\d{9}$/, message: "Please enter valid mobile number" },
            ]}
          >
            <Input
              prefix={<PhoneOutlined className="text-gray-400" />}
              placeholder="Enter 10-digit mobile number"
              size="large"
            />
          </Form.Item>

          <Form.Item label="House Number" name="houseNo">
            <Input
              prefix={<HomeOutlined className="text-gray-400" />}
              placeholder="Enter house number"
              size="large"
            />
          </Form.Item>

          <Form.Item label="Address" name="address">
            <Input.TextArea
              placeholder="Enter complete address"
              rows={3}
            />
          </Form.Item>



          <div className="flex justify-end space-x-3 pt-4">
            <Button onClick={handleCancel} size="large">
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" size="large" loading={isLoading}>
              {editingCustomer ? "Update Customer" : "Add Customer"}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Start Auto Entry Modal */}
      <Modal
        title={
          <div className="flex items-center">
            <PlayCircleOutlined className="mr-2 text-green-500" />
            Start Auto Entry
          </div>
        }
        open={!!startModal}
        onCancel={handleCloseStartModal}
        footer={null}
        width={500}
      >
        <Form
          form={startForm}
          layout="vertical"
          onFinish={(values) => handleStartAuto(startModal!, values)}
          className="mt-4"
        >
          <div className="grid grid-cols-2 gap-4 mb-4">
            <Form.Item
              label="Morning Litres"
              name="morningLitres"
              rules={[{ required: true, message: "Please enter morning litres" }]}
            >
              <InputNumber
                min={0}
                step={0.5}
                style={{ width: "100%" }}
                size="large"
                placeholder="0"
              />
            </Form.Item>

            <Form.Item
              label="Evening Litres"
              name="eveningLitres"
              rules={[{ required: true, message: "Please enter evening litres" }]}
            >
              <InputNumber
                min={0}
                step={0.5}
                style={{ width: "100%" }}
                size="large"
                placeholder="0"
              />
            </Form.Item>
          </div>

          <Form.Item 
            label="Rate per Litre (₹)" 
            name="ratePerLitre"
            rules={[{ required: true, message: "Please enter rate per litre" }]}
          >
            <InputNumber
              placeholder="Enter rate per litre"
              min={0}
              step={0.5}
              style={{ width: "100%" }}
              size="large"
              formatter={value => `₹ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={value => value?.replace(/₹\s?|(,*)/g, '') as any}
            />
          </Form.Item>

          <div className="bg-green-50 p-4 rounded-lg mb-4">
            <div className="flex items-center text-green-700">
              <PlayCircleOutlined className="mr-2" />
              <span className="font-medium">Auto Entry Information</span>
            </div>
            <div className="text-sm text-green-600 mt-2">
              ✓ Daily entries will be created automatically with these values<br/>
              ✓ Click "Absent" button to skip today<br/>
              ✓ Click "Stop" button to stop auto entries
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button onClick={handleCloseStartModal} size="large">
              Cancel
            </Button>
            <Button 
              type="primary" 
              htmlType="submit" 
              size="large" 
              loading={isLoading}
              className="bg-green-600 hover:bg-green-700"
            >
              Start Auto Entry
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Calendar Modal */}
      {calendarModal && (
        <SimpleCalendar
          customer={calendarModal}
          autoStatus={autoStatus[calendarModal._id] || {
            autoEnabled: false,
            morningLitres: 0,
            eveningLitres: 0,
            ratePerLitre: 60
          }}
          open={!!calendarModal}
          onClose={handleCloseCalendar}
        />
      )}

      {/* Invoice/Reports Modal */}
      {invoiceModal && (
        <CustomerReports
          customer={invoiceModal}
          autoStatus={autoStatus[invoiceModal._id] || {
            autoEnabled: false,
            morningLitres: 0,
            eveningLitres: 0,
            ratePerLitre: 60
          }}
          open={!!invoiceModal}
          onClose={handleCloseInvoice}
        />
      )}
    </div>
  );
}