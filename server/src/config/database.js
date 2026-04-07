import mongoose from 'mongoose';

// Global plugin: adds _isStub field to all schemas for demo data cleanup
mongoose.plugin((schema) => {
  schema.add({ _isStub: { type: Boolean, default: false, select: false } });
});

const connectDB = async () => {
  try {
    // Remove deprecated options (useNewUrlParser, useUnifiedTopology)
    // They have no effect since MongoDB Node.js Driver v4.0.0
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongodb:27017/epitech_school');

    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
