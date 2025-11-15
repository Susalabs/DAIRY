const mongoose = require('mongoose');

const CustomerAutoSchema = new mongoose.Schema({
  customer: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Customer', 
    required: true,
    unique: true
  },
  autoEnabled: { 
    type: Boolean, 
    default: false 
  },
  morningLitres: { 
    type: Number, 
    default: 0 
  },
  eveningLitres: { 
    type: Number, 
    default: 0 
  },
  ratePerLitre: { 
    type: Number, 
    default: 60 
  },
  lastEntryDate: { 
    type: Date 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Update timestamp on save
CustomerAutoSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('CustomerAuto', CustomerAutoSchema);