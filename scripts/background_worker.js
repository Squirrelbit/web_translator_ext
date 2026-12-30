// this "wakes the worker up when an event fires" by "registering it at the top of the DOM"
// chrome.runtime.onInstalled.addListener((details) => {
//   console.log("Extension installed:", details.reason);
// });

// this makes the extension open the sidePanel by default
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })

//This should be run in a web worker

async function define(word,lang) {
    return dict[word];
}

async function openJSONFile(fileName) {
    const jsonFileUrl = chrome.runtime.getURL(fileName);
    console.log(fileName);
    // Fetch and open the JSON data
    return fetch(jsonFileUrl)
    .then((response) => {
        if (!response.ok) {
            throw new Error('Failed to fetch local extension JSON');
        }
        return response.json(); // Parses JSON into a JS object
    })
    .then((dict) => {
        console.log("Dictionary at",fileName,"loaded");
        // console.log(dict["absent"])
        return dict
    })
    // .then((result) => {
    //     console.log(result);
    //     return JSON.parse(result); //only necessary from json string -> obj
    // })
    .catch((error) => console.error('Error reading JSON:', fileName, error.message));
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  openJSONFile(`scripts/dicts/${message.action}${message.from}${message.to}.json`).then((result) => {
            //console.log("dict:", result);
            chrome.runtime.sendMessage({
                type: "DICT",
                dict: result,
                from: message.from,
                to: message.to,
                action: message.action,
            });
        });
  //return true;
});

// Pass data from injected script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "SELECTED_TEXT") {
    chrome.runtime.sendMessage(message);
    //sendResponse({ status: "success" });
  }
});


// chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
//   // Check that the page has completely finished loading and has a valid URL
//   if (changeInfo.status === 'complete' && tab.url && tab.url.startsWith('http')) {
//     console.log('Page finished loading:', tab.url);
//     chrome.runtime.sendMessage({ 
//             type: "dictionary", 
//             text: selection 
//             });
//         }
// }

//console.log(define("cat"));

// define function
// input origin language and word
// open json file
// find that word
// for each word sense:
// return definition and example

// synonym function
// input origin language and word
// open json
// find
// for each word sense:
// include definition and example
// include synonyms

// translation function
// input origin language, word, and result language
// open json
// find
// for each word sense
// include definition and example
// include result word(s)

// injected script to fire when word clicked on



// do i parse the file once or every time the person clicks
// i think do it once at the start because 17kb isn't a lot to hold in memory 
// -- it's either that or a multi-second lag while it searches for the word