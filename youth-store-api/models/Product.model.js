const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  ProductId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  name: { 
    type: String, 
    required: true, 
    trim: true 
  },
  slug: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true 
  },
  desc: { 
    type: String, 
    required: true 
  },
  price: { 
    type: Number, 
    required: true 
  },
  ProductImg: { 
    type: String, 
    required: true 
  },
  inStock: { 
    type: Number, 
    default: 0 
  },
  NewArrived: { 
    type: Boolean, 
    default: false 
  },
  MostPopular: { 
    type: Boolean, 
    default: false 
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  isDeleted: { 
    type: Boolean, 
    default: false 
  }
}, { timestamps: true });

// Pre-save middleware to automatically create a slug from the name if it's not provided
productSchema.pre('validate', function() {
  if (this.name && !this.slug) {
    this.slug = this.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
  }
});

module.exports = mongoose.model('Product', productSchema);
