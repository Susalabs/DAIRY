const mongoose = require('mongoose');

const PurchaseOrderSchema = new mongoose.Schema({
  orderNumber: { 
    type: String, 
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  vendor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Vendor', 
    required: true 
  },
  orderDate: { 
    type: Date, 
    required: true 
  },
  deliveryDate: { 
    type: Date 
  },
  status: { 
    type: String, 
    enum: ['pending', 'delivered', 'cancelled'],
    default: 'pending'
  },
  totalAmount: { 
    type: Number, 
    default: 0,
    min: 0
  },
  totalQuantity: { 
    type: Number, 
    default: 0,
    min: 0
  },
  notes: { 
    type: String 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for purchase order items
PurchaseOrderSchema.virtual('items', {
  ref: 'PurchaseOrderItem',
  localField: '_id',
  foreignField: 'purchaseOrder'
});

module.exports = mongoose.model('PurchaseOrder', PurchaseOrderSchema);