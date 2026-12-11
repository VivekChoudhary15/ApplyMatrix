import React, { useContext, useEffect, useMemo, useState } from 'react'
import { AppContext } from '../context/AppContext'
import { assets, JobCategories, JobLocations } from '../assets/assets'
import JobCard from './JobCard'

const JOBS_PER_PAGE = 6; // Number of jobs to display per page

const JobListing = () => {
  const { searchFilter, setSearchFilter, jobs, jobsLoading } = useContext(AppContext);
  const [showFilters, setShowFilters] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);

  const [selectedCategory, setSelectedCategory] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState([]);

  const toggle = (setter) => (value) => {
    setter(prev => prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]);
  };
  const handleCategoryChange = toggle(setSelectedCategory);
  const handleLocationChange = toggle(setSelectedLocation);

  const filteredJobs = useMemo(() => {
    const titleFilter = searchFilter.title.trim().toLowerCase();
    const locationFilter = searchFilter.location.trim().toLowerCase();

    return jobs.filter(job =>
      (selectedCategory.length === 0 || selectedCategory.includes(job.category)) &&
      (selectedLocation.length === 0 || selectedLocation.includes(job.location)) &&
      (!titleFilter || job.title.toLowerCase().includes(titleFilter)) &&
      (!locationFilter || job.location.toLowerCase().includes(locationFilter))
    );
  }, [jobs, selectedCategory, selectedLocation, searchFilter]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedLocation, searchFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / JOBS_PER_PAGE));

  const goToPage = (page) => {
    setCurrentPage(Math.min(Math.max(page, 1), totalPages));
    document.getElementById('job-list')?.scrollIntoView({ behavior: 'smooth' });
  };

  const hasSearch = searchFilter.title || searchFilter.location;

  return (
    <div className='container 2xl:px-20 mx-auto px-4 py-10 flex gap-10 flex-col lg:flex-row max-lg:space-y-8'>
      {/* sidebar */}
      <div className='w-full lg:w-1/4 bg-white rounded-lg shadow-lg px-4 py-4 self-start'>
        {hasSearch && (
          <>
            <h3 className='font-medium text-lg mb-4'>Current Search</h3>
            <div className='mb-4 text-gray-600 flex flex-wrap gap-2'>
              {searchFilter.title && (
                <span className='inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-600 px-2 py-1 rounded'>
                  {searchFilter.title}
                  <img onClick={() => setSearchFilter(prev => ({ ...prev, title: "" }))} className='cursor-pointer' src={assets.cross_icon} alt="Clear title" />
                </span>
              )}
              {searchFilter.location && (
                <span className='inline-flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-2 py-1 rounded'>
                  {searchFilter.location}
                  <img onClick={() => setSearchFilter(prev => ({ ...prev, location: "" }))} className='cursor-pointer' src={assets.cross_icon} alt="Clear location" />
                </span>
              )}
            </div>
          </>
        )}

        <button
          className='px-4 py-2 rounded border border-gray-300 text-gray-600 lg:hidden'
          onClick={() => setShowFilters(!showFilters)}
        >
          {showFilters ? "Close Filters" : "Show Filters"}
        </button>

        {/* Category filter  */}
        <div className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
          <h4 className='font-medium text-lg py-4'>Search by Category</h4>
          <ul className='space-y-4 text-gray-600'>
            {JobCategories.map((category, index) => (
              <li key={category} className='flex items-center gap-3 my-2'>
                <input onChange={() => handleCategoryChange(category)}
                  checked={selectedCategory.includes(category)}
                  type="checkbox"
                  id={`category-${index}`} className='scale-125' />
                <label htmlFor={`category-${index}`} className='text-sm'>{category}</label>
              </li>
            ))}
          </ul>
        </div>

        {/* Location Filter  */}
        <div className={`${showFilters ? 'block' : 'hidden'} lg:block pt-8`}>
          <h4 className='font-medium text-lg py-4'>Search by Location</h4>
          <ul className='space-y-4 text-gray-600'>
            {JobLocations.map((location, index) => (
              <li key={location} className='flex items-center gap-3 my-2'>
                <input onChange={() => handleLocationChange(location)}
                  checked={selectedLocation.includes(location)}
                  type="checkbox" id={`location-${index}`} className='scale-125' />
                <label htmlFor={`location-${index}`} className='text-sm'>{location}</label>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Job Listings  */}
      <section className='w-full lg:w-3/4 text-gray-700 max-lg:px-4 py-6'>
        <h3 className='font-medium text-3xl py-2 scroll-mt-4' id='job-list'>Latest Jobs</h3>
        <p className='mb-4'>Get your desired job from top companies</p>

        {jobsLoading ? (
          <p className='text-gray-500 py-10'>Loading jobs...</p>
        ) : filteredJobs.length === 0 ? (
          <p className='text-gray-500 py-10'>No jobs match your search. Try changing the filters.</p>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'>
            {filteredJobs.slice((currentPage - 1) * JOBS_PER_PAGE, currentPage * JOBS_PER_PAGE).map(job => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {filteredJobs.length > JOBS_PER_PAGE && (
          <div className='flex items-center justify-center gap-4 mt-8'>
            <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} className='disabled:opacity-40' aria-label='Previous page'>
              <img src={assets.left_arrow_icon} alt="" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => goToPage(i + 1)}
                className={`px-4 py-2 rounded ${currentPage === i + 1 ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                {i + 1}
              </button>
            ))}
            <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} className='disabled:opacity-40' aria-label='Next page'>
              <img src={assets.right_arrow_icon} alt="" />
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

export default JobListing
