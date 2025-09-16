import { timeSpanFilter } from "@/helpers";
import { detectPlatform } from "@/utils";
import { NextResponse } from "next/server";
import puppeteer from "puppeteer";

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const keyword = searchParams.get('keyword');
    const location = searchParams.get('location')
    const browser = await puppeteer.launch({
        executablePath: detectPlatform(),
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-gpu'],
        timeout: 72000000
    });
    let jobData = [];
    const page = await browser.newPage();
    console.log('1')
    try {
        // for (let startPage = 25; startPage < 1000; startPage += 25) {
            // const url = `https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords=${keyword}&location&geoId=103644278&trk=public_jobs_jobs-search-bar_search-submit&currentJobId=2931031787&position=1&pageNum=0&start=${startPage}`;
            const url = `https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords=${keyword}&location=${location}&geoId=103644278&trk=public_jobs_jobs-search-bar_search-submit&currentJobId=2931031787&position=1&pageNum=0&start=${0}`

            await page.goto(url);
            console.log('2')
            // await page.waitForNavigation()
            console.log('3')
            // console.log('access job card')
            await page.waitForSelector('li > div.base-card, li > div.base-search-card');
            console.log('going to evaluate')
            const JobDetail = await page.evaluate(() => {
                // const JobDetail = await page.$eval('body', async (element)=>{
                const baseElement = document.querySelectorAll('li > div.base-card, li > div.base-search-card');
                // const baseElement = element.querySelectorAll('li > div.base-card')
                let jobData = [];

                baseElement.forEach((element, index) => {
                    const jobElement = element.querySelector('a.base-card__full-link');
                    const jobTitle = jobElement.querySelector("span").innerText;
                    const jobLink = jobElement.href;

                    const companySubtitle = element.querySelector('div.base-search-card__info h4.base-search-card__subtitle');
                    const companyLink = companySubtitle.querySelector('a');
                    const company = {
                        name: companyLink ? companyLink.innerText : 'Company name not found',
                        companyProfile: companyLink ? companyLink.href : '',
                    };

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

                    const timeElement = element.querySelector('div.base-search-card__info > div.base-search-card__metadata > time.job-search-card__listdate');
                    const timeElement2 = element.querySelector('div.base-search-card__info > div.base-search-card__metadata > time.job-search-card__listdate--new');
                    const post = timeElement ? timeElement.innerText : timeElement2 ? timeElement2.innerText : 'time not found';
                    const finalObject = {
                        job: 0,
                        title: jobTitle,
                        jobURL: jobLink,
                        company,
                        location,
                        postingTime: post,
                    }
                    jobData.push(finalObject);
                    console.log('found jobs: ', finalObject)
                });

                return jobData;
            });

            await page.close();

            jobData = jobData.concat(JobDetail);

        // }
        jobData = await timeSpanFilter(jobData)
        // for(let i=0; i<jobData.length; i++){
        //     jobData[i]?.job = i+1;
        // }

        return NextResponse.json({ count: jobData.length, JobDetail: jobData, status: 200 });
    } catch (error) {
        console.error('An error occurred:', error);
        return NextResponse.json({
            data: [],
            count: jobData.length,
            message: 'Something went wrong'
         });
    }finally{
        await page.close()
        await browser.close()
    }
}
