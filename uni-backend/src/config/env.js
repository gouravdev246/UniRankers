import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root (two levels up from src/config)
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Required environment variables
const requiredEnv = [
    'MONGODB_URI',
    'JWT_SECRET',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET' ,
    'GITHUB_TOKEN',
    'NEBIUS_API_KEY' ,
    'REDIS_URL',
    'STREAM_API_KEY'
];

// Check for missing required variables
requiredEnv.forEach((key) => {
    if (!process.env[key]) {
        console.warn(`[WARNING]: Environment variable ${key} is missing.`);
    }
});

const hasStreamSecret = process.env.STREAM_API_SECRET || process.env.STREAM_SECRET_KEY || process.env.STREAM_API_SECRECT;
if (!hasStreamSecret) {
    console.warn(`[WARNING]: Environment variable STREAM_API_SECRET is missing.`);
}

export const ENV = {
    PORT: process.env.PORT || 5001,
    NODE_ENV: process.env.NODE_ENV || 'development',
    MONGODB_URI: process.env.MONGODB_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    REDIS_URL:process.env.REDIS_URL,
    
    // Google Auth
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    
    // Email (OTP)
    EMAIL_USER: process.env.EMAIL_USER,
    EMAIL_PASS: process.env.EMAIL_PASS,
    
    // Cloudinary
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,

    GITHUB_TOKEN : process.env.GITHUB_TOKEN,
    GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID || '',
    GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET || '',
    GITHUB_CALLBACK_URL: process.env.GITHUB_CALLBACK_URL || '',
    FRONTEND_URL: process.env.FRONTEND_URL || (process.env.NODE_ENV === 'production' ? 'https://unirankers.vercel.app' : 'http://localhost:3000'),
    NEBIUS_API_KEY : process.env.NEBIUS_API_KEY,
    STREAM_API_KEY: process.env.STREAM_API_KEY,
    STREAM_API_SECRET: process.env.STREAM_API_SECRET || process.env.STREAM_SECRET_KEY || process.env.STREAM_API_SECRECT,
};