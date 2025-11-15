import  { useState } from "react";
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
  InboxOutlined,
} from "@ant-design/icons";
import { usePurchase } from "../../hooks/usePurchase";
import type { PurchaseItem, CreatePurchaseItemData } from "../../services/purchaseService";

const { Title, Text } = Typography;
const { Option } = Select;

interface ItemFormData {
  name: string;
  category: 'feed' | 'medicine' | 'equipment' | 'other';
  unit: 'kg' | 'liter' | 'packet' | 'piece' | 'bag';
  description?: string;
  status: 'active' | 'inactive';
}

export default function ItemsTab() {
  const {
    purchaseItems,
    isLoading,
    createPurchaseItem,

  } = usePurchase();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<PurchaseItem | null>(null);
  const [form] = Form.useForm();
  const [api, contextHolder] = message.useMessage();

  // Handle form submission
  const handleSubmit = async (values: ItemFormData) => {
    try {
      const itemData: CreatePurchaseItemData = {
        name: values.name,
        category: values.category,
        unit: values.unit,
        description: values.description,
        status: values.status,
      };

      if (editingItem) {
        // For now, we only have create functionality
        // In future, add update functionality
        api.warning("Update functionality coming soon!");
      } else {
        await createPurchaseItem(itemData);
        api.success("Purchase item added successfully!");
      }
      
      setIsModalVisible(false);
      setEditingItem(null);
      form.resetFields();
    } catch (err: any) {
      api.error(err.message);
    }
  };

  // Open modal for creating
  const handleCreate = () => {
    setEditingItem(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  // Close modal
  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingItem(null);
    form.resetFields();
  };

  // Table columns
  const columns = [
    {
      title: "Item Name",
      dataIndex: "name",
      key: "name",
      render: (name: string, record: PurchaseItem) => (
        <div className="flex items-center space-x-2">
          <InboxOutlined className="text-blue-500" />
          <div>
            <div className="font-medium">{name}</div>
            {record.description && (
              <div className="text-xs text-gray-500">{record.description}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: "Category",
      dataIndex: "category",
      key: "category",
      render: (category: string) => {
        const categoryConfig = {
          feed: { color: 'green', text: 'Feed', icon: '🌾' },
          medicine: { color: 'red', text: 'Medicine', icon: '💊' },
          equipment: { color: 'blue', text: 'Equipment', icon: '🔧' },
          other: { color: 'gray', text: 'Other', icon: '📦' },
        };
        const config = categoryConfig[category as keyof typeof categoryConfig];
        return (
          <Tag color={config.color}>
            {config.icon} {config.text}
          </Tag>
        );
      },
    },
    {
      title: "Unit",
      dataIndex: "unit",
      key: "unit",
      render: (unit: string) => {
        const unitConfig = {
          kg: { color: 'blue', text: 'Kilogram' },
          liter: { color: 'green', text: 'Liter' },
          packet: { color: 'orange', text: 'Packet' },
          piece: { color: 'purple', text: 'Piece' },
          bag: { color: 'cyan', text: 'Bag' },
        };
        const config = unitConfig[unit as keyof typeof unitConfig];
        return (
          <Tag color={config.color}>
            {config.text}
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
      title: "Actions",
      key: "actions",
      render: (_: any, record: PurchaseItem) => (
        <Space size="small">
          <Tooltip title="Edit item (coming soon)">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => {
                setEditingItem(record);
                form.setFieldsValue({
                  name: record.name,
                  category: record.category,
                  unit: record.unit,
                  description: record.description,
                  status: record.status,
                });
                setIsModalVisible(true);
              }}
            />
          </Tooltip>
          <Popconfirm
            title="Delete Item"
            description="Are you sure you want to delete this item?"
            onConfirm={() => {
              api.warning("Delete functionality coming soon!");
            }}
            okText="Yes"
            cancelText="No"
            okType="danger"
          >
            <Tooltip title="Delete item (coming soon)">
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
            Purchase Items
          </Title>
          <Text type="secondary">
            Manage items for purchase (feed, medicine, equipment)
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          onClick={handleCreate}
          className="bg-green-600 hover:bg-green-700"
        >
          Add Item
        </Button>
      </div>

      {/* Items Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={purchaseItems}
          rowKey="_id"
          loading={isLoading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} items`,
          }}
        />
      </Card>

      {/* Add/Edit Item Modal */}
      <Modal
        title={
          <div className="flex items-center">
            {editingItem ? (
              <>
                <EditOutlined className="mr-2 text-blue-500" />
                Edit Purchase Item
              </>
            ) : (
              <>
                <PlusOutlined className="mr-2 text-green-500" />
                Add New Purchase Item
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
            category: 'feed',
            unit: 'kg'
          }}
        >
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label="Item Name"
              name="name"
              rules={[
                { required: true, message: "Please enter item name" },
                { min: 2, message: "Name must be at least 2 characters" },
              ]}
            >
              <Input
                placeholder="Enter item name"
                size="large"
              />
            </Form.Item>

            <Form.Item
              label="Category"
              name="category"
              rules={[{ required: true, message: "Please select category" }]}
            >
              <Select size="large">
                <Option value="feed">🌾 Feed</Option>
                <Option value="medicine">💊 Medicine</Option>
                <Option value="equipment">🔧 Equipment</Option>
                <Option value="other">📦 Other</Option>
              </Select>
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label="Unit"
              name="unit"
              rules={[{ required: true, message: "Please select unit" }]}
            >
              <Select size="large">
                <Option value="kg">Kilogram (kg)</Option>
                <Option value="liter">Liter (L)</Option>
                <Option value="packet">Packet</Option>
                <Option value="piece">Piece</Option>
                <Option value="bag">Bag</Option>
              </Select>
            </Form.Item>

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

          <Form.Item label="Description" name="description">
            <Input.TextArea
              placeholder="Enter item description..."
              rows={2}
            />
          </Form.Item>

          <div className="flex justify-end space-x-3 pt-4">
            <Button onClick={handleCancel} size="large">
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" size="large" loading={isLoading}>
              {editingItem ? "Update Item" : "Add Item"}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}