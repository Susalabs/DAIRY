import { useState } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  Tag,
  message,
  Card,
  Popconfirm,
  Tooltip,
  Typography,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  PhoneOutlined,
  HomeOutlined,
} from "@ant-design/icons";
import { usePurchase } from "../../hooks/usePurchase";
import type { Vendor, CreateVendorData } from "../../services/purchaseService";

const { Title, Text } = Typography;
const { Option } = Select;

interface VendorFormData {
  name: string;
  contactPerson?: string;
  mobile: string;
  address?: string;
  vendorType: 'feed' | 'medicine' | 'equipment' | 'other';
  status: 'active' | 'inactive';
  notes?: string;
}

export default function VendorsTab() {
  const {
    vendors,
    isLoading,
    createVendor,
    updateVendor,
    deleteVendor,

  } = usePurchase();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [form] = Form.useForm();
  const [api, contextHolder] = message.useMessage();

  // Handle form submission
  const handleSubmit = async (values: VendorFormData) => {
    try {
      const vendorData: CreateVendorData = {
        name: values.name,
        contactPerson: values.contactPerson,
        mobile: values.mobile,
        address: values.address,
        vendorType: values.vendorType,
        status: values.status,
        notes: values.notes,
      };

      if (editingVendor) {
        await updateVendor(editingVendor._id, vendorData);
        api.success("Vendor updated successfully!");
      } else {
        await createVendor(vendorData);
        api.success("Vendor added successfully!");
      }
      
      setIsModalVisible(false);
      setEditingVendor(null);
      form.resetFields();
    } catch (err: any) {
      api.error(err.message);
    }
  };

  // Handle delete vendor
  const handleDelete = async (vendor: Vendor) => {
    try {
      await deleteVendor(vendor._id);
      api.success("Vendor deleted successfully!");
    } catch (err: any) {
      api.error(err.message);
    }
  };

  // Open modal for editing
  const handleEdit = (vendor: Vendor) => {
    setEditingVendor(vendor);
    form.setFieldsValue({
      name: vendor.name,
      contactPerson: vendor.contactPerson,
      mobile: vendor.mobile,
      address: vendor.address,
      vendorType: vendor.vendorType,
      status: vendor.status,
      notes: vendor.notes,
    });
    setIsModalVisible(true);
  };

  // Open modal for creating
  const handleCreate = () => {
    setEditingVendor(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  // Close modal
  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingVendor(null);
    form.resetFields();
  };

  // Table columns
  const columns = [
    {
      title: "Vendor Name",
      dataIndex: "name",
      key: "name",
      render: (name: string, record: Vendor) => (
        <div className="flex items-center space-x-2">
          <UserOutlined className="text-blue-500" />
          <div>
            <div className="font-medium">{name}</div>
            {record.contactPerson && (
              <div className="text-xs text-gray-500">{record.contactPerson}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: "Contact",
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
      title: "Type",
      dataIndex: "vendorType",
      key: "vendorType",
      render: (type: string) => {
        const typeConfig = {
          feed: { color: 'green', text: 'Feed', icon: '🌾' },
          medicine: { color: 'red', text: 'Medicine', icon: '💊' },
          equipment: { color: 'blue', text: 'Equipment', icon: '🔧' },
          other: { color: 'gray', text: 'Other', icon: '📦' },
        };
        const config = typeConfig[type as keyof typeof typeConfig];
        return (
          <Tag color={config.color}>
            {config.icon} {config.text}
          </Tag>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? 'Active' : 'Inactive'}
        </Tag>
      ),
    },
    {
      title: "Address",
      dataIndex: "address",
      key: "address",
      render: (address: string) => (
        address ? (
          <div className="flex items-center">
            <HomeOutlined className="mr-2 text-orange-500" />
            <div className="text-xs text-gray-600 truncate max-w-[200px]">
              {address}
            </div>
          </div>
        ) : (
          <Text type="secondary">-</Text>
        )
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, record: Vendor) => (
        <Space size="small">
          <Tooltip title="Edit vendor">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="Delete Vendor"
            description="Are you sure you want to delete this vendor?"
            onConfirm={() => handleDelete(record)}
            okText="Yes"
            cancelText="No"
            okType="danger"
          >
            <Tooltip title="Delete vendor">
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
    <div>
      {contextHolder}
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <Title level={4} className="!mb-1">
            Vendor Management
          </Title>
          <Text type="secondary">
            Manage your suppliers for animal feed and supplies
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          onClick={handleCreate}
          className="bg-blue-600 hover:bg-blue-700"
        >
          Add Vendor
        </Button>
      </div>

      {/* Vendors Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={vendors}
          rowKey="_id"
          loading={isLoading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} vendors`,
          }}
        />
      </Card>

      {/* Add/Edit Vendor Modal */}
      <Modal
        title={
          <div className="flex items-center">
            {editingVendor ? (
              <>
                <EditOutlined className="mr-2 text-blue-500" />
                Edit Vendor
              </>
            ) : (
              <>
                <PlusOutlined className="mr-2 text-green-500" />
                Add New Vendor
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
          initialValues={{
            status: 'active',
            vendorType: 'feed'
          }}
        >
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label="Vendor Name"
              name="name"
              rules={[
                { required: true, message: "Please enter vendor name" },
                { min: 2, message: "Name must be at least 2 characters" },
              ]}
            >
              <Input
                prefix={<UserOutlined className="text-gray-400" />}
                placeholder="Enter vendor name"
                size="large"
              />
            </Form.Item>

            <Form.Item
              label="Contact Person"
              name="contactPerson"
            >
              <Input
                placeholder="Enter contact person name"
                size="large"
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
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
                placeholder="Enter mobile number"
                size="large"
              />
            </Form.Item>

            <Form.Item
              label="Vendor Type"
              name="vendorType"
              rules={[{ required: true, message: "Please select vendor type" }]}
            >
              <Select size="large">
                <Option value="feed">🌾 Feed Supplier</Option>
                <Option value="medicine">💊 Medicine Supplier</Option>
                <Option value="equipment">🔧 Equipment Supplier</Option>
                <Option value="other">📦 Other Supplier</Option>
              </Select>
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label="Status"
              name="status"
              rules={[{ required: true, message: "Please select status" }]}
            >
              <Select size="large">
                <Option value="active">Active</Option>
                <Option value="inactive">Inactive</Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item label="Address" name="address">
            <Input.TextArea
              placeholder="Enter vendor address..."
              rows={2}
            />
          </Form.Item>

          <Form.Item label="Notes" name="notes">
            <Input.TextArea
              placeholder="Add any notes about this vendor..."
              rows={2}
            />
          </Form.Item>

          <div className="flex justify-end space-x-3 pt-4">
            <Button onClick={handleCancel} size="large">
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" size="large" loading={isLoading}>
              {editingVendor ? "Update Vendor" : "Add Vendor"}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}