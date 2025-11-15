const mongoose = require('mongoose');

const PurchaseItemSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: 100
  },
  category: { 
    type: String,
    enum: ['feed', 'medicine', 'equipment', 'other'],
    default: 'feed'
  },
  unit: { 
    type: String,
    required: true,
    enum: ['kg', 'liter', 'packet', 'piece', 'bag'],
    default: 'kg'
  },
  description: { 
    type: String 
  },
  status: { 
    type: String, 
    enum: ['active', 'inactive'],
    default: 'active'
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('PurchaseItem', PurchaseItemSchema);