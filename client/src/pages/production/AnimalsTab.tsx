import  { useState } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Tag,
  message,
  Card,
  Popconfirm,
  Tooltip,
  Typography,
  DatePicker,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  TagOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useProduction } from "../../hooks/useProduction";
import type { Animal, CreateAnimalData } from "../../services/productionService";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";

const { Title, Text } = Typography;
const { Option } = Select;

interface AnimalFormData {
  name: string;
  type: 'cow' | 'buffalo';
  tagNumber: string;
  breed?: string;
  age?: number;
  purchaseDate?: Dayjs;
  status: 'active' | 'sold' | 'deceased' | 'inactive';
  notes?: string;
}

export default function AnimalsTab() {
  const {
    animals,
    isLoading,
    createAnimal,
    updateAnimal,
    deleteAnimal,

  } = useProduction();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null);
  const [form] = Form.useForm();
  const [api, contextHolder] = message.useMessage();

  // Handle form submission
  const handleSubmit = async (values: AnimalFormData) => {
    try {
      const animalData: CreateAnimalData = {
        name: values.name,
        type: values.type,
        tagNumber: values.tagNumber,
        breed: values.breed,
        age: values.age,
        purchaseDate: values.purchaseDate?.format('YYYY-MM-DD'),
        status: values.status,
        notes: values.notes,
      };

      if (editingAnimal) {
        await updateAnimal(editingAnimal._id, animalData);
        api.success("Animal updated successfully!");
      } else {
        await createAnimal(animalData);
        api.success("Animal added successfully!");
      }
      
      setIsModalVisible(false);
      setEditingAnimal(null);
      form.resetFields();
    } catch (err: any) {
      api.error(err.message);
    }
  };

  // Handle delete animal
  const handleDelete = async (animal: Animal) => {
    try {
      await deleteAnimal(animal._id);
      api.success("Animal deleted successfully!");
    } catch (err: any) {
      api.error(err.message);
    }
  };

  // Open modal for editing
  const handleEdit = (animal: Animal) => {
    setEditingAnimal(animal);
    form.setFieldsValue({
      name: animal.name,
      type: animal.type,
      tagNumber: animal.tagNumber,
      breed: animal.breed,
      age: animal.age,
      purchaseDate: animal.purchaseDate ? dayjs(animal.purchaseDate) : null,
      status: animal.status,
      notes: animal.notes,
    });
    setIsModalVisible(true);
  };

  // Open modal for creating
  const handleCreate = () => {
    setEditingAnimal(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  // Close modal
  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingAnimal(null);
    form.resetFields();
  };

  // Table columns
  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (name: string, record: Animal) => (
        <div className="flex items-center space-x-2">
          {record.type === 'cow' ? (
            <span className="text-blue-500">🐄</span>
          ) : (
            <span className="text-orange-500">🐃</span>
          )}
          <div>
            <div className="font-medium">{name}</div>
            <div className="text-xs text-gray-500">{record.breed || 'Unknown breed'}</div>
          </div>
        </div>
      ),
    },
    {
      title: "Tag Number",
      dataIndex: "tagNumber",
      key: "tagNumber",
      render: (tagNumber: string) => (
        <div className="flex items-center">
          <TagOutlined className="mr-2 text-green-500" />
          <Tag color="green">{tagNumber}</Tag>
        </div>
      ),
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (type: 'cow' | 'buffalo') => (
        <Tag color={type === 'cow' ? 'blue' : 'orange'} className="uppercase">
          {type}
        </Tag>
      ),
    },
    {
      title: "Age",
      dataIndex: "age",
      key: "age",
      render: (age: number) => age ? `${age} years` : '-',
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        const statusConfig = {
          active: { color: 'green', text: 'Active' },
          sold: { color: 'orange', text: 'Sold' },
          deceased: { color: 'red', text: 'Deceased' },
          inactive: { color: 'gray', text: 'Inactive' },
        };
        const config = statusConfig[status as keyof typeof statusConfig];
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, record: Animal) => (
        <Space size="small">
          <Tooltip title="Edit animal">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="Delete Animal"
            description="Are you sure you want to delete this animal?"
            onConfirm={() => handleDelete(record)}
            okText="Yes"
            cancelText="No"
            okType="danger"
          >
            <Tooltip title="Delete animal">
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
            Animal Management
          </Title>
          <Text type="secondary">
            Manage your cows and buffaloes
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          onClick={handleCreate}
          className="bg-green-600 hover:bg-green-700"
        >
          Add Animal
        </Button>
      </div>

      {/* Animals Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={animals}
          rowKey="_id"
          loading={isLoading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} animals`,
          }}
        />
      </Card>

      {/* Add/Edit Animal Modal */}
      <Modal
        title={
          <div className="flex items-center">
            {editingAnimal ? (
              <>
                <EditOutlined className="mr-2 text-blue-500" />
                Edit Animal
              </>
            ) : (
              <>
                <PlusOutlined className="mr-2 text-green-500" />
                Add New Animal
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
            type: 'cow'
          }}
        >
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label="Animal Name"
              name="name"
              rules={[
                { required: true, message: "Please enter animal name" },
                { min: 2, message: "Name must be at least 2 characters" },
              ]}
            >
              <Input
                prefix={<UserOutlined className="text-gray-400" />}
                placeholder="Enter animal name"
                size="large"
              />
            </Form.Item>

            <Form.Item
              label="Tag Number"
              name="tagNumber"
              rules={[
                { required: true, message: "Please enter tag number" },
              ]}
            >
              <Input
                prefix={<TagOutlined className="text-gray-400" />}
                placeholder="Enter tag number"
                size="large"
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label="Type"
              name="type"
              rules={[{ required: true, message: "Please select animal type" }]}
            >
              <Select size="large">
                <Option value="cow">🐄 Cow</Option>
                <Option value="buffalo">🐃 Buffalo</Option>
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
                <Option value="sold">Sold</Option>
                <Option value="deceased">Deceased</Option>
              </Select>
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item label="Breed" name="breed">
              <Input
                placeholder="Enter breed"
                size="large"
              />
            </Form.Item>

            <Form.Item label="Age (years)" name="age">
              <InputNumber
                min={0}
                max={30}
                placeholder="Enter age"
                style={{ width: "100%" }}
                size="large"
              />
            </Form.Item>
          </div>

          <Form.Item label="Purchase Date" name="purchaseDate">
            <DatePicker
              style={{ width: "100%" }}
              size="large"
            />
          </Form.Item>

          <Form.Item label="Notes" name="notes">
            <Input.TextArea
              placeholder="Add any notes about this animal..."
              rows={3}
            />
          </Form.Item>

          <div className="flex justify-end space-x-3 pt-4">
            <Button onClick={handleCancel} size="large">
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" size="large" loading={isLoading}>
              {editingAnimal ? "Update Animal" : "Add Animal"}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}