import mongoose from 'mongoose';

export const validateMongoUri = (mongoUri) => {
  if (!mongoUri || typeof mongoUri !== 'string') {
    return {
      valid: false,
      reason: 'MONGODB_URI is missing'
    };
  }

  if (!mongoUri.startsWith('mongodb://') && !mongoUri.startsWith('mongodb+srv://')) {
    return {
      valid: false,
      reason: 'MONGODB_URI must start with mongodb:// or mongodb+srv://'
    };
  }

  return {
    valid: true,
    reason: null
  };
};

const classifyMongoError = (error) => {
  const message = error?.message || 'Unknown MongoDB error';

  if (message.includes('querySrv')) {
    return 'MongoDB DNS/SRV lookup failed';
  }

  if (message.includes('ENOTFOUND')) {
    return 'MongoDB host not found';
  }

  if (message.includes('ECONNREFUSED')) {
    return 'MongoDB connection refused';
  }

  if (message.includes('authentication failed')) {
    return 'MongoDB authentication failed';
  }

  return message;
};

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI || '';
  const validation = validateMongoUri(mongoUri);

  if (!validation.valid) {
    console.warn(`MongoDB connection failed, switching to mock mode: ${validation.reason}`);
    return {
      connected: false,
      mode: 'mock',
      reason: validation.reason
    };
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      socketTimeoutMS: 10000,
      maxPoolSize: 10
    });

    console.log('MongoDB connected successfully');
    return {
      connected: true,
      mode: 'database',
      connection: mongoose.connection
    };
  } catch (error) {
    const reason = classifyMongoError(error);
    console.warn(`MongoDB connection failed, switching to mock mode: ${reason}`);
    return {
      connected: false,
      mode: 'mock',
      reason
    };
  }
};

export default connectDB;
