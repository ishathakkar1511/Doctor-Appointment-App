import validator from 'validator'
import bcrypt from 'bcrypt'
import userModel from '../models/usermodel.js'
import jwt from "jsonwebtoken"
import { v2 as cloudinary } from "cloudinary";
import doctorModel from '../models/doctorModel.js';
import appointmentModel from '../models/appoinmentModel.js';

// API to register User  
const registerUser = async (req, res) => {
    try {
        const {name, email, password} = req.body
        
        // IF details are not filled
        if (!name || !password || !email) {
            return res.json({success: false, message: 'Missing Details!'}) // Fixed: should be false
        }

        // validating email format
        if (!validator.isEmail(email)) {
            return res.json({success: false, message: 'Enter a valid Email'}) // Fixed: should be false
        }

        // validating a strong password
        if (password.length < 8) {
            return res.json({success: false, message: 'Enter a Strong Password'}) // Fixed: should be false
        }

        // Check if user already exists
        const existingUser = await userModel.findOne({email});
        if (existingUser) {
            return res.json({success: false, message: 'User already exists'});
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
                
        const userdata = {
            name,
            email,
            password: hashedPassword
        };

        // Save user to DB
        const newUser = new userModel(userdata);
        const user = await newUser.save();

        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET)
                
        res.json({ success: true, token});

    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}

// API for User Login
const loginUser = async (req, res) => {
    try {
        const {email, password} = req.body;
        const user = await userModel.findOne({email}) // user detail

        if (!user) {
           return res.json({success: false, message: "User Does not exist!" });
        }

        const isMatch = await bcrypt.compare(password, user.password) // first: coming from frontend(body) second: saved as hashed pw in db

        if (isMatch) {
            const token = jwt.sign({id: user._id}, process.env.JWT_SECRET)
            res.json({success: true, token})
        } else {
            res.json({success: false, message: "Invalid Credentials!" });        
        }
            
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}

// API to get user profile data

const getProfile = async (req, res) => {
    try {
        const { userId } = req
        const userData = await userModel.findById(userId).select('-password')
        res.json({success: true, userData})
            
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}

// API to update user profile

const updateProfile = async (req, res) => {
    try {

        const { userId } = req
        const { name, phone, address, dob, gender } = req.body
        
        const imageFile = req.file

        if (!name || !phone || !dob || !gender) {
            return res.json({success: false, message: "Data misssing"})
        }

        await userModel.findByIdAndUpdate(userId, {name, phone, address: JSON.parse(address), dob, gender})

        if (imageFile) {

            // upload image to cloudinary

            const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: "image" });
            const imageURL = imageUpload.secure_url; // contains cloudianry imageurl

            await userModel.findByIdAndUpdate(userId, {image: imageURL})

        }

        res.json({success: true, message: "Profile Updated!"})
            
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
}


// API to book appointment
const bookAppointment = async (req, res) => {
    
    try {

        const { userId } = req
        const { docId, slotDate, slotTime } = req.body;

        // Find doctor by ID and exclude password
        const docData = await doctorModel.findById(docId).select('-password');

        if (!docData.available) {
            return res.json({ success: false, message: 'Doctor not available' });
        }

        let slots_booked = docData.slots_booked;

        // checking for slot availability
        if (slots_booked[slotDate]) {
            if (slots_booked[slotDate].includes(slotTime)) {
                return res.json({ success: false, message: 'Slot not available' });
            } else {
                slots_booked[slotDate].push(slotTime);
            }
        } else {
            slots_booked[slotDate] = [];
            slots_booked[slotDate].push(slotTime);
        }

        // Find user by ID and exclude password
        const userData = await userModel.findById(userId).select('-password');

        // Remove slots_booked from docData to avoid redundancy
        delete docData.slots_booked;

        // Prepare appointment data
        const appointmentData = {
            userId,
            docId,
            userData,
            docData,
            amount: docData.fee,
            slotTime,
            slotDate,
            date: Date.now()
        };

        // Create and save the new appointment
        const newAppointment = new appointmentModel(appointmentData);
        await newAppointment.save();

        // Save updated slots data in doctor record
        await doctorModel.findByIdAndUpdate(docId, { slots_booked });

        return res.json({ success: true, message: 'Appointment Booked' });
        
    } catch (error) {
        console.log(error);
        return res.json({ success: false, message: error.message });
    }
};



export {registerUser, loginUser, getProfile, updateProfile, bookAppointment};