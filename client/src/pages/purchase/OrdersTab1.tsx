
import {
  Table,
  Button,
  Space,
  Card,
  Tooltip,
  Typography,
  Tag,
} from "antd";
import {
  PlusOutlined,
  EyeOutlined,
  CalendarOutlined,
  ShoppingCartOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import { usePurchase } from "../../hooks/usePurchase";
import type { PurchaseOrder } from "../../services/purchaseService";
import dayjs from "dayjs";

const { Title, Text } = Typography;

interface OrdersTab1Props {
  onViewOrder: (order: PurchaseOrder) => void;
  onCreateOrder: () => void;
  onStatusUpdate: (orderId: string, newStatus: string) => void;
  onGenerateInvoice: (order: PurchaseOrder) => void;
}

export default function OrdersTab1({ 
  onViewOrder, 
  onCreateOrder, 
  onStatusUpdate,
  onGenerateInvoice
}: OrdersTab1Props) {
  const {
    purchaseOrders,
    isLoading,
  } = usePurchase();

  // Table columns
  const columns = [
    {
      title: "Order Number",
      dataIndex: "orderNumber",
      key: "orderNumber",
      render: (orderNumber: string) => (
        <div className="flex items-center">
          <ShoppingCartOutlined className="mr-2 text-blue-500" />
          <Text strong className="text-blue-600">{orderNumber}</Text>
        </div>
      ),
    },
    {
      title: "Vendor",
      dataIndex: "vendor",
      key: "vendor",
      render: (vendor: any) => (
        <div>
          <div className="font-medium">{vendor.name}</div>
          <div className="text-xs text-gray-500">{vendor.mobile}</div>
        </div>
      ),
    },
    {
      title: "Order Date",
      dataIndex: "orderDate",
      key: "orderDate",
      render: (date: string) => (
        <div className="flex items-center">
          <CalendarOutlined className="mr-2 text-green-500" />
          {dayjs(date).format('DD MMM YYYY')}
        </div>
      ),
    },
    {
      title: "Total Amount",
      dataIndex: "totalAmount",
      key: "totalAmount",
      render: (amount: number) => (
        <Text strong className="text-purple-600">
          ₹{amount.toFixed(2)}
        </Text>
      ),
    },
    {
      title: "Total Quantity",
      dataIndex: "totalQuantity",
      key: "totalQuantity",
      render: (quantity: number) => (
        <Text strong className="text-orange-600">
          {quantity} kg
        </Text>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string, record: PurchaseOrder) => {
        const statusConfig = {
          pending: { color: 'orange', icon: <ClockCircleOutlined />, text: 'Pending' },
          delivered: { color: 'green', icon: <CheckCircleOutlined />, text: 'Delivered' },
          cancelled: { color: 'red', icon: <CloseCircleOutlined />, text: 'Cancelled' },
        };
        const config = statusConfig[status as keyof typeof statusConfig];
        return (
          <Tag 
            color={config.color} 
            icon={config.icon}
            className="cursor-pointer"
            onClick={() => {
              const newStatus = status === 'pending' ? 'delivered' : 
                              status === 'delivered' ? 'cancelled' : 'pending';
              onStatusUpdate(record._id, newStatus);
            }}
          >
            {config.text}
          </Tag>
        );
      },
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, record: PurchaseOrder) => (
        <Space size="small">
          <Tooltip title="View order details">
            <Button
              type="primary"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => onViewOrder(record)}
            />
          </Tooltip>
          <Tooltip title="Generate Invoice">
            <Button
              type="default"
              size="small"
              icon={<DownloadOutlined />}
              onClick={() => onGenerateInvoice(record)}
              className="bg-red-50 border-red-200 text-red-600 hover:bg-red-100 hover:border-red-300"
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <Title level={4} className="!mb-1">
            Purchase Orders
          </Title>
          <Text type="secondary">
            Create and manage purchase orders for animal feed and supplies
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          onClick={onCreateOrder}
          className="bg-green-600 hover:bg-green-700"
        >
          Create Order
        </Button>
      </div>

      {/* Orders Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={purchaseOrders}
          rowKey="_id"
          loading={isLoading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} orders`,
          }}
        />
      </Card>
    </div>
  );
}