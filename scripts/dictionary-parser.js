const searchBox = document.getElementById("textbox");
const resultBox = document.getElementById("resultbox");
const wordBox = document.getElementById("word");

const langFromSel = document.getElementById("languagesFrom");
const langToSel = document.getElementById("languagesTo");
const actionSel = document.getElementById("action");

const hideDefsCheck = document.getElementById("hide-defs");
const hideDefsLabel = document.getElementById("hide-defs-label");
const separateSynsCheck = document.getElementById("separate-syns");
const separateSynsLabel = document.getElementById("separate-syns-label");

const langArr = ["en","es","fr","ru"];
// synonym/define are the same fetch request
const actArr = ["def","syn","trans"]; 
const actNameArr = ["Define","Synonym","Translate",];

let currentWord = "";

//placeholder function for more complex logics
function updatePage() {
    let dict = dicts[`${langFromSel.value}${getLangToSelValue()}${getActionSelValue()}`]
    if (dict === undefined) {
        displayTempMessage("No dictionary exists for that selection");
    } else {
        prettyPrint(currentWord,dict[currentWord]);
    }
    //printResult(word,JSON.stringify(dicts[`${langFromSel.value}${getLangToSelValue()}${getActionSelValue()}`][word]));
}

// make the result look better
const posArr = {
        n: "noun",
        v: "verb",
        a: "adjective",
        s: "adjective", // "adjective satellite" --might be in my code, might not
        r: "adverb"
    }

function clearOldResult(id="container") {
    document.getElementById(id)?.remove();
}

function displayTempMessage(message, id="container") {
    clearOldResult();
    container = document.createElement("span");
    container.id = id;
    container.textContent = message;
    resultBox.appendChild(container);
}

function prettyPrintDef(word,jsonObj,container) {
    for (const [key, value] of Object.entries(jsonObj)) {
        const definitionSpan = document.createElement("li");
        definitionSpan.textContent = value.at(1);
        definitionSpan.classList.add("definition");
        const listElement = definitionSpan;
        container.appendChild(definitionSpan);

        const posSpan = document.createElement("span");
        posSpan.textContent = " (" + posArr[key.slice(-4,-3)] + ")";
        posSpan.classList.add("pos");
        listElement.appendChild(posSpan);
        listElement.appendChild(document.createElement("br"));
        if (value.at(2).length > 0) {
            const exampleList = document.createElement("ul");
            for (const example of value.at(2)) {
                const exampleElement = document.createElement("li");
                exampleElement.textContent = example;
                exampleElement.classList.add("example");
                exampleList.appendChild(exampleElement);
            }
            listElement.appendChild(exampleList);
        }
    }
}

function prettyPrintSyn(word,jsonObj,container) {
    let listElement;
    let currentPOS;
    let existingSynonymSet = new Set();

    for (const [key, value] of Object.entries(jsonObj)) {
        if (value.at(0).length <= 1) {
            continue;
        }
        let thisPOS = posArr[key.slice(-4,-3)];
        if (!hideDefsCheck.checked) {
            const definitionSpan = document.createElement("li");
            definitionSpan.textContent = value.at(1);
            definitionSpan.classList.add("definition");
            listElement = definitionSpan;
            container.appendChild(definitionSpan);

            const posSpan = document.createElement("span");
            posSpan.textContent = " (" + thisPOS + ")";
            posSpan.classList.add("pos");
            listElement.appendChild(posSpan);
            listElement.appendChild(document.createElement("br"));
        } else {
            if (currentPOS !== thisPOS || separateSynsCheck.checked) {
                currentPOS = thisPOS;
                existingSynonymSet.clear();

                listElement = document.createElement("li");
                container.appendChild(listElement);

                const posSpan = document.createElement("span");
                posSpan.textContent = " (" + thisPOS + ")";
                posSpan.classList.add("pos");
                listElement.appendChild(posSpan);
                listElement.appendChild(document.createElement("br"));
            }
        }
        if (value.at(0).length > 1) {
            const synonymList = document.createElement("ul");
            for (const synonym of value.at(0)) {
                if (synonym === word ) { continue; }
                if (existingSynonymSet.has(synonym)) { continue; }
                if (hideDefsCheck.checked) { existingSynonymSet.add(synonym); }
                
                const synonymElement = document.createElement("li");
                synonymElement.textContent = synonym;
                synonymElement.classList.add("synonym");
                synonymList.appendChild(synonymElement);
            }
            listElement.appendChild(synonymList);
        }
    }
}

function prettyPrintTrans(word,jsonObj,container) {
    let listElement;
    let currentPOS;
    let existingTranslationSet = new Set();
    for (const [key, value] of Object.entries(jsonObj)) {
        let thisPOS = posArr[key.slice(-4,-3)];
        if (!hideDefsCheck.checked) {
            const definitionSpan = document.createElement("li");
            definitionSpan.textContent = value.at(1);
            definitionSpan.classList.add("definition");
            listElement = definitionSpan;
            container.appendChild(definitionSpan);

            const posSpan = document.createElement("span");
            posSpan.textContent = " (" + thisPOS + ")";
            posSpan.classList.add("pos");
            listElement.appendChild(posSpan);
        } else {
            if (currentPOS !== thisPOS || separateSynsCheck.checked) {
                currentPOS = thisPOS;
                existingTranslationSet.clear();

                listElement = document.createElement("li");
                container.appendChild(listElement);

                const posSpan = document.createElement("span");
                posSpan.textContent = " (" + thisPOS + ")";
                posSpan.classList.add("pos");
                listElement.appendChild(posSpan);
            }
        }

        const translationList = document.createElement("ul");
        for (const translation of value.at(0)) {
            if (translation === word ) { continue; }
            if (existingTranslationSet.has(translation)) { continue; }
            if (hideDefsCheck.checked) { existingTranslationSet.add(translation); }
            const translationElement = document.createElement("li");
            translationElement.textContent = translation;
            translationElement.classList.add("synonym");
            translationList.appendChild(translationElement);
        }
        listElement.appendChild(translationList);

    }
}

function prettyPrint(word,jsonObj) {
    if (jsonObj === undefined) { 
        displayTempMessage("Word not in dictionary");
        return;
    }
    clearOldResult();

    const containerElement = document.createElement("ol");
    containerElement.id = "container";
    resultBox.appendChild(containerElement);

    const wordSpan = document.createElement("span");
    wordSpan.textContent = word;
    wordSpan.classList.add("sense");
    containerElement.appendChild(wordSpan);
    
    switch (actionSel.value) {
        case "def":
            prettyPrintDef(word,jsonObj,containerElement);
            break;
        case "syn":
            prettyPrintSyn(word,jsonObj,containerElement);
            break;
        case "trans":
            prettyPrintTrans(word,jsonObj,containerElement);
            break;
        default:
            console.warn("Result printing failed: "+actionSel.value+" not expected");
    }
    //no formatting:
    //return JSON.stringify(jsonObj);
}
// sample output:
//  {"definition.n.01":
//      [["definition"],
//      "a concise explanation of the meaning of a word or phrase or symbol",
//      []],
//  "definition.n.02":
//      [["definition"],
//      "clarity of outline",
//      ["exercise had given his muscles superior definition"]]}

// update page with result
function printResult(word,definition) {
    wordBox.textContent = word;
    resultBox.textContent = definition;
}

// initial page setup
document.addEventListener('DOMContentLoaded', startup);

function getActionSelValue() {
    if (actionSel.value === "syn") {
        return "def";
    } else {
        return actionSel.value;
    }
}

function getLangToSelValue() {;
    if (getActionSelValue() === "trans") {
        return langToSel.value;
    } else {
        return langFromSel.value;
    }
}

function startup() {
    createSelectorFromArray(langFromSel,langArr,langArr);
    createSelectorFromArray(langToSel,langArr,langArr);
    createSelectorFromArray(actionSel,actArr,actNameArr);
    langToSel.hidden = true;
    hideDefsCheck.hidden = true;
    hideDefsLabel.hidden = true;
    separateSynsCheck.hidden = true;
    separateSynsLabel.hidden = true;
    //console.log(langFromSel.value,getActionSelValue());
    requestDict(langFromSel.value,getLangToSelValue(),getActionSelValue());
}

function createSelectorFromArray(selector,valueArray,textArray) {
    let currentOption;
    for (let i=0; i<valueArray.length; i++) {
        currentOption = document.createElement("option");
        currentOption.value = (valueArray[i]);
        currentOption.textContent = textArray[i];
        selector.appendChild(currentOption);
    }
}

// receive injected script
chrome.runtime.onMessage.addListener((message) => {
    if (message.type === "SELECTED_TEXT") {
        //console.log(message.text);
        currentWord = message.text;
        updatePage();
    }
});

// input box and options panel
searchBox.addEventListener("input", (event) => {
    currentWord = event.target.value.toLowerCase();
    updatePage();
});

hideDefsCheck.addEventListener("change", (event) => {
    if (hideDefsCheck.checked) {
        separateSynsCheck.hidden = false;
        separateSynsLabel.hidden = false;
    } else {
        separateSynsCheck.hidden = true;
        separateSynsLabel.hidden = true;
        //separateSynsCheck.checked = false;
    }
    updatePage();
});

separateSynsCheck.addEventListener("change", (event) => {
    updatePage();
});

//event when selectors' values change -> load a new dictionary
langFromSel.addEventListener('change', (event) => {
    requestDict(event.target.value,getLangToSelValue(),getActionSelValue());
    updatePage();
});
langToSel.addEventListener('change', (event) => {
    requestDict(langFromSel.value,event.target.value,getActionSelValue());
    updatePage();
});
actionSel.addEventListener('change', (event) => {
    if (event.target.value === "def") {
        hideDefsCheck.hidden = true;
        hideDefsLabel.hidden = true;
            separateSynsCheck.hidden = true;
            separateSynsLabel.hidden = true;
    } else {
        hideDefsCheck.hidden = false;
        hideDefsLabel.hidden = false;
        if (hideDefsCheck.checked) {
            separateSynsCheck.hidden = false;
            separateSynsLabel.hidden = false;
        }
    }
    if (event.target.value === "trans") {
        langToSel.hidden = false;
    } else {
        langToSel.hidden = true;
    }
    requestDict(langFromSel.value,langFromSel.value,getActionSelValue());
    updatePage();
});

//receive dictionaries
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "DICT") {
    // console.log("Dict received:",message.dict);
    storeDict(message.dict,message.from,message.to,message.action);
    updatePage();
  }
}); 

const availableDicts = new Set([
    "defenen",
    "transenes",
    "transesen",
]);

function requestDict(fromP,toP,actionP) {
    let newToP = toP;
    if (actionP !== "trans") {
        newToP = fromP;
    } else if (fromP === toP) {
        return;
    }
    if (dicts[`${fromP}${newToP}${actionP}`] !== undefined) {
        //console.log("Dict already loaded:",fromP,newToP,actionP);
        return;
    } else if (!availableDicts.has(actionP + newToP + fromP)) {
        //console.log("Dict not available:", actionP + newToP + fromP);
        return;
    } else {
        chrome.runtime.sendMessage({ 
                type: "LOAD_DICT", 
                from: fromP,
                to: newToP,
                action: actionP, 
                });
        displayTempMessage("Loading...");
    }
}

//store dictionaries
const dicts = {};

function storeDict(dict,from,to,action) {
    //console.log(from,to,action);
    dicts[`${from}${to}${action}`] = dict;
}