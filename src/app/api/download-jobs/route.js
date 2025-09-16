import { percentEncodedString, timeSpanFilter } from "@/helpers";
import { detectPlatform } from "@/utils";
import { NextResponse } from "next/server";
import puppeteer from "puppeteer";
import * as fs from 'fs/promises'
export async function POST(request) {
    const cookieFilePath = 'cookies.json'
    
    //const { searchParams } = new URL(request.url);

    // const start = searchParams.get('start');
    const { email, password, jobParam, location } = await request.json();
    // const keyword = percentEncodedString(searchParams.get('keyword'));
    // const location = percentEncodedString(searchParams.get('location'));
    console.log('passed parameters are: ', jobParam, location)
    const url1 = `https://www.linkedin.com/checkpoint/lg/sign-in-another-account`
    const browser = await puppeteer.launch({
        executablePath: detectPlatform(),
        headless: false,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-gpu'],
        timeout: 72000000
    });

    const page = await browser.newPage();

    const previousSession = await fs.stat(cookieFilePath);
    console.log('previous session data: ', previousSession)

    if (previousSession.isFile()) {
        const waitTimer = Math.floor(Math.random() * (20000 - 15000 + 1)) + 15000;
        const cookiesString = await fs.readFile(cookieFilePath, 'utf-8');
        const parsedCookies = JSON.parse(cookiesString);
        console.log('read cookie data: ', parsedCookies)

        if (parsedCookies.length !== 0) {
            let count=0
            for (let cookie of parsedCookies) {
                console.log('loaded cookie ', count++)
                await page.setCookie(cookie);
            }
            await page.goto(url1);

            console.log('Session has been loaded in the browser');
            await new Promise((resolve) => setTimeout(resolve, waitTimer));
        }else{
            throw new Error("No session found")
        }
    }else{
        console.log('cookie data not found')
        await page.goto(url1);
        await new Promise((resolve) => setTimeout(resolve, 17000));
        await page.type('#username', email || 'abuzarskyimpelm@gmail.com', { delay: 100 })
        await new Promise((resolve) => setTimeout(resolve, 3000));
        await page.type('#password', password || 'abuz@rskyimpel1', { delay: 200 })
        await new Promise((resolve) => setTimeout(resolve, 3000));
        await page.click('button[type=submit]')
        await page.waitForNavigation();
        await new Promise((resolve) => setTimeout(resolve, 3000));
    }

    
    let jobListing = []
    try {
        for (let i = 0; i < 4; i++) {
            const waitTimer = Math.floor(Math.random() * (20000 - 15000 + 1)) + 15000;
            console.log('generated timer: ', waitTimer)
            await new Promise((resolve) => setTimeout(resolve, waitTimer));
            console.log('iteration number', i+1)
            const url = `https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords=${jobParam}&location=${location}&geoId=103644278&trk=public_jobs_jobs-search-bar_search-submit&currentJobId=2931031787&position=1&pageNum=0&start=${i*25}`
            console.log('url created')
            await page.goto(url);
            await new Promise((resolve) => setTimeout(resolve, 3000));
            await page.waitForSelector('li > div.base-card', { timeout: 60000 });
            let jobDetails = await page.evaluate(() => {
                const baseElement = document.querySelectorAll('li > div.base-card');
                const jobData = [];

                baseElement.forEach(async (element, index) => {

                    // Job Details
                    const jobElement = element.querySelector('a.base-card__full-link');
                    const jobTitle = jobElement.querySelector("span").innerText;
                    const jobLink = jobElement.href;

                    // Company Details
                    const companySubtitle = element.querySelector('div.base-search-card__info h4.base-search-card__subtitle');
                    const companyLink = companySubtitle.querySelector('a');
                    const company = {
                        name: companyLink ? companyLink.innerText : 'Company name not found',
                        companyProfile: companyLink ? companyLink.href : '',
                    };

                    // Location Details
                    const title = element.querySelector('div.base-search-card__info > div.base-search-card__metadata > span.job-search-card__location');
                    let city = 'Location not Found';
                    let state = '';
                    if (title) {
                        const locationParts = title.innerText.split(',');
                        if (locationParts.length === 2) {
                            city = locationParts[0];
                            state = locationParts[1].trim();
                        } else if (locationParts.length === 1) {
                            city = locationParts[0];
                        }
                    }
                    const location = {
                        city: city,
                        state: state,
                    };

                    // Posting Time Details
                    const timeElement = element.querySelector('div.base-search-card__info > div.base-search-card__metadata > time.job-search-card__listdate');
                    const timeElement2 = element.querySelector('div.base-search-card__info > div.base-search-card__metadata > time.job-search-card__listdate--new');
                    const post = timeElement ? timeElement.innerText.trim() : timeElement2 ? timeElement2.innerText.trim() : 'time not found'

                    jobData.push({
                        job: index + 1,
                        title: jobTitle,
                        jobURL: jobLink,
                        company,
                        location,
                        postingTime: post
                    });
                });
                return jobData;
            });
            console.log('jobl list: ', jobDetails)
            jobListing = [...jobListing, ...jobDetails]
        }
        jobListing = await timeSpanFilter(jobListing)
        jobListing.forEach((item, index)=>{
            item.job = index+1
        })
        console.log('final job list for 4 iterations: ', jobListing)
        // await page.goto(`https://www.linkedin.com/jobs/collections/recommended`)
        // console.log('now find icon')
        // await new Promise((resolve) => setTimeout(resolve, 15000));

        // await page.waitForSelector('li-icon[aria-hidden="true"][type="job"]', { timeout: 0 });
        // const liIconElement = await page.$('li-icon[aria-hidden="true"][type="job"]');
        // if (liIconElement) {
        //     console.log('icon found')
        //     await liIconElement.click();
        //     await new Promise(resolve => setTimeout(resolve, 15000))
        //     console.log('job icon clicked')
        // }
        // console.log('1')
        // if (jobParam || location) {
        //     if (jobParam) {
        //         console.log('inside job Param Condition')
        //         await page.click('input[aria-label="Search by title, skill, or company"]')
        //         await new Promise((resolve) => setTimeout(resolve, 500));
        //         const jobField = await page.$('input[aria-label="Search by title, skill, or company"]');
        //         if (jobField) await jobField.type(jobParam, { delay: 100 })
        //         await new Promise((resolve) => setTimeout(resolve, 3000));
        //     }
        //     console.log('outside jobParam check')
        //     console.log('inside location param')
        //     await page.click('input[aria-label="City, state, or zip code"]')
        //     await new Promise((resolve) => setTimeout(resolve, 500));
        //     const locationField = await page.$('input[aria-label="City, state, or zip code"]');
        //     if (locationField) await locationField.type(location ?? " ", { delay: 100 })
        //     await new Promise((resolve) => setTimeout(resolve, 3000));

        //     await page.keyboard.press("Enter")
        //     console.log('enter pressed')
        //     await page.waitForNavigation()
        //     await new Promise((resolve) => setTimeout(resolve, 15000));

        //     let button = null;
        //     var i = 1;

        //     console.log('search param clicked')
        //     do {
        //         console.log('iteration number: ', i)
        //         i++
        //         // const ulElement = await page.waitForSelector('ul.scaffold-layout__list-container');
        //         // console.log('2', ulElement)
        //         // if (!ulElement) {
        //         //     console.log('no more job found ')
        //         //     break
        //         // };
        //         console.log('3')
        //         await page.waitForSelector('ul.scaffold-layout__list-container');
        //         await new Promise(resolve => setTimeout(resolve, 3000))
        //         // const jobData = await page.$eval('body', element => {
        //             const jobData = await page.evaluate(()=>{
        //             console.log('4')
        //             const baseElement = page.querySelector('ul.scaffold-layout__list-container');
        //             let liArray = []
        //             const liElems = baseElement.querySelectorAll('li.jobs-search-results__list-item > div')
        //             liElems.forEach(item => {
        //                 const dataBaseElement = item?.querySelector('div.job-card-container > div.artdeco-entity-lockup > div.artdeco-entity-lockup__content')

        //                 // Job Title Data
        //                 const jobTitleElement = dataBaseElement?.querySelector('div.artdeco-entity-lockup__title')
        //                 const jobTitle = jobTitleElement?.querySelector('a.job-card-container__link')?.innerText;
        //                 const jobURL = jobTitleElement?.querySelector('a.job-card-container__link')?.href

        //                 // Company Data
        //                 const companyName = dataBaseElement?.querySelector('div.artdeco-entity-lockup__subtitle > span')?.innerText.trim()

        //                 // Job Location Data
        //                 const location = dataBaseElement?.querySelector('div.artdeco-entity-lockup__caption > ul > li.job-card-container__metadata-item')?.innerText?.trim();

        //                 // Posting Time Data
        //                 const postingTime = item?.querySelector('ul.job-card-list__footer-wrapper > li > time > span')?.innerText?.trim()

        //                 //Creating Response Data
        //                 liArray.push({
        //                     jobId: null,
        //                     jobTitle: jobTitle,
        //                     jobURL: jobURL,
        //                     companyName: companyName,
        //                     location: location,
        //                     postingTime: postingTime
        //                 })
        //             })
        //             return liArray
        //         })
        //         if (!jobData) break
        //         jobListing = [...jobListing, ...jobData]
        //         const paginationInstance = await page.waitForSelector('div.jobs-search-results-list__pagination > ul')
        //         if (!paginationInstance) break
        //         button = await page.$(`button[aria-label="Page ${i}"]`)
        //         if (button) {
        //             await button.click();
        //             await page.waitForNavigation();
        //         }
        //         await new Promise((resolve) => setTimeout(resolve, 15000))
        //         console.log('iteration completed')
        //     } while (button)

        //     for (let i = 0; i < jobListing.length; i++) {
        //         jobListing[i].jobId = i + 1;
        //     }
        //     console.log('jobs data: ', jobListing)
        // }
        return NextResponse.json({ status: 200, jobListing, count: jobListing.length }, { status: 200 });
    } catch (error) {
        console.log("Error occurred", error);
        return NextResponse.json({
            data: [],
            message: 'Something went Wrong'
        });
    }
    finally {
        await page.close()
        await browser.close()
    }

}