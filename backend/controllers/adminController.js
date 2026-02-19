import validator from "validator";
import bcrypt from "bcrypt";
import { v2 as cloudinary } from "cloudinary";
import doctorModel from "../models/doctorModel.js";
import jwt from "jsonwebtoken"

const addDoctor = async (req, res) => {
    try {
        const { name, email, password, speciality, degree, experience, about, fee, address } = req.body;
        const imageFile = req.file;

        // Check for missing data
        if (!name || !email || !password || !speciality || !degree || !experience || !about || !fee || !address) {
            return res.json({ success: false, message: "Missing Details!" });
        }

        // Validate email
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please Enter a valid Email!" });
        }

        // Validate password length
        if (password.length < 8) {
            return res.json({ success: false, message: "Please Enter a strong password!" });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPw = await bcrypt.hash(password, salt);

        // Upload image to Cloudinary
        const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: "image" });
        const imageurl = imageUpload.secure_url;

        // Prepare doctor data
        const doctordata = {
            name,
            email,
            image: imageurl,
            password: hashedPw,
            speciality,
            degree,
            experience,
            about,
            fee,
            address: typeof address === "string" ? address : JSON.parse(address),
            date: Date.now()
        };

        // Save doctor to DB
        const newDoctor = new doctorModel(doctordata);
        await newDoctor.save();

        res.json({ success: true, message: "Doctor Added" });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API for admin Login

const loginAdmin = async (req, res) => {

    try {

        const {email, password} = req.body;

        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            
            const token = jwt.sign(email+password, process.env.JWT_SECRET)
            res.json({success:true, token})

        } else {
            res.json({success: false, message: "Invalid Credentials!" });
        }
        
    } catch (error) {

        console.error(error);
        res.json({ success: false, message: error.message });
        
    }

}

//  API to get all doctors list for admin panel


const allDoctors = async (req, res) => {

    try {

        const doctors = await doctorModel.find({}).select('-password') // select function will exclude password property from being added.

        res.json({success: true, doctors})

        
    } catch (error) {

        console.error(error);
        res.json({ success: false, message: error.message });
        
    }

}



export { addDoctor, loginAdmin, allDoctors};
