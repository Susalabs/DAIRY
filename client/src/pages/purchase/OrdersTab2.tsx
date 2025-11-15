
import {
  Modal,
  Form,
  InputNumber,
  Select,
  DatePicker,
  Button,
  Input,
  Divider,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { usePurchase } from "../../hooks/usePurchase";

import dayjs from "dayjs";

const { Option } = Select;

interface OrdersTab2Props {
  isModalVisible: boolean;
  orderItems: any[];
  onCancel: () => void;
  onSubmit: (values: any) => void;
  onAddItem: () => void;
  onRemoveItem: (index: number) => void;
  onUpdateItem: (index: number, field: string, value: any) => void;
  totalAmount: number;
  totalQuantity: number;
  isLoading: boolean;
}

export default function OrdersTab2({
  isModalVisible,
  orderItems,
  onCancel,
  onSubmit,
  onAddItem,
  onRemoveItem,
  onUpdateItem,
  totalAmount,
  totalQuantity,
  isLoading,
}: OrdersTab2Props) {
  const {
    vendors,
    purchaseItems,
  } = usePurchase();

  const [form] = Form.useForm();

  return (
    <Modal
      title={
        <div className="flex items-center">
          <PlusOutlined className="mr-2 text-green-500" />
          Create Purchase Order
        </div>
      }
      open={isModalVisible}
      onCancel={onCancel}
      footer={null}
      width={800}
      style={{ top: 20 }}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={onSubmit}
        className="mt-4"
        initialValues={{
          status: 'pending',
          orderDate: dayjs()
        }}
      >
        <div className="grid grid-cols-2 gap-4">
          <Form.Item
            label="Vendor"
            name="vendor"
            rules={[{ required: true, message: "Please select vendor" }]}
          >
            <Select
              placeholder="Select vendor"
              size="large"
              showSearch
              optionFilterProp="children"
            >
              {vendors
                .filter(vendor => vendor.status === 'active')
                .map(vendor => (
                  <Option key={vendor._id} value={vendor._id}>
                    {vendor.name} ({vendor.vendorType})
                  </Option>
                ))
              }
            </Select>
          </Form.Item>

          <Form.Item
            label="Order Date"
            name="orderDate"
            rules={[{ required: true, message: "Please select order date" }]}
          >
            <DatePicker
              style={{ width: "100%" }}
              size="large"
            />
          </Form.Item>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Form.Item
            label="Delivery Date"
            name="deliveryDate"
          >
            <DatePicker
              style={{ width: "100%" }}
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Status"
            name="status"
            rules={[{ required: true, message: "Please select status" }]}
          >
            <Select size="large">
              <Option value="pending">Pending</Option>
              <Option value="delivered">Delivered</Option>
              <Option value="cancelled">Cancelled</Option>
            </Select>
          </Form.Item>
        </div>

        {/* Order Items Section */}
        <Divider orientation="left">Order Items</Divider>
        
        <div className="space-y-4 mb-4">
          {orderItems.map((item, index) => (
            <div key={index} className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-4">
                <label className="text-sm font-medium text-gray-700">Item</label>
                <Select
                  placeholder="Select item"
                  value={item.item}
                  onChange={(value) => onUpdateItem(index, 'item', value)}
                  size="large"
                >
                  {purchaseItems
                    .filter(purchaseItem => purchaseItem.status === 'active')
                    .map(purchaseItem => (
                      <Option key={purchaseItem._id} value={purchaseItem._id}>
                        {purchaseItem.name} ({purchaseItem.unit})
                      </Option>
                    ))
                  }
                </Select>
              </div>

              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700">Qty</label>
                <InputNumber
                  placeholder="Qty"
                  value={item.quantity}
                  onChange={(value) => onUpdateItem(index, 'quantity', value || 0)}
                  min={0}
                  style={{ width: "100%" }}
                  size="large"
                />
              </div>

              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700">Unit</label>
                <Select
                  value={item.unit}
                  onChange={(value) => onUpdateItem(index, 'unit', value)}
                  size="large"
                >
                  <Option value="kg">kg</Option>
                  <Option value="liter">L</Option>
                  <Option value="packet">Packet</Option>
                  <Option value="piece">Piece</Option>
                  <Option value="bag">Bag</Option>
                </Select>
              </div>

              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700">Rate (₹)</label>
                <InputNumber
                  placeholder="Rate"
                  value={item.rate}
                  onChange={(value) => onUpdateItem(index, 'rate', value || 0)}
                  min={0}
                  style={{ width: "100%" }}
                  size="large"
                />
              </div>

              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700">Amount</label>
                <InputNumber
                  value={item.quantity * item.rate}
                  disabled
                  style={{ width: "100%" }}
                  size="large"
                  formatter={value => `₹ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                />
              </div>

              {orderItems.length > 1 && (
                <div className="col-span-12 flex justify-end mt-2">
                  <Button
                    type="text"
                    danger
                    size="small"
                    onClick={() => onRemoveItem(index)}
                  >
                    Remove
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center mb-4">
          <Button type="dashed" onClick={onAddItem} icon={<PlusOutlined />}>
            Add Item
          </Button>
          
          <div className="text-right">
            <div className="text-lg font-semibold">
              Total: ₹{totalAmount.toFixed(2)}
            </div>
            <div className="text-sm text-gray-600">
              Quantity: {totalQuantity} kg
            </div>
          </div>
        </div>

        <Form.Item label="Notes" name="notes">
          <Input.TextArea
            placeholder="Add any notes about this order..."
            rows={2}
          />
        </Form.Item>

        <div className="flex justify-end space-x-3 pt-4">
          <Button onClick={onCancel} size="large">
            Cancel
          </Button>
          <Button type="primary" htmlType="submit" size="large" loading={isLoading}>
            Create Order
          </Button>
        </div>
      </Form>
    </Modal>
  );
}