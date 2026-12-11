import Company from '../models/Company.js';
import bcrypt from 'bcrypt';
import { v2 as cloudinary } from 'cloudinary';
import generateToken from '../utils/generateToken.js';
import Job from '../models/Job.js';
import JobApplication from '../models/JobApplication.js';

const APPLICATION_STATUSES = ['Pending', 'Accepted', 'Rejected'];

// Match emails case-insensitively so existing mixed-case accounts keep working
const CASE_INSENSITIVE = { locale: 'en', strength: 2 };

// Register a new company
export const registerCompany = async (req, res) => {
    const { name, password } = req.body;
    const email = req.body.email?.trim().toLowerCase();

    const imageFile = req.file;

    // Validate input
    if (!name || !email || !password || !imageFile) {
        return res.json({ success: false, message: 'Name, email, password, and company logo are required' });
    }

    if (password.length < 6) {
        return res.json({ success: false, message: 'Password must be at least 6 characters long' });
    }

    try {
        const companyExists = await Company.findOne({ email }).collation(CASE_INSENSITIVE);
        if (companyExists) {
            return res.json({ success: false, message: 'Company with this email already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const imageUpload = await cloudinary.uploader.upload(imageFile.path);

        const company = await Company.create({
            name,
            email,
            password: hashedPassword,
            image: imageUpload.secure_url
        });

        res.json({
            success: true,
            message: 'Company registered successfully',
            company: {
                _id: company._id,
                name: company.name,
                email: company.email,
                image: company.image
            },
            token: generateToken(company._id)
        });

    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// Company Login
export const loginCompany = async (req, res) => {
    const { password } = req.body;
    const email = req.body.email?.trim();

    if (!email || !password) {
        return res.json({ success: false, message: 'Email and password are required' });
    }

    try {
        const company = await Company.findOne({ email }).collation(CASE_INSENSITIVE);

        if (company && await bcrypt.compare(password, company.password)) {
            res.json({
                success: true,
                message: 'Login successful',
                company: {
                    _id: company._id,
                    name: company.name,
                    email: company.email,
                    image: company.image
                },
                token: generateToken(company._id)
            });
        } else {
            res.json({
                success: false,
                message: 'Invalid email or password'
            })
        }

    } catch (error) {
        res.json({
            success: false,
            message: error.message
        })
    }
};

// Get company data
export const getCompanyData = async (req, res) => {
    res.json({
        success: true,
        company: req.company
    });
};

// Post a new Job
export const postJob = async (req, res) => {
    const { title, description, location, salary, level, category } = req.body;

    const companyId = req.company._id;

    if (!title || !description || !location || !level || !category) {
        return res.json({ success: false, message: 'All job fields are required' });
    }

    const salaryNumber = Number(salary);
    if (!Number.isFinite(salaryNumber) || salaryNumber < 0) {
        return res.json({ success: false, message: 'Salary must be a positive number' });
    }

    try {
        const newJob = await Job.create({
            title,
            description,
            location,
            salary: salaryNumber,
            companyId,
            date: Date.now(),
            visible: true,
            level,
            category
        })

        res.json({
            success: true,
            message: 'Job posted successfully',
            job: newJob
        })
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        })
    }
};

// Get company job applicants
export const getJobApplicants = async (req, res) => {
    try {
        const companyId = req.company._id;

        const applications = await JobApplication.find({ companyId })
            .populate('userId', 'name image resume')
            .populate('jobId', 'title location category level salary')
            .sort({ date: -1 })
            .exec();

        res.json({
            success: true,
            // skip applications whose job or user has since been deleted
            applications: applications.filter(app => app.jobId && app.userId)
        });
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        })
    }
};

// Get company posted jobs
export const getCompanyJobs = async (req, res) => {
    try {
        const companyId = req.company._id;

        // Find jobs posted by the company
        const jobs = await Job.find({ companyId }).sort({ date: -1 })

        // Count applicants for every job
        const jobsData = await Promise.all(jobs.map(async (job) => {
            const applicants = await JobApplication.countDocuments({ jobId: job._id });

            return { ...job.toObject(), applicants };
        }));

        res.json({
            success: true,
            jobsData
        });

    } catch (error) {
        res.json({
            success: false,
            message: error.message
        })
    }
};

// Change job application status
export const changeJobApplicationStatus = async (req, res) => {
    try {
        const { id, status } = req.body;

        if (!APPLICATION_STATUSES.includes(status)) {
            return res.json({ success: false, message: 'Invalid status' });
        }

        const application = await JobApplication.findOneAndUpdate(
            { _id: id, companyId: req.company._id },
            { status },
            { new: true }
        );

        if (!application) {
            return res.json({ success: false, message: 'Application not found' });
        }

        res.json({
            success: true,
            message: `Application ${status.toLowerCase()}`
        });
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        })
    }
};

// Change job visibility
export const changeJobVisibility = async (req, res) => {
    try {
        const { id } = req.body;

        const companyId = req.company._id;

        const job = await Job.findById(id)

        if (!job) {
            return res.json({ success: false, message: 'Job not found' });
        }

        if (companyId.toString() !== job.companyId.toString()) {
            return res.json({ success: false, message: 'Not authorized to change this job' });
        }

        job.visible = !job.visible;
        await job.save();

        res.json({
            success: true,
            message: job.visible ? 'Job is now visible' : 'Job is now hidden',
            job
        })
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        })
    }
};
