import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
    generateAccessToken,
    generateRefreshToken,
    hashToken
} from "../utils/token.js";


// Cookie configuration
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/api/auth"
};


// SIGNUP
export const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name,
            email: email.trim().toLowerCase(),
            password: hashedPassword
        });

        return res.status(201).json({
            message: "Signup successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        return res.status(500).json({
            message: error.message
        });
    }
};


// LOGIN
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate both tokens
        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        // Store only the hashed refresh token
        user.refreshTokenHash = hashToken(refreshToken);

        await user.save();

        // Refresh token goes into HTTP-only cookie
        res.cookie("refreshToken", refreshToken, cookieOptions);

        return res.status(200).json({
            message: "Login successful",
            accessToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// REFRESH ACCESS TOKEN
export const refreshAccessToken = async (req, res) => {
    try {
        const incomingRefreshToken = req.cookies.refreshToken;

        if (!incomingRefreshToken) {
            return res.status(401).json({
                message: "Refresh token missing. Please login again."
            });
        }

        // Verify refresh token signature and expiry
        const decoded = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        );

        const userId = decoded.userId;

        // Generate hash of incoming refresh token
        const incomingTokenHash = hashToken(incomingRefreshToken);

        // Generate a new pair of tokens
        const newAccessToken = generateAccessToken(userId);
        const newRefreshToken = generateRefreshToken(userId);

        const newTokenHash = hashToken(newRefreshToken);

        // Atomically replace old refresh token hash.
        // This also prevents two concurrent refreshes from both succeeding.
        const user = await User.findOneAndUpdate(
            {
                _id: userId,
                refreshTokenHash: incomingTokenHash
            },
            {
                $set: {
                    refreshTokenHash: newTokenHash
                }
            },
            {
                new: true
            }
        );

        if (!user) {
            return res.status(401).json({
                message: "Refresh token revoked or already used. Please login again."
            });
        }

        // Set rotated refresh token in cookie
        res.cookie("refreshToken", newRefreshToken, cookieOptions);

        return res.status(200).json({
            message: "Access token refreshed successfully",
            accessToken: newAccessToken
        });

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired refresh token"
        });
    }
};


// LOGOUT
export const logout = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (refreshToken) {
            try {
                const decoded = jwt.verify(
                    refreshToken,
                    process.env.REFRESH_TOKEN_SECRET
                );

                await User.updateOne(
                    {
                        _id: decoded.userId,
                        refreshTokenHash: hashToken(refreshToken)
                    },
                    {
                        $set: {
                            refreshTokenHash: null
                        }
                    }
                );

            } catch {
                // Invalid or expired refresh token:
                // Still clear the browser cookie.
            }
        }

        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/api/auth"
        });

        return res.status(200).json({
            message: "Logged out successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// GET PROFILE
export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.userId)
            .select("name email createdAt");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            user
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};