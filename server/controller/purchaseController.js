const Vendor = require('../models/Vendor');
const PurchaseItem = require('../models/PurchaseItem');
const PurchaseOrder = require('../models/PurchaseOrder');
const PurchaseOrderItem = require('../models/PurchaseOrderItem');

// Vendor CRUD operations

// Create vendor
exports.createVendor = async (req, res) => {
  try {
    const { name, contactPerson, mobile, address, vendorType, status, notes } = req.body;
    
    if (!name || !mobile) {
      return res.status(400).json({ message: 'name and mobile are required' });
    }

    const vendor = new Vendor({
      name,
      contactPerson,
      mobile,
      address,
      vendorType,
      status,
      notes
    });

    await vendor.save();
    res.status(201).json({ message: 'Vendor created successfully', vendor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all vendors
exports.getVendors = async (req, res) => {
  try {
    const { vendorType, status } = req.query;
    const filter = {};
    
    if (vendorType) filter.vendorType = vendorType;
    if (status) filter.status = status;

    const vendors = await Vendor.find(filter).sort({ name: 1 });
    res.json(vendors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update vendor
exports.updateVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }
    
    res.json({ message: 'Vendor updated successfully', vendor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete vendor
exports.deleteVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findByIdAndDelete(req.params.id);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }
    res.json({ message: 'Vendor deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Purchase Item CRUD operations

// Create purchase item
exports.createPurchaseItem = async (req, res) => {
  try {
    const { name, category, unit, description, status } = req.body;
    
    if (!name || !unit) {
      return res.status(400).json({ message: 'name and unit are required' });
    }

    const item = new PurchaseItem({
      name,
      category,
      unit,
      description,
      status
    });

    await item.save();
    res.status(201).json({ message: 'Purchase item created successfully', item });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all purchase items
exports.getPurchaseItems = async (req, res) => {
  try {
    const { category, status } = req.query;
    const filter = {};
    
    if (category) filter.category = category;
    if (status) filter.status = status;

    const items = await PurchaseItem.find(filter).sort({ name: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Purchase Order operations

// Generate order number
exports.generateOrderNumber = async () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  
  const lastOrder = await PurchaseOrder.findOne({
    orderNumber: { $regex: `^PO-${year}${month}` }
  }).sort({ orderNumber: -1 });
  
  let sequence = 1;
  if (lastOrder) {
    const lastSequence = parseInt(lastOrder.orderNumber.split('-')[2]);
    sequence = lastSequence + 1;
  }
  
  return `PO-${year}${month}-${String(sequence).padStart(3, '0')}`;
};

// Create purchase order
exports.createPurchaseOrder = async (req, res) => {
  try {
    const { vendor, orderDate, deliveryDate, status, notes, items } = req.body;
    
    if (!vendor || !orderDate || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'vendor, orderDate, and items are required' });
    }

    // Check if vendor exists
    const vendorExists = await Vendor.findById(vendor);
    if (!vendorExists) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    const orderNumber = await exports.generateOrderNumber();

    const purchaseOrder = new PurchaseOrder({
      orderNumber,
      vendor,
      orderDate: new Date(orderDate),
      deliveryDate: deliveryDate ? new Date(deliveryDate) : null,
      status,
      notes
    });

    await purchaseOrder.save();

    // Add order items
    let totalAmount = 0;
    let totalQuantity = 0;
    
    for (const itemData of items) {
      const { item, quantity, unit, rate, notes } = itemData;
      
      // Check if item exists
      const itemExists = await PurchaseItem.findById(item);
      if (!itemExists) {
        await PurchaseOrder.findByIdAndDelete(purchaseOrder._id);
        return res.status(404).json({ message: `Item not found: ${item}` });
      }

      // Calculate amount
      const amount = quantity * rate;

      const orderItem = new PurchaseOrderItem({
        purchaseOrder: purchaseOrder._id,
        item,
        quantity,
        unit,
        rate,
        amount,
        notes
      });

      await orderItem.save();
      totalAmount += amount;
      totalQuantity += quantity;
    }

    // Update purchase order totals
    purchaseOrder.totalAmount = totalAmount;
    purchaseOrder.totalQuantity = totalQuantity;
    await purchaseOrder.save();

    // Populate the created order
    const populatedOrder = await PurchaseOrder.findById(purchaseOrder._id)
      .populate('vendor')
      .populate({
        path: 'items',
        populate: { path: 'item' }
      });

    res.status(201).json({ 
      message: 'Purchase order created successfully', 
      purchaseOrder: populatedOrder 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all purchase orders
exports.getPurchaseOrders = async (req, res) => {
  try {
    const { vendor, status, from, to } = req.query;
    const filter = {};
    
    if (vendor) filter.vendor = vendor;
    if (status) filter.status = status;
    if (from || to) filter.orderDate = {};
    if (from) filter.orderDate.$gte = new Date(from);
    if (to) filter.orderDate.$lte = new Date(to);

    const orders = await PurchaseOrder.find(filter)
      .populate('vendor')
      .populate({
        path: 'items',
        populate: { path: 'item' }
      })
      .sort({ orderDate: -1 });
    
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get purchase order with items
exports.getPurchaseOrder = async (req, res) => {
  try {
    const order = await PurchaseOrder.findById(req.params.id)
      .populate('vendor')
      .populate({
        path: 'items',
        populate: { path: 'item' }
      });
    
    if (!order) {
      return res.status(404).json({ message: 'Purchase order not found' });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update purchase order status
exports.updatePurchaseOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const order = await PurchaseOrder.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('vendor');
    
    if (!order) {
      return res.status(404).json({ message: 'Purchase order not found' });
    }
    
    res.json({ message: 'Purchase order status updated successfully', order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Monthly purchase statistics
exports.getMonthlyStats = async (req, res) => {
  try {
    const { year, month } = req.query;
    
    const startDate = new Date(year || new Date().getFullYear(), month ? month - 1 : new Date().getMonth(), 1);
    const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);

    const stats = await PurchaseOrder.aggregate([
      {
        $match: {
          orderDate: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $lookup: {
          from: 'purchaseorderitems',
          localField: '_id',
          foreignField: 'purchaseOrder',
          as: 'items'
        }
      },
      {
        $unwind: '$items'
      },
      {
        $lookup: {
          from: 'purchaseitems',
          localField: 'items.item',
          foreignField: '_id',
          as: 'itemData'
        }
      },
      {
        $unwind: '$itemData'
      },
      {
        $group: {
          _id: {
            category: '$itemData.category',
            item: '$itemData.name',
            unit: '$items.unit'
          },
          totalQuantity: { $sum: '$items.quantity' },
          totalAmount: { $sum: '$items.amount' },
          orderCount: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.category',
          items: {
            $push: {
              name: '$_id.item',
              unit: '$_id.unit',
              quantity: '$totalQuantity',
              amount: '$totalAmount',
              orderCount: '$orderCount'
            }
          },
          categoryTotalQuantity: { $sum: '$totalQuantity' },
          categoryTotalAmount: { $sum: '$totalAmount' }
        }
      },
      {
        $sort: { categoryTotalAmount: -1 }
      }
    ]);

    // Calculate overall totals
    const overallStats = {
      totalOrders: await PurchaseOrder.countDocuments({
        orderDate: { $gte: startDate, $lte: endDate }
      }),
      totalAmount: await PurchaseOrder.aggregate([
        {
          $match: {
            orderDate: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$totalAmount' }
          }
        }
      ]).then(result => result[0]?.total || 0),
      totalQuantity: await PurchaseOrder.aggregate([
        {
          $match: {
            orderDate: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$totalQuantity' }
          }
        }
      ]).then(result => result[0]?.total || 0)
    };

    res.json({
      period: {
        start: startDate,
        end: endDate
      },
      overall: overallStats,
      categories: stats
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Vendor purchase summary
exports.getVendorStats = async (req, res) => {
  try {
    const { from, to } = req.query;
    const dateFilter = {};
    
    if (from) dateFilter.$gte = new Date(from);
    if (to) dateFilter.$lte = new Date(to);

    const vendorStats = await PurchaseOrder.aggregate([
      {
        $match: {
          orderDate: Object.keys(dateFilter).length ? dateFilter : { $exists: true }
        }
      },
      {
        $lookup: {
          from: 'vendors',
          localField: 'vendor',
          foreignField: '_id',
          as: 'vendorData'
        }
      },
      {
        $unwind: '$vendorData'
      },
      {
        $group: {
          _id: '$vendor',
          vendorName: { $first: '$vendorData.name' },
          vendorType: { $first: '$vendorData.vendorType' },
          totalOrders: { $sum: 1 },
          totalAmount: { $sum: '$totalAmount' },
          totalQuantity: { $sum: '$totalQuantity' }
        }
      },
      {
        $sort: { totalAmount: -1 }
      }
    ]);

    res.json(vendorStats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};