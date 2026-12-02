import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export const connectDB = async () => {

   if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is not configured');
    }

    await mongoose.connect(process.env.MONGO_URI, {
        dbName: 'real-estate',
    });  
    console.log('DB connected');
        // await mongoose.connect("mongodb+srv://usmanweblume_db_user:cHv78bpHcZU1N7Yk@cluster0.uq3p00g.mongodb.net/real-estate").then(()=>{
        //     console.log("MongoDB connected successfully");
        // });
    
};
