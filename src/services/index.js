// const puppeteer = require('puppeteer');
// const fs = require('fs');

// async function signInAndSaveCookies () {
//     const url = `https://www.linkedin.com/checkpoint/lg/sign-in-another-account`
//     const browser = await puppeteer.launch({
//         headless: 'new',
//         args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-gpu'],
//         timeout: 60000
//     });
//     const page = await browser.newPage();

//     try {
//         await page.goto(url);
//         await new Promise((resolve) => setTimeout(resolve, 3000));
//         await page.type('#username', email, { delay: 100 })
//         await new Promise((resolve) => setTimeout(resolve, 1000));
//         await page.type('#password', password, { delay: 100 })
//         await new Promise((resolve) => setTimeout(resolve, 1000));
//         await page.click('button[type=submit]')
//         await page.waitForNavigation()
//     } catch (error) {
//         console.log('error while saving credentials to cache: ', error)
//     }finally{
//         await page.close()
//         await browser.close()
//     }

//     const cookies = await page.cookies();
//     fs.writeFileSync('cookies.json', JSON.stringify(cookies, null, 2));

//     await browser.close();
// }

// export {
//     signInAndSaveCookies
// }