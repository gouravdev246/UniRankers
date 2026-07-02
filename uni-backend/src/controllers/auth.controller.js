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
        // const otpData = await OTP.findOne({ email, otp });
        // if (!otpData) {
        //     return res.status(400).json({
        //         message: "Invalid OTP"
        //     });
        // }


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
        const { name, regID, email, role, department, semester, cgpa, hostel, profileimage, socialprofile } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }
        user.name = name || user.name;
        user.regID = regID || user.regID;
        user.role = role || user.role;
        user.department = department || user.department;
        user.semester = semester || user.semester;
        user.cgpa = cgpa || user.cgpa;
        user.hostel = hostel || user.hostel;
        user.profileimage = profileimage || user.profileimage;
        if (socialprofile) {
            user.socialprofiles = [...user.socialprofiles, socialprofile];
        }
        await user.save();
        res.status(200).json({
            message: "User updated successfully",
            user
        });
    } catch (err) {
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

        let user = await User.findOne({ email });
        if (!user) {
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
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileimage: user.profileimage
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
            html: `<h1>Your OTP is: ${otp}</h1>`
        });

        res.status(200).json({ message: 'OTP sent successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Error sending OTP', error: err.message });
    }
};
