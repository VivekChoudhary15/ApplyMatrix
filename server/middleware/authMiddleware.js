import jwt from 'jsonwebtoken';
import Company from '../models/Company.js'
import { getAuth } from '@clerk/express'

// Protects recruiter (company) routes using the JWT issued at company login
export const protectCompany = async (req, res, next) => {
    const token = req.headers.token

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized, login again'
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const company = await Company.findById(decoded.id).select('-password');
        if (!company) {
            return res.status(401).json({
                success: false,
                message: 'Company not found, login again'
            })
        }

        req.company = company;
        next();
    } catch (error) {
        res.status(401).json({ success: false, message: error.message });
    }
}

// Protects job-seeker routes using Clerk.
// Returns a JSON 401 instead of redirecting, because this is an API.
export const protectUser = (req, res, next) => {
    const { userId } = getAuth(req)

    if (!userId) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized, please login'
        })
    }

    req.userId = userId
    next()
}
