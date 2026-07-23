const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

// 1. الاتصال بقاعدة البيانات
const connectDB = require("./config/database.config");

// 2. استدعاء جميع الـ Routes (مرة واحدة فقط)
const productRoutes = require("./routes/product.route");
const categoryRoutes = require("./routes/category.route");
const cartRoutes = require("./routes/cart.route");
const userRoutes = require("./routes/user.route");
const orderRoutes = require("./routes/order.route");

// 3. إعدادات البيئة وتفعيل قاعدة البيانات
dotenv.config();
connectDB();

const app = express();

// 4. الـ Middlewares الأساسية (الترتيب هنا هام جداً!)

// أ) إعدادات CORS (يجب أن تكون في البداية لتسمح لـ Angular بالاتصال بشكل صحيح)
app.use(
  cors({
    origin: "http://localhost:4200",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ب) قراءة بيانات الـ Request Body بترميز JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ج) تسجيل الـ Logs في بيئة التطوير
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// د) جعل فولدر الـ uploads عام لعرض صور المنتجات في Angular
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// 5. تسجيل الـ API Routes
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auth", userRoutes); // مسار المصادقة وتسجيل الدخول
app.use("/api/users", userRoutes); // مسار إدارة المستخدمين للداشبورد

// Root Route للتأكد من عمل السيرفر
app.get("/", (req, res) => {
  res.send("Youth Store API is running successfully!");
});

// 6. تشغيل السيرفر
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(
    `🚀 Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`,
  );
});
