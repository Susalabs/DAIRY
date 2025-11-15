import  { useState } from "react";
import PurchaseInvoice from "../../components/PurchaseInvoice";
import { message } from "antd";
import { usePurchase } from "../../hooks/usePurchase";
import type { PurchaseOrder } from "../../services/purchaseService";

// Import all parts
import OrdersTab1 from "./OrdersTab1";
import OrdersTab2 from "./OrdersTab2";
import OrdersTab3 from "./OrdersTab3";

export default function OrdersTab() {
  const {
    createPurchaseOrder,
    updatePurchaseOrderStatus,
    fetchPurchaseOrders,
    isLoading,
  } = usePurchase();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<PurchaseOrder | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<PurchaseOrder | null>(null);
  const [api, contextHolder] = message.useMessage();
  const [orderItems, setOrderItems] = useState<any[]>([
    { item: '', quantity: 0, unit: 'kg', rate: 0 }
  ]);

  // Handle form submission
  const handleSubmit = async (values: any) => {
    try {
      const orderData = {
        vendor: values.vendor,
        orderDate: values.orderDate.format('YYYY-MM-DD'),
        deliveryDate: values.deliveryDate?.format('YYYY-MM-DD'),
        status: values.status,
        notes: values.notes,
        items: orderItems.filter(item => item.item && item.quantity > 0 && item.rate > 0)
      };

      if (orderData.items.length === 0) {
        api.error("Please add at least one valid item to the order");
        return;
      }

      await createPurchaseOrder(orderData);
      api.success("Purchase order created successfully!");
      
      setIsModalVisible(false);
      setOrderItems([{ item: '', quantity: 0, unit: 'kg', rate: 0 }]);
      fetchPurchaseOrders();
    } catch (err: any) {
      api.error(err.message);
    }
  };

  // Add new item row
  const addItemRow = () => {
    setOrderItems([...orderItems, { item: '', quantity: 0, unit: 'kg', rate: 0 }]);
  };

  // Remove item row
  const removeItemRow = (index: number) => {
    if (orderItems.length > 1) {
      const newItems = [...orderItems];
      newItems.splice(index, 1);
      setOrderItems(newItems);
    }
  };

  // Update item field
  const updateItemField = (index: number, field: string, value: any) => {
    const newItems = [...orderItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setOrderItems(newItems);
  };

  // Calculate total amount
  const calculateTotal = () => {
    return orderItems.reduce((total, item) => {
      return total + (item.quantity * item.rate);
    }, 0);
  };

  // Calculate total quantity
  const calculateTotalQuantity = () => {
    return orderItems.reduce((total, item) => total + item.quantity, 0);
  };

  // Handle status update
  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      await updatePurchaseOrderStatus(orderId, newStatus);
      api.success("Order status updated successfully!");
      fetchPurchaseOrders();
    } catch (err: any) {
      api.error(err.message);
    }
  };

  // Open modal for viewing
  const handleView = (order: PurchaseOrder) => {
    setViewingOrder(order);
  };

  // Close view modal
  const handleCloseView = () => {
    setViewingOrder(null);
  };

  // Generate invoice
  const handleGenerateInvoice = (order: PurchaseOrder) => {
    setInvoiceOrder(order);
  };

  // Close invoice modal
  const handleCloseInvoice = () => {
    setInvoiceOrder(null);
  };

  // Open modal for creating
  const handleCreate = () => {
    setIsModalVisible(true);
  };

  // Close create modal
  const handleCancel = () => {
    setIsModalVisible(false);
    setOrderItems([{ item: '', quantity: 0, unit: 'kg', rate: 0 }]);
  };

  return (
    <div>
      {contextHolder}
      
      {/* Part 1: Header and Table */}
      <OrdersTab1
        onViewOrder={handleView}
        onCreateOrder={handleCreate}
        onStatusUpdate={handleStatusUpdate}
        onGenerateInvoice={handleGenerateInvoice}
      />

      {/* Part 2: Create Order Modal */}
      <OrdersTab2
        isModalVisible={isModalVisible}
        orderItems={orderItems}
        onCancel={handleCancel}
        onSubmit={handleSubmit}
        onAddItem={addItemRow}
        onRemoveItem={removeItemRow}
        onUpdateItem={updateItemField}
        totalAmount={calculateTotal()}
        totalQuantity={calculateTotalQuantity()}
        isLoading={isLoading}
      />

      {/* Part 3: View Order Modal */}
      <OrdersTab3
        viewingOrder={viewingOrder}
        onCloseView={handleCloseView}
      />

      {/* Purchase Invoice Modal */}
      {invoiceOrder && (
        <PurchaseInvoice
          order={invoiceOrder}
          open={!!invoiceOrder}
          onClose={handleCloseInvoice}
        />
      )}
    </div>
  );
}
