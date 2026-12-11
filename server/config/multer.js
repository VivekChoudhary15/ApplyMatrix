import multer from "multer";

const storage = multer.diskStorage({});

// Limit uploads (logos and resumes) to 5 MB
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

export default upload;
