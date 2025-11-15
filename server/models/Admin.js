// models/Admin.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

const AdminSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 255,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email address']
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
    select: false // by default don't return password in queries
  },
  refreshToken: {
    type: String,
    default: null,
    select: false // hide refresh token by default
  },
  // optional: role or isActive flags if needed later
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Hash password before save if modified
AdminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    this.password = await bcrypt.hash(this.password, salt);
    return next();
  } catch (err) {
    return next(err);
  }
});

// Instance method to compare password
AdminSchema.methods.comparePassword = async function (candidatePassword) {
  // note: ensure password field was selected when calling this
  return bcrypt.compare(candidatePassword, this.password);
};

// Optional: method to set refresh token
AdminSchema.methods.setRefreshToken = function(token) {
  this.refreshToken = token;
  return this.save();
};

module.exports = mongoose.model('Admin', AdminSchema);
