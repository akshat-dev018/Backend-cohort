
import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "../src/models/product.model.js";

dotenv.config();

const products = [
  {
    title: "Wireless Mouse",
    description: "Ergonomic wireless mouse with adjustable DPI.",
    price: {
      amount: 799,
      currency: "INR"
    }
  },
  {
    title: "Mechanical Keyboard",
    description: "RGB mechanical keyboard with blue switches.",
    price: {
      amount: 2499,
      currency: "INR"
    }
  },
  {
    title: "Bluetooth Headphones",
    description: "Over-ear headphones with noise cancellation.",
    price: {
      amount: 3499,
      currency: "INR"
    }
  },
  {
    title: "Cotton T-Shirt",
    description: "Comfortable regular-fit cotton T-shirt.",
    price: {
      amount: 599,
      currency: "INR"
    }
  },
  {
    title: "Denim Jeans",
    description: "Classic slim-fit blue denim jeans.",
    price: {
      amount: 1499,
      currency: "INR"
    }
  },
  {
    title: "Running Shoes",
    description: "Lightweight running shoes.",
    price: {
      amount: 2999,
      currency: "INR"
    }
  },
  {
    title: "Smart Watch",
    description: "Smartwatch with fitness tracking.",
    price: {
      amount: 4999,
      currency: "INR"
    }
  },
  {
    title: "Laptop Backpack",
    description: "Water-resistant laptop backpack.",
    price: {
      amount: 1299,
      currency: "INR"
    }
  },
  {
    title: "Water Bottle",
    description: "Stainless steel insulated water bottle.",
    price: {
      amount: 499,
      currency: "INR"
    }
  },
  {
    title: "Desk Lamp",
    description: "LED desk lamp with adjustable brightness.",
    price: {
      amount: 999,
      currency: "INR"
    }
  }
];

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    await Product.deleteMany({});

    const result = await Product.insertMany(products);

    console.log(`${result.length} products inserted successfully`);
  } catch (error) {
    console.error("Seeding error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
};

seedProducts();
