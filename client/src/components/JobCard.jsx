import React from 'react'
import { useNavigate } from 'react-router-dom'
import { stripHtml, truncate } from '../utils/format'

const JobCard = ({ job }) => {
  const navigate = useNavigate();

  const openJob = () => {
    navigate(`/apply-job/${job._id}`);
    window.scrollTo(0, 0);
  }

  return (
    <div className='border border-gray-200 bg-white p-6 shadow rounded flex flex-col'>
      <div className='flex items-center gap-4 mb-4 justify-between'>
        <img className='h-8' src={job.companyId?.image} alt={job.companyId?.name || ''} />
      </div>
      <h4 className='text-xl font-semibold mt-2'>
        {job.title}
      </h4>
      <div className='flex flex-wrap items-center gap-2 text-gray-600 mt-2 text-sm'>
        <span className='bg-blue-50 border border-blue-200 text-blue-600 px-2 py-1 rounded'>
          {job.location}
        </span>
        <span className='bg-green-50 border border-green-200 text-green-600 px-2 py-1 rounded'>{job.level}</span>
      </div>
      {/* Show plain text so that slicing never produces broken HTML */}
      <p className='text-gray-600 mt-3 text-sm flex-1'>{truncate(stripHtml(job.description), 150)}</p>
      <div className='flex items-center gap-4 mt-4'>
        <button onClick={openJob} className='bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded'>Apply Now</button>
        <button onClick={openJob} className='bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded'>Learn more</button>
      </div>
    </div>
  )
}

export default JobCard
