import React, { useCallback, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'
import { AppContext } from '../context/AppContext'
import Loading from '../components/Loading'

const STATUS_CLASSES = {
  Accepted: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
}

const ViewApplications = () => {
  const { backendUrl, companyToken } = useContext(AppContext);

  const [applicants, setApplicants] = useState(null);
  const [openDropdown, setOpenDropdown] = useState(null);

  // Fetch applicants for all of the company's jobs
  const fetchApplicants = useCallback(async () => {
    try {
      const { data } = await axios.get(backendUrl + 'api/company/applicants', {
        headers: { token: companyToken }
      });
      if (data.success) {
        setApplicants(data.applications);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }, [backendUrl, companyToken]);

  // Accept / reject an application
  const changeStatus = async (id, status) => {
    setOpenDropdown(null);
    try {
      const { data } = await axios.post(backendUrl + 'api/company/change-status', { id, status }, {
        headers: { token: companyToken }
      });
      if (data.success) {
        toast.success(data.message);
        fetchApplicants();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (companyToken) {
      fetchApplicants();
    }
  }, [companyToken, fetchApplicants]);

  if (!applicants) return <Loading />

  if (applicants.length === 0) {
    return (
      <div className='flex items-center justify-center h-[70vh]'>
        <p className='text-xl sm:text-2xl'>No applications yet</p>
      </div>
    )
  }

  return (
    <div className="p-4">
      <div className="overflow-x-auto min-h-[70vh]">
        <table className="w-full border border-gray-200 rounded-xl shadow bg-white">
          <thead>
            <tr className="bg-white">
              <th className="py-4 px-4 font-semibold text-left">#</th>
              <th className="py-4 px-4 font-semibold text-left">User name</th>
              <th className="py-4 px-4 font-semibold text-left max-sm:hidden">Job Title</th>
              <th className="py-4 px-4 font-semibold text-left max-sm:hidden">Location</th>
              <th className="py-4 px-4 font-semibold text-left">Resume</th>
              <th className="py-4 px-4 font-semibold text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {applicants.map((application, index) => (
              <tr
                key={application._id}
                className="border-b last:border-b-0 hover:bg-gray-50 transition"
              >
                <td className="py-4 px-4">{index + 1}</td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <img src={application.userId.image || assets.profile_img} alt="" className="w-9 h-9 rounded-full object-cover max-sm:hidden" />
                    <span className="font-medium">{application.userId.name}</span>
                  </div>
                </td>
                <td className="py-4 px-4 max-sm:hidden">{application.jobId.title}</td>
                <td className="py-4 px-4 max-sm:hidden">{application.jobId.location}</td>
                <td className="py-4 px-4">
                  {application.userId.resume ? (
                    <a
                      href={application.userId.resume}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center bg-blue-100 text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-blue-200 transition cursor-pointer"
                    >
                      Resume
                      <img src={assets.resume_download_icon} alt="" className="w-4 h-4 ml-2" />
                    </a>
                  ) : (
                    <span className="text-gray-400">No resume</span>
                  )}
                </td>
                <td className="py-4 px-4 relative">
                  {application.status === 'Pending' ? (
                    <>
                      <button
                        className="px-2 py-1 rounded hover:bg-gray-100 transition"
                        onClick={() => setOpenDropdown(openDropdown === application._id ? null : application._id)}
                        aria-label="Application actions"
                      >
                        <span className="text-2xl font-bold text-gray-500">...</span>
                      </button>
                      {openDropdown === application._id && (
                        <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                          <button
                            className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-gray-50 cursor-pointer"
                            onClick={() => changeStatus(application._id, 'Accepted')}
                          >
                            Accept
                          </button>
                          <button
                            className="block w-full text-left px-4 py-2 text-red-500 hover:bg-gray-50 cursor-pointer"
                            onClick={() => changeStatus(application._id, 'Rejected')}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <span className={`px-3 py-1 rounded-lg text-sm font-medium ${STATUS_CLASSES[application.status] || ''}`}>
                      {application.status}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ViewApplications
