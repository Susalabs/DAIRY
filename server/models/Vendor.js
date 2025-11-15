const mongoose = require('mongoose');

const VendorSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: 100
  },
  contactPerson: { 
    type: String,
    trim: true
  },
  mobile: { 
    type: String,
    required: true,
    match: /^[6-9]\d{9}$/
  },
  address: { 
    type: String,
    trim: true
  },
  vendorType: { 
    type: String,
    enum: ['feed', 'medicine', 'equipment', 'other'],
    default: 'feed'
  },
  status: { 
    type: String, 
    enum: ['active', 'inactive'],
    default: 'active'
  },
  notes: { 
    type: String 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Vendor', VendorSchema);