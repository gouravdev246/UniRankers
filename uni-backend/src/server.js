import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';

connectDB();

app.listen(5001, () => {
    console.log('Server Start : http://localhost:5001');
});