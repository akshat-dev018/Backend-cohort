
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import User from "../src/models/user.model.js";
import bcrypt from "bcryptjs";

const seedUsers = async () => {
    try {
        await connectDB();

        const password = await bcrypt.hash("password123", 12);

        const users = Array.from({ length: 100 }, (_, i) => ({
            name: `User ${i + 1}`,
            email: `user${i + 1}@example.com`,
            password
        }));

        const result = await User.insertMany(users, {
            ordered: false
        });

        console.log(`${result.length} users created`);

    } catch (error) {
        console.error("User seeding failed:", error.message);

    } finally {
        await mongoose.disconnect();
    }
};

seedUsers();
