
import {
  Modal,
  Typography,
  Tag,
  Button,
} from "antd";
import { EyeOutlined } from "@ant-design/icons";
import type { PurchaseOrder } from "../../services/purchaseService";
import dayjs from "dayjs";

const { Text } = Typography;

interface OrdersTab3Props {
  viewingOrder: PurchaseOrder | null;
  onCloseView: () => void;
}

export default function OrdersTab3({
  viewingOrder,
  onCloseView,
}: OrdersTab3Props) {
  return (
    <Modal
      title={
        <div className="flex items-center">
          <EyeOutlined className="mr-2 text-blue-500" />
          Order Details - {viewingOrder?.orderNumber}
        </div>
      }
      open={!!viewingOrder}
      onCancel={onCloseView}
      footer={[
        <Button key="close" onClick={onCloseView}>
          Close
        </Button>
      ]}
      width={700}
    >
      {viewingOrder && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Text strong>Vendor:</Text>
              <div className="text-lg">{viewingOrder.vendor.name}</div>
              <div className="text-sm text-gray-600">{viewingOrder.vendor.mobile}</div>
            </div>
            <div>
              <Text strong>Order Date:</Text>
              <div className="text-lg">{dayjs(viewingOrder.orderDate).format('DD MMM YYYY')}</div>
            </div>
          </div>
          
          <div>
            <Text strong>Status:</Text>
            <div className="mt-1">
              <Tag color={viewingOrder.status === 'pending' ? 'orange' : viewingOrder.status === 'delivered' ? 'green' : 'red'}>
                {viewingOrder.status.toUpperCase()}
              </Tag>
            </div>
          </div>

          {viewingOrder.items && viewingOrder.items.length > 0 && (
            <div>
              <Text strong>Order Items:</Text>
              <div className="mt-2 space-y-2">
                {viewingOrder.items.map((item: any, index: number) => (
                  <div key={index} className="flex justify-between items-center p-2 border rounded">
                    <div>
                      <div className="font-medium">{item.item.name}</div>
                      <div className="text-sm text-gray-600">{item.quantity} {item.unit}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">₹{item.rate}/unit</div>
                      <div className="text-sm text-gray-600">₹{item.amount}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Text strong>Total Quantity:</Text>
              <div className="text-lg">{viewingOrder.totalQuantity} kg</div>
            </div>
            <div>
              <Text strong>Total Amount:</Text>
              <div className="text-lg text-purple-600">₹{viewingOrder.totalAmount.toFixed(2)}</div>
            </div>
          </div>

          {viewingOrder.notes && (
            <div>
              <Text strong>Notes:</Text>
              <div className="mt-1 p-2 bg-gray-50 rounded">{viewingOrder.notes}</div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}