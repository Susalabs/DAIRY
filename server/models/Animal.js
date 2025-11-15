const mongoose = require('mongoose');

const AnimalSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: 100
  },
  type: { 
    type: String, 
    required: true,
    enum: ['cow', 'buffalo'],
    lowercase: true
  },
  tagNumber: { 
    type: String, 
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  breed: { 
    type: String,
    trim: true
  },
  age: { 
    type: Number,
    min: 0
  },
  purchaseDate: { 
    type: Date 
  },
  status: { 
    type: String, 
    enum: ['active', 'sold', 'deceased', 'inactive'],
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

module.exports = mongoose.model('Animal', AnimalSchema);