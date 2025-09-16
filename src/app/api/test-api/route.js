import { percentEncodedString } from "@/helpers";
import { detectPlatform } from "@/utils";
import { NextResponse } from "next/server";
import puppeteer from "puppeteer";

export async function POST(request) {
    const browser = await puppeteer.launch({
        executablePath: detectPlatform(),
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-gpu'],
        timeout: 7200000
    })
    const page = await browser.newPage();
    // page.setRequestInterception(true);
    // page.on('request', (request) => {
    //     request.continue({ timeout: 600000 });
    // });
    const maxRetries = 3;
    let retryCount = 0;

    async function performScraping() {
        const { email, password, jobParam, location } = await request.json();
        console.log('recieved search params: ', email, password, jobParam, location)
        if (!email || !password) return NextResponse.json({ message: 'Credentials Required' }, { status: 400 })
        const url = `https://www.linkedin.com/checkpoint/lg/sign-in-another-account`
        // const url = `https://www.linkedin.com/home`

        await page.goto(url);
        await new Promise((resolve) => setTimeout(resolve, 3000));
        // const [emailElement] = await page.$x('//*[@id="session_key"]');
        // if (emailElement) await emailElement.type(email, {delay: 100});
        await page.type('#username', email, { delay: 100 })
        await new Promise((resolve) => setTimeout(resolve, 1000));
        // const [passElement] = await page.$x('//*[@id="session_password"]')
        // if(passElement) await passElement.type(password, {delay: 100})
        await page.type('#password', password, { delay: 100 })
        await new Promise((resolve) => setTimeout(resolve, 1000));
        await page.click('button[type=submit]')
        // const [submitButton] = await page.$x('//*[@id="main-content"]/section[1]/div/div/form/div[2]/button')
        // if(submitButton) await submitButton.click()
        await page.waitForNavigation({ timeout: 60000 })

        await new Promise((resolve) => setTimeout(resolve, 15000));

        await page.waitForSelector('li-icon[aria-hidden="true"][type="job"]');
        const liIconElement = await page.$('li-icon[aria-hidden="true"][type="job"]');
        if (liIconElement) {
            console.log('icon found')
            await new Promise(resolve=>setTimeout(resolve, 5000))
            console.log('going to click button')
            await liIconElement.click();
            await page.waitForNavigation({timeout: 90000})
        }
        let jobListings = []
        if (jobParam || location) {
            if (jobParam) {
                console.log('inside job param')
                await page.click('input[aria-label="Search by title, skill, or company"]')
                await new Promise((resolve) => setTimeout(resolve, 500));
                const jobField = await page.$('input[aria-label="Search by title, skill, or company"]');
                if (jobField) await jobField.type(jobParam, { delay: 100 })
                await new Promise((resolve) => setTimeout(resolve, 3000));
            }
            if(location){
                await page.click('input[aria-label="City, state, or zip code"]')
                console.log('input clicked')
                await new Promise((resolve) => setTimeout(resolve, 500));
                const locationField = await page.$('input[aria-label="City, state, or zip code"]');
                if (locationField) await locationField.type(location??'', { delay: 100 })
                console.log('typing locationg to wait')
                await new Promise((resolve) => setTimeout(resolve, 3000));
            }
            await page.keyboard.press("Enter")
            await page.waitForNavigation({timeout: 90000})

            let button = null;
            var i = 1;
            console.log('entering loop')
            do {
                i++
                const ulElement = await page.waitForSelector('ul.scaffold-layout__list-container');
                if (!ulElement) {
                    console.log('no more job found ')
                    // break
                };
                console.log('3')
                const jobData = await page.$eval('body', element => {
                    console.log('4')
                    const baseElement = element.querySelector('ul.scaffold-layout__list-container');
                    let liArray = []
                    const liElems = baseElement.querySelectorAll('li.jobs-search-results__list-item > div')
                    liElems.forEach(item => {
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

                        //Creating Response Data
                        liArray.push({
                            jobId: null,
                            jobTitle: jobTitle,
                            jobURL: jobURL,
                            companyName: companyName,
                            location: location,
                            postingTime: postingTime
                        })
                    })
                    return liArray
                })
                // if(!jobData) break
                // console.log('html for UL is:', jobData)
                jobListings = [...jobListings, ...jobData]
                const paginationInstance = await page.waitForSelector('div.jobs-search-results-list__pagination > ul')
                // if (!paginationInstance) break
                button = await page.$(`button[aria-label="Page ${i}"]`)
                if (button) {
                    await button.click();
                    await page.waitForNavigation({ timeout: 60000 });
                }
                await new Promise((resolve) => setTimeout(resolve, 15000))
                console.log('iteration completed')
            } while (button)

            for (let i = 0; i < jobListings.length; i++) {
                jobListings[i].jobId = i + 1;
            }
            console.log('extracted string: ', text)
        }
        return jobListings
    }

    try {
        // Attempt scraping with retries
        while (retryCount < maxRetries) {
            console.log('iteration number: ', retryCount);
            try {
                const { jobListings } = await performScraping();
                console.log('Scraping successful.');
                return NextResponse.json({ data: jobListings, count: jobListings.length }, { status: 200 });
            } catch (error) {
                if (puppeteer.TimeoutError) { // Corrected line
                    console.error('Navigation timeout occurred. Retrying...');
                    retryCount++;
                    // You can add additional retry logic here, such as refreshing the page
                } else {
                    console.error('An error occurred:', error);
                    return NextResponse.json({ message: error.message }, { status: 500 });
                }
            }
        }
    
        // If all retries fail, log an error and return an error response
        console.error(`Reached maximum retries (${maxRetries}). Could not scrape.`);
        return NextResponse.json({ message: 'Maximum retries reached. Could not scrape.' }, { status: 500 });
    } catch (error) {
        console.log('Error Occurred:', error);
        return NextResponse.json({ message: error.message }, { status: 500 });
    } finally {
        await page.close();
        await browser.close();
    }
    
}
