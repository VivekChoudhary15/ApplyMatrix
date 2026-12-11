import React, { useState, useContext } from 'react'
import Navbar from '../components/Navbar'
import { assets } from '../assets/assets'
import Footer from '../components/Footer'
import moment from 'moment';
import { AppContext } from '../context/AppContext';
import { useAuth, useClerk, useUser } from '@clerk/clerk-react';
import { toast } from 'react-toastify';
import axios from 'axios';

const STATUS_CLASSES = {
  Pending: "text-blue-700 bg-blue-100",
  Accepted: "text-green-700 bg-green-100",
  Rejected: "text-red-700 bg-red-100",
};

const statusClass = status =>
  `inline-block min-w-[90px] text-center px-3 py-1 rounded-lg font-medium ${STATUS_CLASSES[status] || 'bg-gray-100 text-gray-700'}`;

const Applications = () => {

  const { getToken } = useAuth();
  const { user, isLoaded } = useUser();
  const { openSignIn } = useClerk();

  const [isEdit, setIsEdit] = useState(false);
  const [resume, setResume] = useState(null);
  const [uploading, setUploading] = useState(false);

  const { backendUrl, userData, userApplications, fetchUserData } = useContext(AppContext);

  const updateResume = async () => {
    if (!resume) {
      toast.error('Please select a resume first');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', resume);

      const token = await getToken();

      const { data } = await axios.post(`${backendUrl}api/users/update-resume`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (data.success) {
        toast.success(data.message);
        await fetchUserData();
        setIsEdit(false);
        setResume(null);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setUploading(false);
    }
  }

  if (isLoaded && !user) {
    return (
      <>
        <Navbar />
        <div className='container px-4 min-h-[65vh] 2xl:px-20 mx-auto py-20 text-center'>
          <h2 className='text-2xl font-semibold mb-4'>Login to see your applications</h2>
          <button onClick={() => openSignIn()} className='bg-blue-500 text-white px-6 py-2 rounded-md'>Login</button>
        </div>
        <Footer />
      </>
    )
  }

  const showUpload = isEdit || (userData && !userData.resume);

  return (
    <>
      <Navbar />
      <div className='container px-4 min-h-[65vh] 2xl:px-20 mx-auto'>
        <h2 className='text-xl font-semibold mb-4 mt-5'>Your Resume</h2>
        <div className='flex gap-2 mb-6 mt-3'>
          {showUpload ? (
            <div className='flex items-center flex-wrap gap-3'>
              <label className='flex items-center cursor-pointer' htmlFor="resumeUpload">
                <p className='bg-blue-100 text-blue-700 px-4 py-2 rounded-lg mr-2'>{resume ? resume.name : "Select Resume (PDF)"}</p>
                <input id='resumeUpload' onChange={(e) => setResume(e.target.files[0] || null)} accept='application/pdf' type="file" hidden />
                <img src={assets.profile_upload_icon} alt="Upload resume" />
              </label>
              <button
                onClick={updateResume}
                disabled={!resume || uploading}
                className='px-4 py-2 bg-green-100 text-black border border-green-400 rounded-md hover:bg-green-200 transition-colors disabled:opacity-50'
              >
                {uploading ? 'Uploading...' : 'Save'}
              </button>
              {isEdit && (
                <button
                  onClick={() => { setIsEdit(false); setResume(null); }}
                  className='px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50'
                >
                  Cancel
                </button>
              )}
            </div>
          ) : userData ? (
            <div className='flex items-center gap-3'>
              <a
                href={userData.resume}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium'
              >
                View Resume
              </a>
              <button
                onClick={() => setIsEdit(true)}
                className='inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-sm font-medium'
              >
                Edit
              </button>
            </div>
          ) : (
            <p className='text-gray-500'>Loading...</p>
          )}
        </div>

        <h2 className='text-2xl font-semibold'>Jobs Applied</h2>
        {userApplications.length === 0 ? (
          <p className='text-gray-500 mt-3 mb-10'>You have not applied to any jobs yet.</p>
        ) : (
          <div className="overflow-x-auto mb-10">
            <table className="w-full border-2 border-blue-500 rounded-xl overflow-hidden bg-white mt-3">
              <thead>
                <tr className="bg-white">
                  <th className="py-4 px-6 text-left font-semibold text-base">Company</th>
                  <th className="py-4 px-6 text-left font-semibold text-base">Job Title</th>
                  <th className="py-4 px-6 text-left font-semibold text-base max-sm:hidden">Location</th>
                  <th className="py-4 px-6 text-left font-semibold text-base max-sm:hidden">Date</th>
                  <th className="py-4 px-6 text-left font-semibold text-base">Status</th>
                </tr>
              </thead>
              <tbody>
                {userApplications.map(application => (
                  <tr
                    key={application._id}
                    className="border-b last:border-b-0 hover:bg-blue-50 transition-colors"
                  >
                    <td className='flex items-center gap-2 py-4 px-6'>
                      <img className='w-10 h-10 rounded-full object-contain' src={application.companyId.image} alt="" />
                      {application.companyId.name}
                    </td>
                    <td className="py-4 px-6">{application.jobId.title}</td>
                    <td className="py-4 px-6 max-sm:hidden">{application.jobId.location}</td>
                    <td className="py-4 px-6 max-sm:hidden">{moment(application.date).format('MMMM Do YYYY')}</td>
                    <td className="py-4 px-6">
                      <span className={statusClass(application.status)}>{application.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Footer />
    </>
  )
}

export default Applications
