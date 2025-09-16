function timeSpanFilter(data) {
  const filteredData = data.filter(element => {
    const splittedText = element.postingTime.split(" ");
    if (splittedText) {
      if ((parseInt(splittedText[0]) > 1 && (splittedText[1] === 'weeks' || splittedText[1] === 'week'))
        || (parseInt(splittedText[0]) >= 1 && (splittedText[1] === 'months' || splittedText[1] === 'month'))
        || (splittedText[1] === 'year' || splittedText[1] === 'years')) {
        return false; // Keep the item
      }
    }
    return true; // Exclude the item
  });
  return filteredData;
}

function randomNumberForJob(){
  const min = 1000000000;
  const max = 9999999999;
  const randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;
  return randomNumber;
}

function percentEncodedString(inputString) {
  const specialCharacters = {
    '!': '%21',
    '#': '%23',
    '$': '%24',
    '%': '%25',
    '&': '%26',
    "'": '%27',
    '(': '%28',
    ')': '%29',
    '*': '%2A',
    '+': '%2B',
    ',': '%2C',
    '/': '%2F',
    ':': '%3A',
    ';': '%3B',
    '=': '%3D',
    '?': '%3F',
    '@': '%40',
    '[': '%5B',
    ']': '%5D',
    ' ': '%20',
    '"': '%22',
  };
  const encodedString = inputString.replace(/[!#$%&'()*+,\/:;=?@\[\] "]/g, (match) => specialCharacters[match] || match);
  return encodedString
}


export {
  timeSpanFilter,
  randomNumberForJob,
  percentEncodedString,
}