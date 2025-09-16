import OS from 'os'

const detectPlatform = () => {
    if (OS.platform() === 'linux') {
        return '/usr/bin/chromium-browser'
    } else if (OS.platform() === 'darwin') {
        return '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    } else if (OS.platform === 'win32') {
        return 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'
    }
}

export {
    detectPlatform,
}