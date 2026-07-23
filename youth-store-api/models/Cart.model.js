const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true 
  },
  items: [{
    productId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Product', 
      required: true 
    },
    Quantity: { 
      type: Number, 
      required: true, 
      min: [1, 'Quantity cannot be less than 1']
    },
    Price: { 
      type: Number, 
      required: true
    }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Cart', cartSchema);
