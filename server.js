import express from "express"; //backend framework - node js
import fs from "fs"; // file system module - reads index file
import path from "path"; // path module - handles file paths
import { fileURLToPath } from "url"; // to work with ES modules and get __dirname safe handling
import { createServer as createViteServer } from "vite"; // import vite server creation function
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 🛒 GENERATE 100 PRODUCTS
const categories = ["Electronics", "Fashion", "Home", "Sports", "Beauty", "Books", "Toys", "Food", "Health", "Garden"];
const productNames = {
    Electronics: ["Wireless Headphones", "Smart Watch", "Bluetooth Speaker", "Laptop Stand", "USB Hub", "Phone Case", "Power Bank", "LED Monitor", "Keyboard", "Mouse"],
    Fashion: ["Denim Jacket", "Sneakers", "Sunglasses", "Leather Belt", "Cotton T-Shirt", "Wool Sweater", "Baseball Cap", "Silk Scarf", "Canvas Bag", "Watch"],
    Home: ["Table Lamp", "Throw Pillow", "Wall Clock", "Plant Pot", "Picture Frame", "Candle Set", "Door Mat", "Storage Box", "Mirror", "Vase"],
    Sports: ["Yoga Mat", "Dumbbell Set", "Jump Rope", "Resistance Bands", "Water Bottle", "Gym Bag", "Running Shoes", "Fitness Tracker", "Tennis Racket", "Basketball"],
    Beauty: ["Face Cream", "Lipstick Set", "Perfume", "Hair Dryer", "Makeup Brush", "Face Mask", "Nail Polish", "Shampoo", "Body Lotion", "Eye Shadow"],
    Books: ["Mystery Novel", "Cook Book", "Science Fiction", "Biography", "Self Help", "Art Book", "History Book", "Poetry Collection", "Travel Guide", "Comic Book"],
    Toys: ["Building Blocks", "Puzzle Set", "Action Figure", "Board Game", "Stuffed Animal", "Remote Car", "Doll House", "Magic Kit", "Train Set", "Art Kit"],
    Food: ["Chocolate Box", "Coffee Beans", "Tea Collection", "Olive Oil", "Honey Jar", "Spice Set", "Pasta Pack", "Cookie Tin", "Snack Box", "Jam Set"],
    Health: ["Vitamin Pack", "First Aid Kit", "Essential Oil", "Sleep Mask", "Massage Ball", "Pill Organizer", "Thermometer", "Hand Sanitizer", "Face Shield", "Heating Pad"],
    Garden: ["Plant Seeds", "Garden Tools", "Flower Pot", "Watering Can", "Garden Gloves", "Bird Feeder", "Solar Light", "Fence Panel", "Compost Bin", "Lawn Chair"]
};

const productImages = ["📱", "👟", "🏠", "⚽", "💄", "📚", "🧸", "🍫", "💊", "🌱"];

const products = [];
for (let i = 0; i < 100; i++) {
    const categoryIndex = Math.floor(i / 10);
    const category = categories[categoryIndex];
    const productIndex = i % 10;
    products.push({
        id: i + 1,
        name: productNames[category][productIndex],
        category: category,
        price: Math.floor(Math.random() * 200) + 20,
        originalPrice: Math.floor(Math.random() * 100) + 200,
        rating: (Math.random() * 2 + 3).toFixed(1),
        reviews: Math.floor(Math.random() * 500) + 10,
        image: productImages[categoryIndex],
        inStock: Math.random() > 0.1,
        description: `High quality ${productNames[category][productIndex].toLowerCase()} from our ${category.toLowerCase()} collection.`
    });
}

// 📦 ORDERS DATABASE (in-memory)
let orders = [];
let orderIdCounter = 1000;

async function startServer() {
    const app = express()
    app.use(express.json());

    const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "custom",
    });

    app.use(vite.middlewares);

    // 🔐 LOGIN API
    app.post("/api/login", (req, res) => {
        const { username, password } = req.body
        if (username === "admin" && password === "1234") {
            return res.json({ success: true, message: "Login successful", user: { name: "Admin User", email: "admin@myshop.com" } });
        }
        res.status(401).json({ success: false, message: "Invalid credentials" });
    })

    // 🛒 GET PRODUCTS (paginated - 10 per page)
    app.get("/api/products", (req, res) => {
        const page = parseInt(req.query.page) || 1;
        const limit = 10;
        const start = (page - 1) * limit;
        const end = start + limit;
        
        const paginatedProducts = products.slice(start, end);
        res.json({
            products: paginatedProducts,
            currentPage: page,
            totalPages: Math.ceil(products.length / limit),
            totalProducts: products.length
        });
    })

    // 🛒 GET SINGLE PRODUCT
    app.get("/api/products/:id", (req, res) => {
        const product = products.find(p => p.id === parseInt(req.params.id));
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ error: "Product not found" });
        }
    })

    // 💳 CREATE ORDER
    app.post("/api/orders", (req, res) => {
        const { items, paymentMethod, shippingAddress, totalAmount } = req.body;
        const order = {
            id: ++orderIdCounter,
            items,
            paymentMethod,
            shippingAddress,
            totalAmount,
            status: "confirmed",
            statusHistory: [
                { status: "confirmed", date: new Date().toISOString(), message: "Order confirmed" }
            ],
            createdAt: new Date().toISOString(),
            estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()
        };
        orders.push(order);
        res.json({ success: true, order });
    })

    // 📦 GET ORDER BY ID (for tracking)
    app.get("/api/orders/:id", (req, res) => {
        const order = orders.find(o => o.id === parseInt(req.params.id));
        if (order) {
            res.json(order);
        } else {
            res.status(404).json({ error: "Order not found" });
        }
    })

    // 📦 GET ALL ORDERS
    app.get("/api/orders", (req, res) => {
        res.json(orders);
    })

    // 📦 UPDATE ORDER STATUS (simulate tracking updates)
    app.patch("/api/orders/:id/status", (req, res) => {
        const order = orders.find(o => o.id === parseInt(req.params.id));
        if (order) {
            const { status, message } = req.body;
            order.status = status;
            order.statusHistory.push({ status, date: new Date().toISOString(), message });
            res.json(order);
        } else {
            res.status(404).json({ error: "Order not found" });
        }
    })

    // Serve React app
    app.get(/^(?!\/api).*/, async (req, res) => {
        let html = fs.readFileSync(path.resolve(__dirname, "index.html"), "utf-8")
        html = await vite.transformIndexHtml(req.url, html)
        res.setHeader("Content-Type", "text/html")
        res.end(html)
    })

    app.listen(3000, () => {
        console.log("🚀 Server is running on http://localhost:3000");
    });
}
startServer();
