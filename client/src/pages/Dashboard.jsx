import React, { useContext, useEffect } from 'react'
import { assets } from '../assets/assets'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'

const navLinkClass = ({ isActive }) =>
    `flex items-center p-3 sm:px-6 gap-2 w-full hover:bg-gray-100 hover:text-black ${isActive ? 'bg-blue-100 border-r-4 border-blue-500 text-black' : ''}`

const Dashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const { companyData, companyToken, logoutCompany, setShowRecruiterLogin } = useContext(AppContext);

    // Function to handle logout
    const handleLogout = () => {
        logoutCompany();
        navigate('/');
    }

    useEffect(() => {
        // Not logged in as a recruiter: go home and open the login popup
        if (!companyToken) {
            navigate('/');
            setShowRecruiterLogin(true);
            return;
        }
        if (location.pathname === '/dashboard' || location.pathname === '/dashboard/') {
            navigate('/dashboard/manage-jobs', { replace: true });
        }
    }, [companyToken, location.pathname, navigate, setShowRecruiterLogin]);

    return (
        <div className='min-h-screen'>
            {/* Navbar for Recruiter Panel  */}
            <div className='shadow py-4'>
                <div className='container px-4 mx-auto flex justify-between items-center'>

                    <img onClick={() => navigate('/')} className='max-sm:w-32 cursor-pointer' src={assets.logo} alt="ApplyMatrix" />
                    {companyData && (
                        <div className='flex items-center gap-3'>
                            <p className='max-sm:hidden'>Welcome, {companyData.name}</p>
                            <div className='relative group'>
                                <img className='w-8 h-8 border rounded-full object-contain' src={companyData.image} alt="" />
                                <div className='absolute hidden group-hover:block top-0 right-0 z-10 text-black rounded pt-12'>
                                    <ul className='list-none bg-white shadow-lg rounded p-4 m-0'>
                                        <li onClick={handleLogout} className='py-2 px-1 cursor-pointer pr-10'>Logout</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Sidebar  */}
            <div className='flex items-start'>
                <div className='inline-block min-h-screen border-r-2'>
                    <ul className='flex flex-col items-start pt-5 text-gray-600'>
                        <NavLink to='/dashboard/add-jobs' className={navLinkClass}>
                            <img className='min-w-4' src={assets.add_icon} alt="" />
                            <p className='max-sm:hidden'>Add Job</p>
                        </NavLink>

                        <NavLink to='/dashboard/manage-jobs' className={navLinkClass}>
                            <img className='min-w-4' src={assets.home_icon} alt="" />
                            <p className='max-sm:hidden'>Manage Jobs</p>
                        </NavLink>

                        <NavLink to='/dashboard/view-applications' className={navLinkClass}>
                            <img className='min-w-4' src={assets.person_tick_icon} alt="" />
                            <p className='max-sm:hidden'>View Applications</p>
                        </NavLink>
                    </ul>
                </div>

                <div className='flex-1 h-screen overflow-auto'>
                    <Outlet />
                </div>
            </div>
        </div>
    )
}

export default Dashboard
