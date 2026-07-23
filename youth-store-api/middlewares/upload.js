// middlewares/upload.js
const multer = require("multer");
const path = require("path");

// تحديد مكان تخزين الصور واسم الملف
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/"); // الفولدر اللي لسه عاملينه
  },
  filename: function (req, file, cb) {
    // بنعمل اسم مميز لكل صورة عشان مفيش صورتين يمسحوا بعض
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname),
    );
  },
});

// فلترة الملفات عشان نقبل صور بس
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Not an image! Please upload only images."), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // الحد الأقصى للصورة 5 ميجا
});

module.exports = upload;
