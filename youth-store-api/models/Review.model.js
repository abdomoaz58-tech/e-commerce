const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  Text: { 
    type: String, 
    required: true 
  },
  Stars: { 
    type: Number, 
    required: true, 
    min: 1, 
    max: 5 
  },
  Status: {
    type: String,
    enum: ['Pending', 'Approved', 'Cancelled'],
    default: 'Pending'
  }
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);
