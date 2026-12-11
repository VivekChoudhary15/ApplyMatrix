import mongoose from 'mongoose';
import Job from '../models/Job.js';

// Get all visible jobs
export const getJobs = async (req, res) => {
    try {
        const jobs = await Job.find({ visible: true })
            .populate({ path: 'companyId', select: '-password' })
            .sort({ date: -1 });

        res.json({
            success: true,
            // skip jobs whose company has been deleted
            jobs: jobs.filter(job => job.companyId)
        });
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
}

// Get job by id
export const getJobById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.json({ success: false, message: 'Job not found' });
        }

        const job = await Job.findById(id).populate({ path: 'companyId', select: '-password' });

        if (!job || !job.companyId) {
            return res.json({ success: false, message: 'Job not found' });
        }

        res.json({ success: true, job });

    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
}
