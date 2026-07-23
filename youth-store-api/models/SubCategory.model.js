const mongoose = require('mongoose');

const subCategorySchema = new mongoose.Schema({
  CategoryId: { 
    type: String, 
    required: true 
  }, // Reference to the parent Category's CategoryId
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
  Img: { 
    type: String, 
    required: true 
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
subCategorySchema.pre('validate', function() {
  if (this.name && !this.slug) {
    this.slug = this.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
  }
});

module.exports = mongoose.model('SubCategory', subCategorySchema);
