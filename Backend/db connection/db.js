import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Connects to the MongoDB database specified in the .env file.
 * This function enforces a strict connection to persistent storage (local or Atlas)
 * and will terminate the process if a connection cannot be established.
 */
const connectDB = async () => {
    try {
        const uri = process.env.MONGO_URI;

        if (!uri) {
            console.error('❌ CRITICAL ERROR: MONGO_URI is not defined in the .env file.');
            console.log('💡 Tip: Add MONGO_URI=mongodb://localhost:27017/YourDatabaseName to Backend/.env');
            process.exit(1);
        }

        console.log('⏳ Connecting to MongoDB...');
        
        const options = {
            serverSelectionTimeoutMS: 5000, // Wait 5 seconds before failing
        };

        const conn = await mongoose.connect(uri, options);

        console.log('---');
        console.log(`✅ MongoDB Connected Successfully!`);
        console.log(`📡 Host: ${conn.connection.host}`);
        console.log(`🗃️  Database: ${conn.connection.name}`);
        console.log('---');

    } catch (error) {
        console.error('❌ DATABASE CONNECTION FAILED');
        console.error(`📝 Detail: ${error.message}`);
        
        console.log('\n--- TROUBLESHOOTING ---');
        console.log('1. Is your local MongoDB service running? (Run: net start MongoDB)');
        console.log('2. Is your IP address whitelisted in MongoDB Atlas?');
        console.log('3. Is your firewall blocking port 27017?');
        console.log('4. Does your MONGO_URI contain the correct username/password?');
        console.log('------------------------\n');

        // Exit process with failure
        process.exit(1);
    }
};

export default connectDB;
