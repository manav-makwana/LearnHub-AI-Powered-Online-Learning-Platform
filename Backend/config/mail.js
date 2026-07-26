import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

// nodemailer library config
export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,     
    pass: process.env.PASSWORD,   
  },
});