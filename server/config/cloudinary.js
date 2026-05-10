const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const mutler = require('multer');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})

const storage = new CloudinaryStorage({
    cloudinary:cloudinary,
    params:{
        folder:'event_banner',
        allowed_formats: ['jpg', 'png', 'jpeg']

    }

});

const upload= mutler({storage:storage});

module.exports = upload;