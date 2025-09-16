import { percentEncodedString, timeSpanFilter } from "@/helpers";
import { detectPlatform } from "@/utils";
import { NextResponse } from "next/server";
import puppeteer from "puppeteer";

export async function GET(request) {
    // await signInAndSaveCookies()
    const { searchParams } = new URL(request.url);

    const start = searchParams.get('start');
    const keyword = percentEncodedString(searchParams.get('keyword'));
    const location = percentEncodedString(searchParams.get('location'));
    const url = `https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords=${keyword}&location=${location}&geoId=103644278&trk=public_jobs_jobs-search-bar_search-submit&currentJobId=2931031787&position=1&pageNum=0&start=${start}`

    const browser = await puppeteer.launch({ 
        executablePath: detectPlatform(),
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-gpu'],
        timeout: 72000000
    });

    const page = await browser.newPage();

    try {
        await page.goto(url);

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
        jobDetails = await timeSpanFilter(jobDetails)
        // await page.close();
        // await browser.close();
        return NextResponse.json({ status: 200, jobDetails, count: jobDetails.length }, { status: 200 });
    } catch (error) {
        console.log("Error occurred", error);
        return NextResponse.json({
            data: [],
            message: 'Something went Wrong '
         });
    }
    finally{
        await page.close()
        await browser.close()
    }

}
