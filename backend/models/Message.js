// models/Message.js
const mongoose = require('mongoose');

// Define the message schema (blueprint for message documents)
const messageSchema = new mongoose.Schema({
  // Sender of the message (references User model)
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Reference to User model
    required: [true, 'Message must have a sender']
  },
  
  // Receiver of the message (could be user ID for direct messages or room ID for group chats)
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'Message must have a receiver'],
    // Can reference either User or ChatRoom model
    refPath: 'receiverModel'
  },
  
  // Dynamic reference to handle both User and ChatRoom
  receiverModel: {
    type: String,
    required: true,
    enum: ['User', 'ChatRoom'] // Only these two models are allowed
  },
  
  // The actual message content
  content: {
    type: String,
    required: [true, 'Message content is required'],
    trim: true,
    maxlength: [5000, 'Message cannot exceed 5000 characters']
  },
  
  // Type of message: text, image, file, etc.
  messageType: {
    type: String,
    enum: ['text', 'image', 'file', 'system'],
    default: 'text'
  },
  
  // For file/image messages, store the file URL
  fileUrl: {
    type: String,
    default: ''
  },
  
  // Original filename for file messages
  fileName: {
    type: String,
    default: ''
  },
  
  // File size in bytes (for file messages)
  fileSize: {
    type: Number,
    default: 0
  },
  
  // Whether the message has been read by the receiver
  read: {
    type: Boolean,
    default: false
  },
  
  // Array of reactions to the message
  reactions: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    emoji: {
      type: String,
      required: true,
      maxlength: 5 // Emojis are usually 1-2 characters
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // If this message is a reply to another message
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
    default: null
  },
  
  // If message was edited
  edited: {
    type: Boolean,
    default: false
  },
  
  // Store previous versions if message was edited
  previousVersions: [{
    content: String,
    editedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

// Index for faster queries - we'll frequently query messages by sender/receiver and time
messageSchema.index({ sender: 1, receiver: 1, createdAt: -1 });
messageSchema.index({ receiver: 1, createdAt: -1 });

// Static method: Get conversation between two users
messageSchema.statics.getConversation = async function(userId1, userId2, page = 1, limit = 50) {
  const skip = (page - 1) * limit;
  
  return await this.find({
    $or: [
      // Messages from user1 to user2
      { sender: userId1, receiver: userId2, receiverModel: 'User' },
      // Messages from user2 to user1  
      { sender: userId2, receiver: userId1, receiverModel: 'User' }
    ]
  })
  .populate('sender', 'username avatar isOnline') // Populate sender info
  .sort({ createdAt: -1 }) // Latest messages first
  .skip(skip)
  .limit(limit)
  .lean(); // Return plain JavaScript objects for better performance
};

// Static method: Get messages for a chat room
messageSchema.statics.getRoomMessages = async function(roomId, page = 1, limit = 50) {
  const skip = (page - 1) * limit;
  
  return await this.find({
    receiver: roomId,
    receiverModel: 'ChatRoom'
  })
  .populate('sender', 'username avatar isOnline')
  .sort({ createdAt: -1 })
  .skip(skip)
  .limit(limit)
  .lean();
};

// Instance method: Mark message as read
messageSchema.methods.markAsRead = async function() {
  this.read = true;
  return await this.save();
};

// Instance method: Add reaction to message
messageSchema.methods.addReaction = async function(userId, emoji) {
  // Remove existing reaction from this user
  this.reactions = this.reactions.filter(reaction => 
    reaction.userId.toString() !== userId.toString()
  );
  
  // Add new reaction
  this.reactions.push({ userId, emoji });
  return await this.save();
};

// Instance method: Remove reaction
messageSchema.methods.removeReaction = async function(userId) {
  this.reactions = this.reactions.filter(reaction => 
    reaction.userId.toString() !== userId.toString()
  );
  return await this.save();
};

// Instance method: Edit message content
messageSchema.methods.editContent = async function(newContent) {
  // Save current version to history
  this.previousVersions.push({
    content: this.content,
    editedAt: new Date()
  });
  
  // Update content
  this.content = newContent;
  this.edited = true;
  
  return await this.save();
};

// Create Message model from schema
const Message = mongoose.model('Message', messageSchema);

module.exports = Message;