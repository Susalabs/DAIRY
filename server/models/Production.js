const mongoose = require('mongoose');

const ProductionSchema = new mongoose.Schema({
  animal: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Animal', 
    required: true 
  },
  date: { 
    type: Date, 
    required: true 
  },
  morningLitres: { 
    type: Number, 
    default: 0,
    min: 0
  },
  eveningLitres: { 
    type: Number, 
    default: 0,
    min: 0
  },
  totalLitres: { 
    type: Number, 
    default: 0
  },
  absent: { 
    type: Boolean, 
    default: false 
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

// Pre-save to calculate total litres
ProductionSchema.pre('save', function(next) {
  this.totalLitres = this.absent ? 0 : (this.morningLitres + this.eveningLitres);
  next();
});

// Index for unique entry per animal per day
ProductionSchema.index({ animal: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Production', ProductionSchema);