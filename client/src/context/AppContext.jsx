import { createContext, useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuth, useUser } from "@clerk/clerk-react";

// eslint-disable-next-line react-refresh/only-export-components
export const AppContext = createContext();

// Make sure the backend URL always ends with a single "/"
const rawBackendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
const backendUrl = rawBackendUrl.replace(/\/+$/, '') + '/';

export const AppProvider = ({ children }) => {

    const { user, isLoaded: isUserLoaded } = useUser()
    const { getToken } = useAuth()

    const [searchFilter, setSearchFilter] = useState({
        title: '',
        location: '',
    });

    const [isSearched, setIsSearched] = useState(false);

    const [jobs, setJobs] = useState([]);
    const [jobsLoading, setJobsLoading] = useState(true);

    const [showRecruiterLogin, setShowRecruiterLogin] = useState(false);

    // Read the saved token synchronously so protected dashboard routes
    // are available on the very first render after a page refresh
    const [companyToken, setCompanyToken] = useState(() => localStorage.getItem('companyToken'));

    const [companyData, setCompanyData] = useState(null)

    const [userData, setUserData] = useState(null);
    const [userApplications, setUserApplications] = useState([]);

    // Log the recruiter out and forget the saved token
    const logoutCompany = useCallback(() => {
        setCompanyToken(null);
        setCompanyData(null);
        localStorage.removeItem('companyToken');
    }, []);

    // fn to fetch jobs
    const fetchJobs = useCallback(async () => {
        try {
            const { data } = await axios.get(backendUrl + 'api/jobs')
            if (data.success) {
                setJobs(data.jobs);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        } finally {
            setJobsLoading(false);
        }
    }, []);

    // fetch company data
    const fetchCompanyData = useCallback(async () => {
        try {
            const { data } = await axios.get(backendUrl + 'api/company/company', { headers: { token: companyToken } })
            if (data.success) {
                setCompanyData(data.company);
            } else {
                toast.error(data.message);
                logoutCompany();
            }
        } catch (error) {
            // Expired / invalid token: log out instead of leaving a broken dashboard
            if (error.response?.status === 401) {
                toast.error('Session expired, please login again');
                logoutCompany();
            } else {
                toast.error(error.message);
            }
        }
    }, [companyToken, logoutCompany]);

    // function to fetch user data
    const fetchUserData = useCallback(async () => {
        try {
            const token = await getToken();

            const { data } = await axios.get(backendUrl + 'api/users/user',
                { headers: { Authorization: `Bearer ${token}` } })

            if (data.success) {
                setUserData(data.user);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }, [getToken]);

    // Function to fetch user applications
    const fetchUserApplications = useCallback(async () => {
        try {
            const token = await getToken();

            const { data } = await axios.get(backendUrl + 'api/users/applications',
                { headers: { Authorization: `Bearer ${token}` } })

            if (data.success) {
                setUserApplications(data.applications);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }, [getToken]);

    // Fetch jobs once when the app mounts
    useEffect(() => {
        fetchJobs();
    }, [fetchJobs]);

    // Fetch company data when companyToken changes
    useEffect(() => {
        if (companyToken) {
            fetchCompanyData();
        }
    }, [companyToken, fetchCompanyData]);

    // Fetch user data + applications when the signed-in user changes
    const userId = user?.id;
    useEffect(() => {
        if (!isUserLoaded) return;

        if (userId) {
            fetchUserData();
            fetchUserApplications();
        } else {
            // signed out
            setUserData(null);
            setUserApplications([]);
        }
        // getToken changes identity on every render, so only re-run on user change
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userId, isUserLoaded]);

    const value = {
        searchFilter,
        setSearchFilter,
        isSearched,
        setIsSearched,
        jobs,
        setJobs,
        jobsLoading,
        fetchJobs,
        showRecruiterLogin,
        setShowRecruiterLogin,
        companyToken,
        setCompanyToken,
        companyData,
        setCompanyData,
        logoutCompany,
        backendUrl,
        userData,
        setUserData,
        fetchUserData,
        userApplications,
        setUserApplications,
        fetchUserApplications,
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
}

export default AppProvider;
