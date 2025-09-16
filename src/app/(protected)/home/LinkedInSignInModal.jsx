'use client'

import { useState, useRef } from "react"
import {
    Button,
    Label,
    TextInput,
    Table
} from 'flowbite-react';
import Link from "next/link";
import { AiOutlineDownload } from 'react-icons/ai';
import { RiFileExcel2Fill } from 'react-icons/ri'
import { CSVLink } from "react-csv";

import { Loader } from "@/components";

const TABLE_HEADING = ['Title', 'Company Name', 'Location', 'Posting Time']
function LinkedInSignInModal() {
    const [isLoading, setIsLoading] = useState(false)
    const [dowloading, setDownloading] = useState(false)
    const [searchParams, setSearchParams] = useState('')
    const [location, setLocation] = useState('')
    const [jobData, setJobData] = useState([])
    const csvLinkEl = useRef(null);

    const downloadList = () => {
        csvLinkEl.current.link.click();
    }

    const submitHandler = async () => {
        setIsLoading(true)
        try {
            const response = await fetch(`/api/signin-linkedin`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: 'abuzarskyimpelm@gmail.com',
                    password: 'abuz@rskyimpel1',
                    jobParam: searchParams ?? '',
                    location: location ?? ''
                })
            })
            const responseData = await response.json()
            setJobData(responseData.jobListings)
            setIsLoading(false)
        } catch (error) {
            setIsLoading(false)
            setJobData([])
        }
    }
    const handleSearch = async () => {
        setIsLoading(true)
        try {
            const response = await fetch(`/api/download-jobs`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: 'abuzarskyimpelm@gmail.com',
                    password: 'abuz@rskyimpel1',
                    jobParam: searchParams,
                    location: location
                })
            })
            const jobList = await response.json()
            if (response?.ok) {
                setJobData(jobList.jobListing)
                console.log('job Data: ', jobData)
                setIsLoading(false)
            } else if (jobList?.status === 500 && jobList?.jobListing?.length > 0) {
                setJobData(jobList.data)
                console.log('job Data: ', jobList)
                setIsLoading(false)
            } else {
                setIsLoading(false)
                throw new Error("Failed to fetch Data")
            }
        } catch (error) {
            setIsLoading(false)
            console.log('Failed to fetch Data')
        }
    }
    return (
        <>
            <div className='flex justify-between my-6'>
                <div className='flex flex-wrap gap-3'>
                    {jobData?.length !== 0 &&
                        <div>
                            <Button
                                onClick={downloadList}
                                disabled={dowloading}
                            >
                                {dowloading ? <Loader color='#ffffff' width='20' />
                                    : <>
                                        <AiOutlineDownload size={22} className=' mr-3' />
                                        Download CSV
                                    </>}
                            </Button>
                            <CSVLink
                                headers={[
                                    { label: 'Id', key: 'job' },
                                    { label: 'Job Title', key: 'title' },
                                    { label: 'Job URL', key: 'jobURL' },
                                    { label: 'Company Name', key: 'company.name' },
                                    { label: 'Location', key: `location.city` },
                                    { label: 'job Posting', key: 'postingTime' },
                                ]}
                                filename="job-list-by-login.csv"
                                data={jobData || []}
                                ref={csvLinkEl}
                            />
                        </div>
                    }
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
                    <Button
                        onClick={handleSearch}
                    >
                        Search
                    </Button>
                </div>
            </div>
            <div className="flex justify-around">
                <div>Total number of Jobs Scrapped: {jobData?.length}</div>
                <div>Searched Job: {searchParams}</div>
                <div>Location: {location}</div>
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
                    <Loader className=' mx-auto py-6' width='35' />
                    :
                    <Table.Body className="divide-y">
                        {jobData?.length ? jobData?.map(item => {
                            return (
                                <Table.Row
                                    key={item?.job}
                                    className="bg-white dark:border-gray-700 dark:bg-gray-800"
                                >
                                    <Table.Cell className="whitespace-normal font-medium text-gray-900 dark:text-white">
                                        <Link href={item?.jobURL?.toString() ?? "#"}>
                                            {item?.title}
                                        </Link>
                                    </Table.Cell>
                                    <Table.Cell className="whitespace-normal font-medium text-gray-900 dark:text-white">
                                        <Link href={item?.company?.companyProfile || '#'}>
                                            {item?.company?.name}
                                        </Link>
                                    </Table.Cell>
                                    <Table.Cell className="whitespace-normal font-medium text-gray-900 dark:text-white">
                                        {item?.location?.city}
                                    </Table.Cell>
                                    <Table.Cell className="whitespace-normal font-medium text-gray-900 dark:text-white">
                                        {item?.postingTime}
                                    </Table.Cell>
                                </Table.Row>
                            )
                        }) : <div className="text-center">Failed to Fetch Data</div>}
                    </Table.Body>
                }
            </Table>
            <div className="flex justify-between flex-wrap items-center">
                <Link
                    className="text-cyan-600 underline"
                    href="https://www.linkedin.com/signup?trk=guest_homepage-basic_nav-header-join"
                >
                    Signup
                </Link>
                <Button onClick={submitHandler}>
                    {isLoading ? <Loader width='25' />
                        : "Sign in"}
                </Button>
            </div>
        </>
    )
}

export default LinkedInSignInModal