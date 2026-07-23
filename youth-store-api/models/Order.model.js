const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Added for backward compatibility with old orders
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  orderId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  totalPrice: { 
    type: Number, 
    required: true 
  },
  orderStatus: {
    type: String,
    enum: ['Pending', 'Prepared', 'Shipped', 'Received', 'Rejected', 'CancelledByAdmin', 'CancelledByUser'],
    default: 'Pending'
  },
  Products: [{
    productId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Product', 
      required: true 
    },
    Quantity: { 
      type: Number, 
      required: true, 
      min: 1 
    },
    Price: { 
      type: Number, 
      required: true 
    }
  }],
  UserDetails: {
    addresses: [{ type: String, required: true }],
    phones: [{ type: String, required: true }]
  }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);