const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // We'll use bcryptjs for hashing

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    trim: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true,
    trim: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  role: { 
    type: String, 
    enum: ['user', 'admin'], // Only these two values are allowed
    default: 'user'          // Normal user by default
  },
  phones: [{ 
    type: String 
  }],
  addresses: [{ 
    type: String 
  }],
  isActive: { 
    type: Boolean, 
    default: true 
  },
  isDeleted: { 
    type: Boolean, 
    default: false 
  }
}, { timestamps: true });

// Pre-save hook: Hash the password automatically before saving to the DB
userSchema.pre('save', async function() {
  // Only hash if the password field is new or was modified
  if (!this.isModified('password')) {
    return;
  }
  
  // Generate a secure "salt" and hash the password
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Helper method to compare entered password with hashed password during login
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
