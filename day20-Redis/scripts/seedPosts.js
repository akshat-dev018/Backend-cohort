
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import User from "../src/models/user.model.js";
import Post from "../src/models/post.model.js";

const TOTAL_POSTS = Number(process.argv[2] ?? 1_000_000);
const BATCH_SIZE = 5000;

const captions = [
    "Learning backend development with Node.js",
    "Building scalable applications using MongoDB",
    "Today I learned about database indexing",
    "Working on an exciting new project",
    "Consistency is the key to success",
    "Exploring system design and distributed systems",
    "Practicing DSA every day",
    "Building something amazing with JavaScript",
    "Understanding how APIs work",
    "Another day of learning and coding"
];

const generateRandomDate = () => {
    const now = Date.now();
    const oneYear = 365 * 24 * 60 * 60 * 1000;

    return new Date(
        now - Math.floor(Math.random() * oneYear)
    );
};

const seedPosts = async () => {
    try {
        if (!Number.isSafeInteger(TOTAL_POSTS) || TOTAL_POSTS < 1) {
            throw new Error("Invalid number of posts");
        }

        await connectDB();

        // Fetch existing user IDs
        const users = await User.find()
            .select("_id")
            .lean();

        if (users.length === 0) {
            throw new Error(
                "No users found. Create users before seeding posts."
            );
        }

        const userIds = users.map(user => user._id);

        console.log(`Found ${userIds.length} users`);

        // Ensure model indexes are ready
        await Post.init();

        let insertedCount = 0;

        for (
            let start = 0;
            start < TOTAL_POSTS;
            start += BATCH_SIZE
        ) {
            const currentBatchSize = Math.min(
                BATCH_SIZE,
                TOTAL_POSTS - start
            );

            const batch = [];

            for (let i = 0; i < currentBatchSize; i++) {

                const randomUser =
                    userIds[
                        Math.floor(Math.random() * userIds.length)
                    ];

                const randomCaption =
                    captions[
                        Math.floor(Math.random() * captions.length)
                    ];

                const createdAt = generateRandomDate();

                batch.push({
                    user: randomUser,
                    caption: randomCaption,
                    likes: Math.floor(Math.random() * 10000),
                    createdAt,
                    updatedAt: createdAt
                });
            }

            // Insert entire batch into MongoDB
            const result = await Post.collection.insertMany(
                batch,
                { ordered: true }
            );

            insertedCount += result.insertedCount;

            console.log(
                `Inserted ${insertedCount} / ${TOTAL_POSTS} posts`
            );
        }

        console.log("================================");
        console.log("Post seeding completed!");
        console.log(`Total posts inserted: ${insertedCount}`);
        console.log("================================");

    } catch (error) {
        console.error("Seeding failed:", error);

        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

seedPosts();
