import { detectPlatform } from "@/utils";
import { NextResponse } from "next/server";
import puppeteer from "puppeteer";
import * as fs from 'fs';

export async function POST(request) {
    const { email, password, jobParam, location } = await request.json()
    const cookieFilePath = 'cookies.json'

    // const url = `https://www.linkedin.com`
    console.log('credentials: ', email, password)
    const url = `https://www.linkedin.com/checkpoint/lg/sign-in-another-account`

    const browser = await puppeteer.launch({
        executablePath: detectPlatform(),
        headless: false,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-gpu'],
        timeout: 72000000
    })
    const page = await browser.newPage();
    let jobListings = []

    try {
        console.log('about to sign in')
        await page.goto(url);
        await new Promise((resolve) => setTimeout(resolve, 3000));
        await page.type('#username', email, { delay: 100 })
        console.log('email entered')
        await new Promise((resolve) => setTimeout(resolve, 3000));
        await page.type('#password', password, { delay: 200 })
        console.log('passwird entered')
        await new Promise((resolve) => setTimeout(resolve, 3000));
        await page.click('button[type=submit]')
        console.log('submit pressed')
        await page.waitForNavigation();
        console.log('getting cookies:')
        const cookieData = await page.cookies()
        console.log('cookies data: ', cookieData, 'Now will write the cookes data into file')
        const cookieJsonContent = JSON.stringify(cookieData, null, 2)
        fs.writeFile(cookieFilePath, cookieJsonContent, 'utf8', function(err){
            console.log('result of writing cookie into file: ', err)
        })
        console.log('writing cookie data into file completed')
        await new Promise((resolve) => setTimeout(resolve, 3000));
        await page.goto('https://www.linkedin.com/jobs/collections/recommended')
        // await page.goto('https://www.linkedin.com/jobs/search/?alertAction=viewjobs&currentJobId=')

        await page.waitForSelector('li.jobs-search-results__list-item > div')
        let button = null;
        var i = 1;

        do {
            console.log('iteration number: ', i)
            i++;

            await page.waitForSelector('ul.scaffold-layout__list-container');
            const pageContent = await page.$eval('body', element => {
                const baseElement = element.querySelector('ul.scaffold-layout__list-container');
                let liArray = []
                const liElems = baseElement.querySelectorAll('li.jobs-search-results__list-item > div')
                liElems.forEach((item) => {
                    const dataBaseElement = item?.querySelector('div.job-card-container > div.artdeco-entity-lockup > div.artdeco-entity-lockup__content')

                    // Job Title Data
                    const jobTitleElement = dataBaseElement?.querySelector('div.artdeco-entity-lockup__title')
                    const jobTitle = jobTitleElement?.querySelector('a.job-card-container__link')?.innerText;
                    const jobURL = jobTitleElement?.querySelector('a.job-card-container__link')?.href

                    // Company Data
                    const companyName = dataBaseElement?.querySelector('div.artdeco-entity-lockup__subtitle > span')?.innerText.trim()

                    // Job Location Data
                    const location = dataBaseElement?.querySelector('div.artdeco-entity-lockup__caption > ul > li.job-card-container__metadata-item')?.innerText?.trim();

                    // Posting Time Data
                    const postingTime = item?.querySelector('ul.job-card-list__footer-wrapper > li > time > span')?.innerText?.trim()
                    liArray.push({
                        job: null,
                        title: jobTitle,
                        jobURL: jobURL,
                        company: {
                            name: companyName,
                            companyProfile: '_#'
                        },
                        location: {
                            city: location,
                            state: ""
                        },
                        postingTime: postingTime
                    })
                })
                return liArray;
            });

            jobListings = [...jobListings, ...pageContent]

            // const paginationInstance = await page.waitForSelector('div.jobs-search-results-list__pagination > ul')

            // if (!paginationInstance) break
            // button = await page.$(`button[aria-label="Page ${i}"]`);
            // await new Promise((resolve) => setTimeout(resolve, 3000));
            // if (button) {
            //     await button.click();
            //     await page.waitForNavigation();
            // }

            try {
                const timeoutMilliseconds = 40000; // Set your desired timeout value
            
                const paginationInstance = await page.waitForSelector('div.jobs-search-results-list__pagination > ul', { timeout: timeoutMilliseconds });
            
                if (!paginationInstance) {
                    // If the selector is not found, terminate the loop
                    console.log('Pagination element not found. Exiting the loop.');
                    break;
                }
            
                button = await page.$(`button[aria-label="Page ${i}"]`);
                await new Promise((resolve) => setTimeout(resolve, 3000));
            
                if (button) {
                    await Promise.all([
                        button.click(),
                        page.waitForNavigation(),
                    ]);
                }
            } catch (error) {
                // Handle the timeout error
                if (error.name === 'TimeoutError') {
                    console.error('Timeout waiting for pagination selector. Exiting the loop.');
                    break;
                } else {
                    console.error('Error during pagination:', error);
                }
            }
            

        } while (button)
        jobListings.forEach((item, index)=>{
            item.job=index+1
        })
        console.log('sign in job listing: ', jobListings)
        await new Promise((resolve) => setTimeout(resolve, 3000));
        await page.close()
        await browser.close()
        return NextResponse.json({ status: 200, jobListings, count: jobListings?.length }, { status: 200 })
    } catch (error) {
        console.log('error occured while writing file', error)
        return NextResponse.json({
            data: [],
            count: jobListings?.length,
            message: 'Something went wrong'
         });
    }
}