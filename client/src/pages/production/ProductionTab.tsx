import  { useState } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  InputNumber,
  Select,
  DatePicker,
  message,
  Card,
  Tooltip,
  Typography,
  Tag,
  Switch,
  Input,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import { useProduction } from "../../hooks/useProduction";
import type { ProductionEntry, CreateProductionData } from "../../services/productionService";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";

const { Title, Text } = Typography;
const { Option } = Select;

interface ProductionFormData {
  animalId: string;
  date: Dayjs;
  morningLitres?: number;
  eveningLitres?: number;
  absent: boolean;
  notes?: string;
}

export default function ProductionTab() {
  const {
    animals,
    productionEntries,
    isLoading,
    addProduction,
    updateProduction,
    fetchProductionEntries,
    
  } = useProduction();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ProductionEntry | null>(null);
  const [form] = Form.useForm();
  const [api, contextHolder] = message.useMessage();
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs());

  // Handle form submission
  const handleSubmit = async (values: ProductionFormData) => {
    try {
      const productionData: CreateProductionData = {
        animalId: values.animalId,
        date: values.date.format('YYYY-MM-DD'),
        morningLitres: values.absent ? 0 : values.morningLitres,
        eveningLitres: values.absent ? 0 : values.eveningLitres,
        absent: values.absent,
        notes: values.notes,
      };

      if (editingEntry) {
        await updateProduction(editingEntry._id, productionData);
        api.success("Production entry updated successfully!");
      } else {
        await addProduction(productionData);
        api.success("Production entry added successfully!");
      }
      
      setIsModalVisible(false);
      setEditingEntry(null);
      form.resetFields();
      fetchProductionEntries();
    } catch (err: any) {
      api.error(err.message);
    }
  };

  // Open modal for editing
  const handleEdit = (entry: ProductionEntry) => {
    setEditingEntry(entry);
    form.setFieldsValue({
      animalId: entry.animal._id,
      date: dayjs(entry.date),
      morningLitres: entry.morningLitres,
      eveningLitres: entry.eveningLitres,
      absent: entry.absent,
      notes: entry.notes,
    });
    setIsModalVisible(true);
  };

  // Open modal for creating
  const handleCreate = () => {
    setEditingEntry(null);
    form.resetFields();
    form.setFieldsValue({
      date: selectedDate || dayjs(),
      absent: false,
    });
    setIsModalVisible(true);
  };

  // Close modal
  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingEntry(null);
    form.resetFields();
  };

  // Calculate total litres
  const calculateTotal = (morning: number = 0, evening: number = 0) => {
    return (morning + evening).toFixed(1);
  };

  // Table columns
  const columns = [
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      render: (date: string) => (
        <div className="flex items-center">
          <CalendarOutlined className="mr-2 text-blue-500" />
          {dayjs(date).format('DD MMM YYYY')}
        </div>
      ),
    },
    {
      title: "Animal",
      dataIndex: "animal",
      key: "animal",
      render: (animal: any) => (
        <div className="flex items-center space-x-2">
          {animal.type === 'cow' ? (
            <span className="text-blue-500">🐄</span>
          ) : (
            <span className="text-orange-500">🐃</span>
          )}
          <div>
            <div className="font-medium">{animal.name}</div>
            <div className="text-xs text-gray-500">{animal.tagNumber}</div>
          </div>
        </div>
      ),
    },
    {
      title: "Morning (L)",
      dataIndex: "morningLitres",
      key: "morningLitres",
      render: (litres: number, record: ProductionEntry) => (
        record.absent ? (
          <Tag color="red">Absent</Tag>
        ) : (
          <div className="text-center">
            <Text strong className={litres > 0 ? "text-blue-600" : "text-gray-400"}>
              {litres > 0 ? `${litres}L` : '-'}
            </Text>
          </div>
        )
      ),
    },
    {
      title: "Evening (L)",
      dataIndex: "eveningLitres",
      key: "eveningLitres",
      render: (litres: number, record: ProductionEntry) => (
        record.absent ? (
          <Tag color="red">Absent</Tag>
        ) : (
          <div className="text-center">
            <Text strong className={litres > 0 ? "text-green-600" : "text-gray-400"}>
              {litres > 0 ? `${litres}L` : '-'}
            </Text>
          </div>
        )
      ),
    },
    {
      title: "Total (L)",
      dataIndex: "totalLitres",
      key: "totalLitres",
      render: (total: number, record: ProductionEntry) => (
        record.absent ? (
          <Tag color="red">Absent</Tag>
        ) : (
          <div className="text-center">
            <Text strong className="text-purple-600">
              {total}L
            </Text>
          </div>
        )
      ),
    },
    {
      title: "Status",
      dataIndex: "absent",
      key: "absent",
      render: (absent: boolean) => (
        absent ? (
          <Tag color="red" icon={<CloseCircleOutlined />}>
            Absent
          </Tag>
        ) : (
          <Tag color="green" icon={<CheckCircleOutlined />}>
            Present
          </Tag>
        )
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, record: ProductionEntry) => (
        <Space size="small">
          <Tooltip title="Edit production entry">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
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
            Daily Production
          </Title>
          <Text type="secondary">
            Track daily milk production from animals
          </Text>
        </div>
        <div className="flex space-x-4">
          <DatePicker
            value={selectedDate}
            onChange={setSelectedDate}
            size="large"
            placeholder="Select date"
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={handleCreate}
            className="bg-green-600 hover:bg-green-700"
          >
            Add Entry
          </Button>
        </div>
      </div>

      {/* Production Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={productionEntries}
          rowKey="_id"
          loading={isLoading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} entries`,
          }}
        />
      </Card>

      {/* Add/Edit Production Modal */}
      <Modal
        title={
          <div className="flex items-center">
            {editingEntry ? (
              <>
                <EditOutlined className="mr-2 text-blue-500" />
                Edit Production Entry
              </>
            ) : (
              <>
                <PlusOutlined className="mr-2 text-green-500" />
                Add Production Entry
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
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label="Animal"
              name="animalId"
              rules={[{ required: true, message: "Please select animal" }]}
            >
              <Select
                placeholder="Select animal"
                size="large"
                showSearch
                optionFilterProp="children"
              >
                {animals
                  .filter(animal => animal.status === 'active')
                  .map(animal => (
                    <Option key={animal._id} value={animal._id}>
                      <div className="flex items-center">
                        {animal.type === 'cow' ? (
                          <span className="mr-2 text-blue-500">🐄</span>
                        ) : (
                          <span className="mr-2 text-orange-500">🐃</span>
                        )}
                        {animal.name} ({animal.tagNumber})
                      </div>
                    </Option>
                  ))
                }
              </Select>
            </Form.Item>

            <Form.Item
              label="Date"
              name="date"
              rules={[{ required: true, message: "Please select date" }]}
            >
              <DatePicker
                style={{ width: "100%" }}
                size="large"
              />
            </Form.Item>
          </div>

          {/* Absent Toggle */}
          <Form.Item label="Status" name="absent" valuePropName="checked">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
              <div className="flex items-center space-x-3">
                {form.getFieldValue('absent') ? (
                  <CloseCircleOutlined className="text-red-500 text-lg" />
                ) : (
                  <CheckCircleOutlined className="text-green-500 text-lg" />
                )}
                <div>
                  <Text strong className={form.getFieldValue('absent') ? "text-red-600" : "text-green-600"}>
                    {form.getFieldValue('absent') ? "Mark as Absent" : "Present - Add Milk"}
                  </Text>
                  <div className="text-xs text-gray-600">
                    {form.getFieldValue('absent') 
                      ? "Animal did not produce milk today"
                      : "Enter milk production details"
                    }
                  </div>
                </div>
              </div>
              <Switch
                checked={form.getFieldValue('absent')}
                onChange={(checked) => form.setFieldValue('absent', checked)}
                checkedChildren="Absent"
                unCheckedChildren="Present"
              />
            </div>
          </Form.Item>

          {!form.getFieldValue('absent') && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <Form.Item
                  label="Morning Litres"
                  name="morningLitres"
                  rules={[
                    { 
                      required: !form.getFieldValue('absent'), 
                      message: "Please enter morning litres" 
                    },
                  ]}
                >
                  <InputNumber
                    min={0}
                    step={0.5}
                    placeholder="0.0"
                    style={{ width: "100%" }}
                    size="large"
                    onChange={() => {
                      const morning = form.getFieldValue('morningLitres') || 0;
                      const evening = form.getFieldValue('eveningLitres') || 0;
                      form.setFieldValue('totalLitres', calculateTotal(morning, evening));
                    }}
                  />
                </Form.Item>

                <Form.Item
                  label="Evening Litres"
                  name="eveningLitres"
                  rules={[
                    { 
                      required: !form.getFieldValue('absent'), 
                      message: "Please enter evening litres" 
                    },
                  ]}
                >
                  <InputNumber
                    min={0}
                    step={0.5}
                    placeholder="0.0"
                    style={{ width: "100%" }}
                    size="large"
                    onChange={() => {
                      const morning = form.getFieldValue('morningLitres') || 0;
                      const evening = form.getFieldValue('eveningLitres') || 0;
                      form.setFieldValue('totalLitres', calculateTotal(morning, evening));
                    }}
                  />
                </Form.Item>
              </div>

              {/* Total Display */}
              <Form.Item label="Total Litres" name="totalLitres">
                <InputNumber
                  disabled
                  style={{ width: "100%" }}
                  size="large"
                  value={calculateTotal(
                    form.getFieldValue('morningLitres'),
                    form.getFieldValue('eveningLitres')
                  )}
                />
              </Form.Item>
            </>
          )}

          <Form.Item label="Notes" name="notes">
            <Input.TextArea
              placeholder="Add any notes about today's production..."
              rows={2}
            />
          </Form.Item>

          <div className="flex justify-end space-x-3 pt-4">
            <Button onClick={handleCancel} size="large">
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" size="large" loading={isLoading}>
              {editingEntry ? "Update Entry" : "Add Entry"}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}