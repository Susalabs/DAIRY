const mongoose = require('mongoose');

const PurchaseOrderItemSchema = new mongoose.Schema({
  purchaseOrder: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'PurchaseOrder', 
    required: true 
  },
  item: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'PurchaseItem', 
    required: true 
  },
  quantity: { 
    type: Number, 
    required: true,
    min: 0
  },
  unit: { 
    type: String,
    required: true,
    enum: ['kg', 'liter', 'packet', 'piece', 'bag'],
    default: 'kg'
  },
  rate: { 
    type: Number, 
    required: true,
    min: 0
  },
  amount: { 
    type: Number, 
    required: true,
    min: 0
  },
  notes: { 
    type: String 
  }
}, {
  timestamps: true
});

// Pre-save to calculate amount
PurchaseOrderItemSchema.pre('save', function(next) {
  this.amount = this.quantity * this.rate;
  next();
});

module.exports = mongoose.model('PurchaseOrderItem', PurchaseOrderItemSchema);