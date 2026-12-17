import mongoose from "mongoose";
import Post from "../models/post.model.js";
import  {Redis} from "ioredis"


const redis = new Redis({
  host:"127.0.0.1",
  port:6379
});

redis.once("connect",()=>{
  console.log("Connected to redis")
})


// POST /api/post
// Protected: Create a post

export const createPost = async (req, res) => {
    try {
        const { caption } = req.body;

        if (!caption || !caption.trim()) {
            return res.status(400).json({
                message: "Caption is required"
            });
        }

        const post = await Post.create({
            user: req.userId,
            caption
        });

        return res.status(201).json({
            message: "Post created successfully",
            post
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// GET /api/post/:postId/details
// Public: Get post details

export const getPostDetails = async (req, res) => {
    try {
        const { postId } = req.params;


        // Validate MongoDB ObjectId
        if (!mongoose.isValidObjectId(postId)) {
            return res.status(400).json({
                message: "Invalid post ID"
            });
        }

        // find through redis
        const cachePost = await redis.get(`post:${postId}`);

        if(cachePost){
          return res.status(200).json({
            message: "Post details fetched successfully",
            post: JSON.parse(cachePost)
        });
        }

        const post = await Post.findById(postId)
            .populate("user", "name email")
            .lean();

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        await redis.set(`post:${postId}`,
          JSON.stringify(post),
            "EX",
            300     //EX: 300 means the cached post expires after 5 minutes.
          );

        return res.status(200).json({
            message: "Post details fetched successfully",
            post
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
