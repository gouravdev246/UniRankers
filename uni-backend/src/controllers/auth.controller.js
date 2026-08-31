import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import nodemailer from 'nodemailer';
import { ENV } from '../config/env.js';
import User from '../models/User.js';
import OTP from '../models/OTP.js';
import Mentor from '../models/MentorInfo.js';

const client = new OAuth2Client(ENV.GOOGLE_CLIENT_ID);

export const registerUser = async (req, res) => {
    try {
        const { name, regID, email, role = 'student', password, otp } = req.body;
        const user = await User.findOne({
            $or: [
                { email: email },
                { regID: regID },
            ]
        });
        if (user) {
            return res.status(400).json({
                message: "User already exists"
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const otpData = await OTP.findOne({ email, otp });
        if (!otpData) {
            return res.status(400).json({
                message: "Invalid OTP"
            });
        }


        const newUser = await User.create({
            name,
            regID,
            email,
            role,
            password: hashedPassword
        });
        const token = jwt.sign({
            id: newUser._id,
            email: newUser.email
        }, ENV.JWT_SECRET);

        res.cookie('token', token, {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            partitioned: true
        });
        
        if(role == "mentor"){
            const newMentor = await Mentor.create({
                userId: newUser._id,
                
            })
        }
        return res.status(201).json({
            message: "User registered successfully",
            user: newUser
        });

    } catch (err) {
        console.log("Error", err);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid credentials"
            });
        }
        const token = jwt.sign({
            id: user._id,
            email: user.email
        }, ENV.JWT_SECRET);

        res.cookie('token', token, {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            partitioned: true
        });

        user.password = undefined;
        res.status(200).json({
            message: "User logged in successfully",
            user: user
        });

    } catch (err) {
        console.log("Error", err);
        res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

export const forgetUser = async (req, res) => {
    try {
        const { email, otp, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }
        const otpData = await OTP.findOne({ email, otp });
        if (!otpData) {
            return res.status(400).json({
                message: "Invalid OTP"
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        user.password = hashedPassword;
        await user.save();
        res.status(200).json({
            message: "Password reset successfully"
        });
    } catch (err) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const updateUser = async (req, res) => {
    try {
        const {
            name,
            regID,
            email,
            role,
            department,
            semester,
            year,
            cgpa,
            hostel,
            profileimage,
            socialprofiles,
            skills,
            interests,
            codingProfiles
        } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        user.name = name !== undefined ? name : user.name;
        user.regID = regID !== undefined ? regID : user.regID;
        user.role = role !== undefined ? role : user.role;
        user.department = department !== undefined ? department : user.department;
        user.semester = semester !== undefined ? semester : user.semester;
        user.year = year !== undefined ? year : user.year;
        user.cgpa = cgpa !== undefined ? cgpa : user.cgpa;
        user.hostel = hostel !== undefined ? hostel : user.hostel;
        user.profileimage = profileimage !== undefined ? profileimage : user.profileimage;

        if (socialprofiles !== undefined) {
            user.socialprofiles = socialprofiles;
        }
        if (skills !== undefined) {
            user.skills = skills;
        }
        if (interests !== undefined) {
            user.interests = interests;
        }

        if (codingProfiles !== undefined) {
            if (!user.codingProfiles) {
                user.codingProfiles = {};
            }
            user.codingProfiles = {
                leetcode: {
                    username: codingProfiles.leetcode?.username !== undefined ? codingProfiles.leetcode.username : (user.codingProfiles.leetcode?.username || ""),
                    solvedCount: user.codingProfiles.leetcode?.solvedCount || 0
                },
                hackerrank: {
                    username: codingProfiles.hackerrank?.username !== undefined ? codingProfiles.hackerrank.username : (user.codingProfiles.hackerrank?.username || ""),
                    solvedCount: user.codingProfiles.hackerrank?.solvedCount || 0
                },
                github: {
                    username: codingProfiles.github?.username !== undefined ? codingProfiles.github.username : (user.codingProfiles.github?.username || ""),
                    accessToken: user.codingProfiles.github?.accessToken || undefined,
                    totalCommits: codingProfiles.github?.totalCommits !== undefined ? codingProfiles.github.totalCommits : (user.codingProfiles.github?.totalCommits || 0),
                    totalRepos: codingProfiles.github?.totalRepos !== undefined ? codingProfiles.github.totalRepos : (user.codingProfiles.github?.totalRepos || 0),
                    repositories: codingProfiles.github?.repositories !== undefined ? codingProfiles.github.repositories : (user.codingProfiles.github?.repositories || []),
                    connectedAt: codingProfiles.github?.connectedAt !== undefined ? codingProfiles.github.connectedAt : (user.codingProfiles.github?.connectedAt || null)
                }
            };
        }

        await user.save();
        res.status(200).json({
            message: "User updated successfully",
            user
        });
    } catch (err) {
        console.error("updateUser error:", err);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const googleLogin = async (req, res) => {
    const { token } = req.body;
    if (!token) {
        return res.status(400).json({ message: "Token is required" });
    }

    try {
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        const { email, name, picture, sub: googleId } = payload;

        let isNewUser = false;
        let user = await User.findOne({ email });
        if (!user) {
            isNewUser = true;
            user = await User.create({
                name,
                email,
                profileimage: picture,
                role: 'student',
                regID: `G-${googleId.substring(0, 8)}`,
            });
        }

        const appToken = jwt.sign(
            { id: user._id, email: user.email },
            ENV.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.cookie('token', appToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            partitioned: true
        });

        return res.status(200).json({
            message: "Google login successful",
            isNewUser,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileimage: user.profileimage,
                regID: user.regID
            }
        });

    } catch (error) {
        console.error("Google Auth Error:", error);
        return res.status(401).json({ message: "Invalid Google token" });
    }
};

export const otpGenerator = async (req, res) => {
    const { email } = req.body;
    try {
        const otp = Math.floor(100000 + Math.random() * 900000);
        await OTP.create({ email, otp });

        const emailUser = ENV.EMAIL_USER?.trim();
        const emailPass = ENV.EMAIL_PASS?.trim();

        if (!emailUser || !emailPass) {
            throw new Error("Email configuration missing in .env");
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: emailUser,
                pass: emailPass
            }
        });

        await transporter.sendMail({
            from: emailUser,
            to: email,
            subject: 'UniRankers - Your OTP Verification Code',
            html: `
                <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #fef5f0; padding: 40px 20px; text-align: center; color: #1e293b;">
                    <div style="max-width: 500px; margin: 0 auto; background-color: #ffffff; border: 1px solid #f0ebe8; border-radius: 16px; padding: 32px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.02); text-align: left;">
                        <div style="font-size: 24px; font-weight: 800; color: #ef4444; margin-bottom: 24px; text-align: center;">
                            🎓 UniRankers
                        </div>
                        <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0; margin-bottom: 12px;">Verify your email address</h2>
                        <p style="font-size: 14.5px; color: #475569; line-height: 1.6; margin-bottom: 24px;">
                            Thank you for signing up for UniRankers! To complete your registration and verify your email, please use the following One-Time Password (OTP):
                        </p>
                        <div style="background-color: #fef5f0; border-radius: 12px; padding: 18px; text-align: center; font-size: 32px; font-weight: 800; color: #ef4444; letter-spacing: 6px; font-family: monospace; margin-bottom: 24px; border: 1px dashed #f87171;">
                            ${otp}
                        </div>
                        <p style="font-size: 13px; color: #94a3b8; line-height: 1.5; margin-bottom: 0;">
                            This verification code is valid for 5 minutes. If you did not request this code, you can safely ignore this email.
                        </p>
                    </div>
                    <div style="margin-top: 24px; font-size: 12px; color: #94a3b8;">
                        © 2026 UniRankers • Lovely Professional University
                    </div>
                </div>
            `
        });

        res.status(200).json({ message: 'OTP sent successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Error sending OTP', error: err.message });
    }
};

export const logoutUser = (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        partitioned: true
    });
    return res.status(200).json({ message: "Logged out successfully" });
};
