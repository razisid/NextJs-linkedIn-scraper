const dns = require('node:dns')

dns.lookup('www.google.com', (err, address, family)=>{
    console.log(`error: ${err}  \n address: ${address} \n family: ${family}`)
})