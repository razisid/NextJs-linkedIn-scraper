'use client'

import { useEffect, useState, useRef } from 'react'
import { Table, TextInput, Button } from 'flowbite-react';
import Link from 'next/link';
import { AiOutlineDownload } from 'react-icons/ai';
import { RiFileExcel2Fill } from 'react-icons/ri'
import { FaRegHandPointRight } from 'react-icons/fa'
import { CSVLink} from "react-csv";

import { GenericModal, Loader, MyPagination } from '@/components';
import LinkedInSignInModal from './LinkedInSignInModal';


const TABLE_HEADING = ['Title', 'Company Name', 'City', 'State', 'Posting Time']
function Home() {
  const [jobData, setJobData] = useState()
  const [jobToDownload, setJobToDownload] = useState()
  const [searchParams, setSearchParams] = useState()
  const [uploadLoading, setUploadLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(0)
  const [location, setLocation] = useState()
  const [isLoading, setIsLoading] = useState(false)
  const [dowloading,setDownloading] = useState(false)
  const [linkedModalShow, setLinkedInModalShow] = useState(false)
  const csvLinkEl = useRef(null);

  const downloadList = async ()=>{
    setJobToDownload([])
    setDownloading(true)

    try {
      const response = await fetch(`/api/download-jobs`,
      // const response = await fetch(`/api/download-jobs?start=${currentPage * 25}&keyword=${searchParams??''}&location=${location??''}`,
      // const response = await fetch(`/api/scraper?keyword=${searchParams??''}`, 
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body:JSON.stringify({
          jobParam: searchParams,
          location: location,
          email: 'abuzarskyimpelm@gmail.com',
          password: 'abuz@rskyimpel1'
        })
      });
  
      if (response.ok) {
        console.log('download response: ', response)
        const res = await response.json();
        console.log('download response: ', res)
        setJobToDownload([...res?.jobListing]);
        
        setTimeout(() => {
          csvLinkEl.current.link.click();
          console.log('download button clicked')
          setDownloading(false);
        }, 5000);
      } else {
        console.error('API request failed');
        setDownloading(false);
      }
    } catch (error) {
      console.error('API request error:', error);
      setDownloading(false);
    }
  }
  const onPageChange = async() => {
    setIsLoading(true)
    setCurrentPage(currentPage + 1)
    const response = await fetch(`/api/scrap-now?start=${currentPage * 25}&keyword=${searchParams??''}&location=${location??''}`, {
      method: "GET",
      headers: {
        'Content-Type': 'application/json'
      }
    })
    const res = await response.json()
    setJobData(res?.jobDetails)
    setIsLoading(false)
  }
  const handleSearch = async () => {
    setIsLoading(true)
    const response = await fetch(`/api/scrap-now?start=${currentPage * 25}&keyword=${searchParams}&location=${location??''}`, {
      method: "GET",
      headers: {
        'Content-Type': 'applocation/json'
      }
    })
    const res = await response.json()
    setJobData(res?.jobDetails)
    setIsLoading(false)
  }

  const callScraper = async () => {
    const response = await fetch(`/api/scrap-now?start=${currentPage * 25}&keyword&location`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })
    const res = await response?.json()
    setJobData(res?.jobDetails)
    setJobToDownload(res?.jobDetails)
    setIsLoading(false)
  }
  useEffect(() => {
    setIsLoading(true)
    callScraper();
  }, [])
  return (
    <div className=' bg-slate-100 shadow-md rounded-lg p-6'>
      <div className='flex justify-between my-6'>
        <div className='flex flex-wrap gap-3'>
          <div>
            <Button onClick={downloadList} disabled={dowloading}>
              {dowloading ? <Loader color='#ffffff' width='20'/>
              : <>
                <AiOutlineDownload size={22} className=' mr-3'/>
                Download
              </>}
            </Button>
              <CSVLink 
                headers={[
                  { label: 'Id', key: 'job' },
                  { label: 'Job Title', key: 'title' },
                  { label: 'Job URL', key: 'jobURL' },
                  { label: 'Company Name', key: 'company.name'},
                  { label: 'City', key: 'location.city' },
                  { label: 'State', key: 'location.state' },
                  { label: 'job Posting', key: 'postingTime'},
                ]} 
                filename="job-list.csv" 
                data={jobToDownload || []} 
                ref={csvLinkEl} 
              />
          </div>

          <div>
            <Button disabled={dowloading}>
              {uploadLoading ? <Loader color='#ffffff' width='20'/>
              : <>
                <RiFileExcel2Fill size={22} className=' mr-3'/>
                Upload to Google Sheet
              </>}
            </Button>
          </div>
        </div>
        <div className='flex flex-wrap gap-4'>
        <TextInput
            id="search"
            placeholder="Search"
            type="text"
            value={searchParams}
            onChange={(e) => setSearchParams(e.target.value)}
          />

          <TextInput
            id="location"
            placeholder="Enter Location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
      
          <Button onClick={handleSearch}>
            Search
          </Button>
        </div>
      </div>
      <div className='flex flex-wrap items-center gap-6 my-4'>
        <div className='flex items-center gap-2'>
          <p className=' text-sm text-slate-400'>
              Data shown below is from Hompage only. to get more relevant data, Click Here
          </p>
          <FaRegHandPointRight/>
        </div>
        <button 
          className='border-0 text-blue-500'
          onClick={()=>{
            setLinkedInModalShow(true)
          }}
        >
          Goto LinkedIn
        </button>
      </div>
      <Table>
        <Table.Head>
          {TABLE_HEADING?.map(item => {
            return (
              <Table.HeadCell key={item} className=' bg-slate-400'>
                {item}
              </Table.HeadCell>
            )
          })}
        </Table.Head>
        {isLoading
          ? 
              <Loader className=' mx-auto py-6' width='35'/>
          : 
            <Table.Body className="divide-y">
            {jobData?.map(item => {
              return (
                <Table.Row
                  key={item?.job}
                  className="bg-white dark:border-gray-700 dark:bg-gray-800"
                >
                  <Table.Cell className="whitespace-normal font-medium text-gray-900 dark:text-white">
                    <Link href={item?.jobURL.toString()}>
                      {item?.title}
                    </Link>
                  </Table.Cell>
                  <Table.Cell className="whitespace-normal font-medium text-gray-900 dark:text-white">
                    <Link href={item?.company?.companyProfile}>
                      {item?.company?.name}
                    </Link>
                  </Table.Cell>
                  <Table.Cell className="whitespace-normal font-medium text-gray-900 dark:text-white">
                    {item?.location?.city}
                  </Table.Cell>
                  <Table.Cell className="whitespace-normal font-medium text-gray-900 dark:text-white">
                    {item?.location?.state}
                  </Table.Cell>
                  <Table.Cell className="whitespace-normal font-medium text-gray-900 dark:text-white">
                    {item?.postingTime}
                  </Table.Cell>
                </Table.Row>
              )
            })
            }
          </Table.Body>
        }
      </Table>
      <MyPagination
        startPage={currentPage}
        totalPages={40}
        pageChange={onPageChange}
      />
      {linkedModalShow &&
        <GenericModal
          title='SignIn to LinkedIn'
          showModal={linkedModalShow}
          setShowModal={()=>setLinkedInModalShow(false)}
          cancelButton={false}
          size='6xl'
        >
          <LinkedInSignInModal/>
        </GenericModal>
      }
    </div>
  )
}

export default Home