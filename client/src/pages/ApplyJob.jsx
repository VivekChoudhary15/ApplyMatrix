import React, { useContext, useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'
import { AppContext } from '../context/AppContext'
import Loading from '../components/Loading'
import Navbar from '../components/Navbar'
import JobCard from '../components/JobCard'
import Footer from '../components/Footer'
import moment from 'moment';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth, useClerk } from '@clerk/clerk-react';
import { formatSalary } from '../utils/format';
import DOMPurify from 'dompurify';

const ApplyJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [jobData, setJobData] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [applying, setApplying] = useState(false);
  const { jobs, backendUrl, userData, userApplications, fetchUserApplications } = useContext(AppContext);

  const { getToken } = useAuth();
  const { openSignIn } = useClerk();

  const isAlreadyApplied = userApplications.some(app => app.jobId?._id === id);

  // Re-fetch whenever the job id in the URL changes
  // (e.g. when clicking one of the "More jobs" cards)
  useEffect(() => {
    let cancelled = false;
    setJobData(null);
    setNotFound(false);

    const fetchJob = async () => {
      try {
        const { data } = await axios.get(backendUrl + `api/jobs/${id}`);
        if (cancelled) return;
        if (data.success) {
          setJobData(data.job);
        } else {
          setNotFound(true);
          toast.error(data.message);
        }
      } catch (error) {
        if (!cancelled) {
          setNotFound(true);
          toast.error(error.message);
        }
      }
    };

    fetchJob();
    return () => { cancelled = true };
  }, [id, backendUrl]);

  const applyHandler = async () => {
    if (!userData) {
      toast.error('Please login to apply for the job');
      openSignIn();
      return;
    }
    if (!userData.resume) {
      navigate('/applications');
      toast.error('Please upload your resume before applying');
      return;
    }
    if (isAlreadyApplied) {
      toast.info('You have already applied for this job');
      return;
    }

    setApplying(true);
    try {
      const token = await getToken();
      const { data } = await axios.post(backendUrl + 'api/users/apply', {
        jobId: jobData._id,
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (data.success) {
        toast.success(data.message);
        await fetchUserApplications();
        navigate('/applications');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setApplying(false);
    }
  }

  if (notFound) {
    return (
      <>
        <Navbar />
        <div className='container mx-auto px-4 py-20 text-center min-h-[60vh]'>
          <h1 className='text-2xl font-semibold mb-4'>Job not found</h1>
          <p className='text-gray-500 mb-6'>This job may have been removed or is no longer accepting applications.</p>
          <button onClick={() => navigate('/')} className='bg-blue-500 text-white px-4 py-2 rounded-lg'>Browse jobs</button>
        </div>
        <Footer />
      </>
    )
  }

  if (!jobData) {
    return <Loading />
  }

  const applyButtonLabel = isAlreadyApplied ? 'Already Applied' : applying ? 'Applying...' : 'Apply Now';

  const moreJobs = jobs
    .filter(job => job._id !== jobData._id && job.companyId?._id === jobData.companyId._id)
    .filter(job => !userApplications.some(app => app.jobId?._id === job._id))
    .slice(0, 4);

  return (
    <>
      <Navbar />
      <div className='container min-h-screen mx-auto px-4 py-8 flex flex-col 2xl:px-20'>
        <div className='bg-white text-black rounded-lg w-full'>
          <div className='flex md:justify-between justify-center flex-wrap gap-8 px-8 py-16 bg-sky-50 border border-sky-200 rounded-xl'>
            <div className='flex flex-col md:flex-row items-center gap-6'>
              <img className='w-24 h-24 rounded-lg p-4 mr-4 max-md:mb-4 border bg-white object-contain' src={jobData.companyId.image} alt={jobData.companyId.name} />
              <div className='text-center md:text-left text-neutral-800'>
                <h1 className='text-2xl sm:text-4xl font-medium'>{jobData.title}</h1>
                <div className='flex flex-row flex-wrap max-md:justify-center gap-y-2 gap-6 items-center text-gray-600 mt-2'>
                  <span className='flex items-center gap-1'>
                    <img src={assets.suitcase_icon} alt="" />
                    {jobData.companyId.name}
                  </span>
                  <span className='flex items-center gap-1'>
                    <img src={assets.location_icon} alt="" />
                    {jobData.location}
                  </span>
                  <span className='flex items-center gap-1'>
                    <img src={assets.person_icon} alt="" />
                    {jobData.level}
                  </span>
                  <span className='flex items-center gap-1'>
                    <img src={assets.money_icon} alt="" />
                    CTC: {formatSalary(jobData.salary)}
                  </span>
                </div>
              </div>
            </div>

            <div className='flex flex-col items-center gap-4 justify-center text-end md:text-start'>
              <button onClick={applyHandler} disabled={applying || isAlreadyApplied} className='bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg'>{applyButtonLabel}</button>
              <p className='mt-1 text-gray-500'>Posted {moment(jobData.date).fromNow()}</p>
            </div>
          </div>
        </div>

        <div className='flex flex-col lg:flex-row justify-between items-start gap-10 mt-10'>
          <div className='w-full lg:w-2/3'>
            <h2 className='font-bold text-2xl mb-4'>Job Description</h2>
            <div className='rich-text' dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(jobData.description) }}></div>
            <button onClick={applyHandler} disabled={applying || isAlreadyApplied} className='bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg mt-10'>{applyButtonLabel}</button>
          </div>

          {/* right section  */}
          {moreJobs.length > 0 && (
            <div className='w-full lg:w-1/3 space-y-6'>
              <h2 className='font-medium text-lg'>More jobs from {jobData.companyId.name}</h2>
              {moreJobs.map(job => <JobCard key={job._id} job={job} />)}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  )
}

export default ApplyJob
