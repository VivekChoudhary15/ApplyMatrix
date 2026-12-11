import React, { useContext } from 'react'
import { assets } from '../assets/assets'
import { useClerk, useUser, UserButton } from '@clerk/clerk-react'
import { Link, useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'

const Navbar = () => {
    const { openSignIn } = useClerk()
    const { user } = useUser()
    const navigate = useNavigate()

    const { setShowRecruiterLogin, companyToken } = useContext(AppContext);

    const fullName = user ? [user.firstName, user.lastName].filter(Boolean).join(' ') : ''


  return (
    <div className='shadow py-4'>
        <div className='container px-4 2xl:px-20 mx-auto flex justify-between items-center'>
            <img onClick={() => navigate('/')} className='cursor-pointer' src={assets.logo} alt="ApplyMatrix" />
            {
                user ? (
                    <div className='flex items-center gap-3'>
                       <Link to="/applications">Applied Jobs</Link>
                       <p>|</p>
                       {fullName && <p className='max-sm:hidden'>Hi, {fullName}</p>}
                          <UserButton />
                    </div>
                ) : (
                    <div className='flex items-center gap-4'>
                        {companyToken ? (
                            <button className='text-gray-700 hover:text-blue-500 transition-colors' onClick={() => navigate('/dashboard')}>
                                Recruiter Dashboard
                            </button>
                        ) : (
                            <button className='text-gray-700 hover:text-blue-500 transition-colors' onClick={() => setShowRecruiterLogin(true)}>
                                Recruiter Login
                            </button>
                        )}
                        <button onClick={() => openSignIn()} className='bg-blue-500 text-white px-4 py-2 rounded-md'>
                            Login
                        </button>
                    </div>
                )
            }
            
        </div>
    </div>
  )
}

export default Navbar