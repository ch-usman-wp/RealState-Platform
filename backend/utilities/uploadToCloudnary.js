
import cloudinary from '../config/cloudinary.js';
import streamifier from 'streamifier';

export const uploadToCloudnary = async (fileBuffer) => {
    if (!Buffer.isBuffer(fileBuffer)) {
        throw new TypeError('uploadToCloudnary expects a file Buffer');
    }

    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            { resource_type: 'auto' },
            (error, result) => {
                if (error) {
                    reject(error);
                    return;
                }

                if (!result?.secure_url) {
                    reject(new Error('Cloudinary upload did not return a secure URL'));
                    return;
                }

                resolve(result.secure_url);
            },
        );

        streamifier.createReadStream(fileBuffer).pipe(uploadStream);
    });
};