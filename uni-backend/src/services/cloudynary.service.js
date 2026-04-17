import { v2 as cloudinary } from 'cloudinary'
import fs from 'fs'
import { ENV } from '../config/env.js'

cloudinary.config({ 
  cloud_name: ENV.CLOUDINARY_CLOUD_NAME, 
  api_key: ENV.CLOUDINARY_API_KEY, 
  api_secret: ENV.CLOUDINARY_API_SECRET
});

const uploadOnCloudinary = async (localFilePath) =>{
    try{
        if(!localFilePath) return null 

        const result = await cloudinary.uploader.upload(localFilePath , {
            resource_type : "auto",
            allowed_formats: ["jpg", "png", "jpeg", "webp", "heic", "heif"],
        })
        
        // Remove locally saved temp file after successful upload
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath)
        }
        
        console.log("File Upload Successful and local file cleaned up");
        return result
    } catch(error){
        console.error("Cloudinary Upload Error:", error);
        // Remove local file if upload failed
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath)
        }
        return null;
    }
}

export {uploadOnCloudinary}


