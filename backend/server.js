import express from 'express';
import cors from 'cors';
import http from 'http';
import { connectDB } from './config/db.js';
import router from './routes/auth.routes.js';


const app = express();
const PORT = process.env.PORT || 8000;

// Database Connection
connectDB();



// Middlewares
app.use(cors());
app.use(express.json( ));

 
// Routes 
app.use('/api/auth', router);

app.get('/', (req, res) => {
    res.send('API is running...');
});

// Start the server
const server = http.createServer(app);

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});


