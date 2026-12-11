import mongoose from "mongoose"
import { clerkClient } from "@clerk/express"
import { v2 as cloudinary } from 'cloudinary'
import User from "../models/User.js"
import Job from "../models/Job.js"
import JobApplication from "../models/JobApplication.js"

// Build our user document from a Clerk user object
const userFromClerk = (clerkUser) => ({
  _id: clerkUser.id,
  email: clerkUser.emailAddresses?.[0]?.emailAddress || '',
  name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') || 'User',
  image: clerkUser.imageUrl || '',
  resume: '',
})

// Get user Data
export const getUserData = async (req, res) => {
  const userId = req.userId

  try {
    let user = await User.findById(userId)

    // The user is normally created by the Clerk webhook. If the webhook
    // has not reached us (e.g. local development), create it on demand.
    if (!user) {
      const clerkUser = await clerkClient.users.getUser(userId)
      user = await User.create(userFromClerk(clerkUser))
    }

    res.json({
      success: true,
      message: 'User data fetched successfully',
      user
    })

  } catch (error) {
    return res.json({
      success: false,
      message: error.message
    })
  }
}

// Apply for a job
export const applyForJob = async (req, res) => {
  const { jobId } = req.body
  const userId = req.userId

  try {
    if (!mongoose.isValidObjectId(jobId)) {
      return res.json({ success: false, message: 'Job not found' })
    }

    const user = await User.findById(userId)
    if (!user || !user.resume) {
      return res.json({ success: false, message: 'Please upload your resume before applying' })
    }

    const existingApplication = await JobApplication.findOne({ userId, jobId })
    if (existingApplication) {
      return res.json({
        success: false,
        message: 'You have already applied for this job'
      })
    }

    const jobData = await Job.findById(jobId)
    if (!jobData || !jobData.visible) {
      return res.json({
        success: false,
        message: 'Job not found'
      })
    }

    await JobApplication.create({
      userId,
      companyId: jobData.companyId,
      jobId,
      status: "Pending",
      date: Date.now()
    })

    return res.json({
      success: true,
      message: 'Job application submitted successfully'
    })

  } catch (error) {
    return res.json({
      success: false,
      message: error.message
    })
  }
}

// Get user applied jobs
export const getUserAppliedJobs = async (req, res) => {
  try {
    const userId = req.userId

    const applications = await JobApplication.find({ userId })
      .populate('jobId', 'title description location category level salary')
      .populate('companyId', 'name email image')
      .sort({ date: -1 })
      .exec()

    return res.json({
      success: true,
      message: 'Job applications fetched successfully',
      // skip applications whose job or company has since been deleted
      applications: applications.filter(app => app.jobId && app.companyId)
    })
  } catch (error) {
    return res.json({
      success: false,
      message: error.message
    })
  }
}

// Update user profile (resume)
export const updateUserResume = async (req, res) => {
  try {
    const userId = req.userId
    const resumeFile = req.file

    if (!resumeFile) {
      return res.json({ success: false, message: 'Please select a resume to upload' })
    }

    if (resumeFile.mimetype !== 'application/pdf') {
      return res.json({ success: false, message: 'Resume must be a PDF file' })
    }

    const userData = await User.findById(userId)
    if (!userData) {
      return res.json({ success: false, message: 'User not found' })
    }

    const resumeUpload = await cloudinary.uploader.upload(resumeFile.path)
    userData.resume = resumeUpload.secure_url
    await userData.save()

    return res.json({
      success: true,
      message: 'Resume updated successfully',
      user: userData
    })

  } catch (error) {
    return res.json({
      success: false,
      message: error.message
    })
  }
}
