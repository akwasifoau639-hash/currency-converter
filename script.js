const amountInput = document.getElementById("amount");
const resultBox = document.getElementById("result");
const rateBox = document.getElementById("rate");
const keypad = document.getElementById("keypad");
const swapButton = document.getElementById("swapButton");

const currencyUI = {
from: {
flag: document.getElementById("fromFlag"),
code: document.getElementById("fromCode"),
name: document.getElementById("fromName"),
search: document.getElementById("fromSearch"),
options: document.getElementById("fromOptions"),
panel: document.getElementById("fromPanel")
},
to: {
flag: document.getElementById("toFlag"),
code: document.getElementById("toCode"),
name: document.getElementById("toName"),
search: document.getElementById("toSearch"),
options: document.getElementById("toOptions"),
panel: document.getElementById("toPanel")
}
};

const RATE_STORAGE_KEY = "fosuCurrencyConverterRatesV1";

let rates = null;
let countries = [];
let countryListFailed = false;
let firstNumber = null;
let operator = null;
let waitingForNumber = false;
let ratesUpdatedAt = null;
let usingSavedRates = false;
let refreshingRates = false;

let selectedCurrencies = {
from: { code: "USD", country: "US" },
to: { code: "GHS", country: "GH" }
};

const knownNames = {
USD: "US Dollar", GHS: "Ghanaian Cedi", EUR: "Euro",
GBP: "British Pound", NGN: "Nigerian Naira",
XOF: "West African CFA Franc", XAF: "Central African CFA Franc",
XCD: "East Caribbean Dollar", XPF: "CFP Franc",
CNY: "Chinese Yuan", JPY: "Japanese Yen",
INR: "Indian Rupee", CAD: "Canadian Dollar",
AUD: "Australian Dollar", NZD: "New Zealand Dollar",
CHF: "Swiss Franc", ZAR: "South African Rand",
KRW: "South Korean Won", AED: "UAE Dirham",
TRY: "Turkish Lira", KES: "Kenyan Shilling",
UGX: "Ugandan Shilling", TZS: "Tanzanian Shilling",
RWF: "Rwandan Franc", ETB: "Ethiopian Birr",
EGP: "Egyptian Pound", MAD: "Moroccan Dirham",
DZD: "Algerian Dinar", TND: "Tunisian Dinar",
BRL: "Brazilian Real", MXN: "Mexican Peso",
ARS: "Argentine Peso", CLP: "Chilean Peso",
COP: "Colombian Peso", PEN: "Peruvian Sol",
SGD: "Singapore Dollar", HKD: "Hong Kong Dollar",
TWD: "New Taiwan Dollar", THB: "Thai Baht",
MYR: "Malaysian Ringgit", IDR: "Indonesian Rupiah",
PHP: "Philippine Peso", PKR: "Pakistani Rupee",
BDT: "Bangladeshi Taka", LKR: "Sri Lankan Rupee",
NPR: "Nepalese Rupee", SAR: "Saudi Riyal",
QAR: "Qatari Riyal", KWD: "Kuwaiti Dinar",
BHD: "Bahraini Dinar", OMR: "Omani Rial",
JOD: "Jordanian Dinar", ILS: "Israeli New Shekel",
PLN: "Polish Zloty", CZK: "Czech Koruna",
HUF: "Hungarian Forint", RON: "Romanian Leu",
BGN: "Bulgarian Lev", SEK: "Swedish Krona",
NOK: "Norwegian Krone", DKK: "Danish Krone",
ISK: "Icelandic Krona", RUB: "Russian Ruble",
UAH: "Ukrainian Hryvnia", GEL: "Georgian Lari",
AZN: "Azerbaijani Manat", KZT: "Kazakhstani Tenge",
UZS: "Uzbekistani Som", VND: "Vietnamese Dong",
MMK: "Myanmar Kyat", KHR: "Cambodian Riel",
LAK: "Lao Kip", MNT: "Mongolian Tugrik",
AFN: "Afghan Afghani", IRR: "Iranian Rial",
IQD: "Iraqi Dinar", LYD: "Libyan Dinar",
SDG: "Sudanese Pound", SOS: "Somali Shilling",
GMD: "Gambian Dalasi", GNF: "Guinean Franc",
SLL: "Sierra Leonean Leone", LRD: "Liberian Dollar",
CVE: "Cape Verdean Escudo", MUR: "Mauritian Rupee",
SCR: "Seychellois Rupee", BWP: "Botswana Pula",
NAD: "Namibian Dollar", SZL: "Swazi Lilangeni",
LSL: "Lesotho Loti", MWK: "Malawian Kwacha",
ZMW: "Zambian Kwacha", AOA: "Angolan Kwanza",
MZN: "Mozambican Metical", MGA: "Malagasy Ariary",
XCG: "Caribbean Guilder", JMD: "Jamaican Dollar",
TTD: "Trinidad and Tobago Dollar", BBD: "Barbadian Dollar",
BSD: "Bahamian Dollar", BZD: "Belize Dollar",
GYD: "Guyanese Dollar", SRD: "Surinamese Dollar",
UYU: "Uruguayan Peso", PYG: "Paraguayan Guarani",
BOB: "Bolivian Boliviano", VES: "Venezuelan Bolívar",
DOP: "Dominican Peso", GTQ: "Guatemalan Quetzal",
HNL: "Honduran Lempira", NIO: "Nicaraguan Córdoba",
CRC: "Costa Rican Colón", PAB: "Panamanian Balboa",
FJD: "Fijian Dollar", PGK: "Papua New Guinean Kina",
WST: "Samoan Tala", TOP: "Tongan Paʻanga",
VUV: "Vanuatu Vatu", SBD: "Solomon Islands Dollar",
KPW: "North Korean Won", ALL: "Albanian Lek",
BAM: "Bosnia-Herzegovina Convertible Mark",
MKD: "Macedonian Denar", MDL: "Moldovan Leu",
BYN: "Belarusian Ruble", AMD: "Armenian Dram",
KGS: "Kyrgyzstani Som", TJS: "Tajikistani Somoni",
TMT: "Turkmenistani Manat", MVR: "Maldivian Rufiyaa",
BTN: "Bhutanese Ngultrum", FKP: "Falkland Islands Pound",
GIP: "Gibraltar Pound", IMP: "Manx Pound",
JEP: "Jersey Pound", SHP: "Saint Helena Pound",
ERN: "Eritrean Nakfa", DJF: "Djiboutian Franc",
KMF: "Comorian Franc", MRU: "Mauritanian Ouguiya",
STN: "São Tomé and Príncipe Dobra",
BIF: "Burundian Franc", CDF: "Congolese Franc",
MOP: "Macanese Pataca", AWG: "Aruban Florin",
ANG: "Netherlands Antillean Guilder",
KYD: "Cayman Islands Dollar", CUP: "Cuban Peso",
HTG: "Haitian Gourde", XDR: "Special Drawing Rights",
BTC: "Bitcoin", ETH: "Ethereum"
};

const countryAliases = {
us: "united states",
usa: "united states",
america: "united states",
uk: "united kingdom",
britain: "united kingdom",
"great britain": "united kingdom",
england: "united kingdom",
uae: "united arab emirates",
"ivory coast": "cote divoire",
"south korea": "south korea",
"czech republic": "czechia",
euro: "euro",
euros: "euro",
dollar: "dollar",
dollars: "dollar",
pound: "pound",
pounds: "pound",
cedi: "cedi",
cedis: "cedi",
yen: "yen",
yuan: "yuan",
rupee: "rupee",
rupees: "rupee",
franc: "franc",
francs: "franc",
naira: "naira",
rand: "rand",
dirham: "dirham",
bitcoin: "bitcoin",
ethereum: "ethereum"
};

const fallbackCurrencies = [
["US", "United States", "USD"],
["GH", "Ghana", "GHS"],
["GB", "United Kingdom", "GBP"],
["EU", "European Union", "EUR"],
["NG", "Nigeria", "NGN"],
["CN", "China", "CNY"],
["JP", "Japan", "JPY"],
["IN", "India", "INR"],
["CA", "Canada", "CAD"],
["AU", "Australia", "AUD"],
["NZ", "New Zealand", "NZD"],
["CH", "Switzerland", "CHF"],
["ZA", "South Africa", "ZAR"],
["KR", "South Korea", "KRW"],
["AE", "United Arab Emirates", "AED"],
["TR", "Türkiye", "TRY"],
["KE", "Kenya", "KES"],
["UG", "Uganda", "UGX"],
["TZ", "Tanzania", "TZS"],
["RW", "Rwanda", "RWF"],
["ET", "Ethiopia", "ETB"],
["EG", "Egypt", "EGP"],
["MA", "Morocco", "MAD"],
["DZ", "Algeria", "DZD"],
["TN", "Tunisia", "TND"],
["BR", "Brazil", "BRL"],
["MX", "Mexico", "MXN"],
["AR", "Argentina", "ARS"],
["CL", "Chile", "CLP"],
["CO", "Colombia", "COP"],
["PE", "Peru", "PEN"],
["SG", "Singapore", "SGD"],
["HK", "Hong Kong", "HKD"],
["TW", "Taiwan", "TWD"],
["TH", "Thailand", "THB"],
["MY", "Malaysia", "MYR"],
["ID", "Indonesia", "IDR"],
["PH", "Philippines", "PHP"],
["PK", "Pakistan", "PKR"],
["BD", "Bangladesh", "BDT"],
["LK", "Sri Lanka", "LKR"],
["NP", "Nepal", "NPR"],
["SA", "Saudi Arabia", "SAR"],
["QA", "Qatar", "QAR"],
["KW", "Kuwait", "KWD"],
["BH", "Bahrain", "BHD"],
["OM", "Oman", "OMR"],
["JO", "Jordan", "JOD"],
["IL", "Israel", "ILS"],
["PL", "Poland", "PLN"],
["CZ", "Czechia", "CZK"],
["HU", "Hungary", "HUF"],
["RO", "Romania", "RON"],
["BG", "Bulgaria", "BGN"],
["SE", "Sweden", "SEK"],
["NO", "Norway", "NOK"],
["DK", "Denmark", "DKK"],
["IS", "Iceland", "ISK"],
["RU", "Russia", "RUB"],
["UA", "Ukraine", "UAH"],
["GE", "Georgia", "GEL"],
["AZ", "Azerbaijan", "AZN"],
["KZ", "Kazakhstan", "KZT"],
["UZ", "Uzbekistan", "UZS"],
["VN", "Vietnam", "VND"],
["MM", "Myanmar", "MMK"],
["KH", "Cambodia", "KHR"],
["LA", "Laos", "LAK"],
["MN", "Mongolia", "MNT"],
["AF", "Afghanistan", "AFN"],
["IR", "Iran", "IRR"],
["IQ", "Iraq", "IQD"],
["LY", "Libya", "LYD"],
["SD", "Sudan", "SDG"],
["SO", "Somalia", "SOS"],
["GM", "Gambia", "GMD"],
["GN", "Guinea", "GNF"],
["SL", "Sierra Leone", "SLL"],
["LR", "Liberia", "LRD"],
["CV", "Cabo Verde", "CVE"],
["MU", "Mauritius", "MUR"],
["SC", "Seychelles", "SCR"],
["BW", "Botswana", "BWP"],
["NA", "Namibia", "NAD"],
["SZ", "Eswatini", "SZL"],
["LS", "Lesotho", "LSL"],
["MW", "Malawi", "MWK"],
["ZM", "Zambia", "ZMW"],
["AO", "Angola", "AOA"],
["MZ", "Mozambique", "MZN"],
["MG", "Madagascar", "MGA"],
["JM", "Jamaica", "JMD"],
["TT", "Trinidad and Tobago", "TTD"],
["BB", "Barbados", "BBD"],
["BS", "Bahamas", "BSD"],
["BZ", "Belize", "BZD"],
["GY", "Guyana", "GYD"],
["SR", "Suriname", "SRD"],
["UY", "Uruguay", "UYU"],
["PY", "Paraguay", "PYG"],
["BO", "Bolivia", "BOB"],
["VE", "Venezuela", "VES"],
["DO", "Dominican Republic", "DOP"],
["GT", "Guatemala", "GTQ"],
["HN", "Honduras", "HNL"],
["NI", "Nicaragua", "NIO"],
["CR", "Costa Rica", "CRC"],
["PA", "Panama", "PAB"],
["FJ", "Fiji", "FJD"],
["PG", "Papua New Guinea", "PGK"],
["WS", "Samoa", "WST"],
["TO", "Tonga", "TOP"],
["VU", "Vanuatu", "VUV"],
["SB", "Solomon Islands", "SBD"],
["AL", "Albania", "ALL"],
["BA", "Bosnia and Herzegovina", "BAM"],
["MK", "North Macedonia", "MKD"],
["MD", "Moldova", "MDL"],
["BY", "Belarus", "BYN"],
["AM", "Armenia", "AMD"],
["KG", "Kyrgyzstan", "KGS"],
["TJ", "Tajikistan", "TJS"],
["TM", "Turkmenistan", "TMT"],
["MV", "Maldives", "MVR"],
["BT", "Bhutan", "BTN"],
["FK", "Falkland Islands", "FKP"],
["GI", "Gibraltar", "GIP"],
["ER", "Eritrea", "ERN"],
["DJ", "Djibouti", "DJF"],
["KM", "Comoros", "KMF"],
["MR", "Mauritania", "MRU"],
["ST", "São Tomé and Príncipe", "STN"],
["BI", "Burundi", "BIF"],
["CD", "Democratic Republic of the Congo", "CDF"],
["MO", "Macao", "MOP"],
["AW", "Aruba", "AWG"],
["KY", "Cayman Islands", "KYD"],
["CU", "Cuba", "CUP"],
["HT", "Haiti", "HTG"]
];

function normalize(value) {
return String(value || "")
.toLowerCase()
.normalize("NFD")
.replace(/[\u0300-\u036f]/g, "")
.replace(/[’']/g, "")
.replace(/[^a-z0-9]+/g, " ")
.trim();
}

function countryCodeToFlag(code) {
code = String(code || "").toUpperCase();

if (!/^[A-Z]{2}$/.test(code)) return "";  

return String.fromCodePoint(  
    ...[...code].map(ch => 127397 + ch.charCodeAt(0))  
);

}

function displayFlag(element, countryCode) {
if (!element) return;

const code = String(countryCode || "").toUpperCase();  

if (!/^[A-Z]{2}$/.test(code)) {  
    element.textContent = "🌐";  
    return;  
}  

const flagURL =  
    "https://flagcdn.com/w80/" + code.toLowerCase() + ".png";  

const fallbackEmoji = countryCodeToFlag(code);  

if (element.tagName === "IMG") {  
    element.alt = code + " flag";  
    element.style.objectFit = "cover";  

    element.onerror = function () {  
        this.onerror = null;  
        this.removeAttribute("src");  
        this.alt = fallbackEmoji;  
    };  

    element.src = flagURL;  
    return;  
}  

element.replaceChildren();  

const image = document.createElement("img");  
image.src = flagURL;  
image.alt = code + " flag";  
image.loading = "lazy";  
image.style.width = "100%";  
image.style.height = "100%";  
image.style.objectFit = "cover";  
image.style.display = "block";  
image.style.borderRadius = "inherit";  

image.onerror = function () {  
    const fallback = document.createElement("span");  
    fallback.textContent = fallbackEmoji;  
    fallback.style.fontSize = "26px";  
    element.replaceChildren(fallback);  
};  

element.appendChild(image);

}

function getCurrencyName(code) {
if (knownNames[code]) return knownNames[code];

try {  
    const names = new Intl.DisplayNames(["en"], {  
        type: "currency"  
    });  
    const name = names.of(code);  

    if (name && name !== code) return name;  
} catch (error) {  
    // Fall back to the currency code.  
}  

return code;

}

function getCountryForSide(side) {
return countries.find(country =>
country.cca2 === selectedCurrencies[side].country
);
}

function updateCurrencyDisplay(side) {
const selection = selectedCurrencies[side];
const ui = currencyUI[side];
const country = getCountryForSide(side);

ui.code.textContent = selection.code;  
ui.name.textContent = country  
    ? country.name.common  
    : getCurrencyName(selection.code);  

displayFlag(ui.flag, selection.country);

}

function updateCurrencyDisplays() {
updateCurrencyDisplay("from");
updateCurrencyDisplay("to");
}

function closeOptions(side) {
currencyUI[side].options.hidden = true;
currencyUI[side].search.setAttribute("aria-expanded", "false");
}

function closeAllOptions(except = null) {
["from", "to"].forEach(side => {
if (side !== except) closeOptions(side);
});
}

function makeFallbackCountries() {
const countryMap = new Map();

fallbackCurrencies.forEach(([cca2, countryName, code]) => {  
    const existing = countryMap.get(cca2) || {  
        name: { common: countryName, official: countryName },  
        cca2,  
        cca3: "",  
        currencies: {}  
    };  

    existing.currencies[code] = {  
        name: getCurrencyName(code),  
        symbol: ""  
    };  

    countryMap.set(cca2, existing);  
});  

return [...countryMap.values()];

}

/* COPY RESULT BUTTON */

function createCopyResultButton() {
if (document.getElementById("copyResultButton")) return;

const button = document.createElement("button");  
button.id = "copyResultButton";  
button.type = "button";  
button.textContent = "Copy Result";  
button.setAttribute("aria-label", "Copy converted result to clipboard");  

Object.assign(button.style, {  
    display: "block",  
    width: "100%",  
    marginTop: "12px",  
    padding: "12px 16px",  
    border: "1px solid rgba(255,255,255,0.18)",  
    borderRadius: "12px",  
    background: "#252b3b",  
    color: "#ffffff",  
    fontSize: "15px",  
    fontWeight: "600",  
    cursor: "pointer",  
    transition: "opacity 0.2s ease"  
});  

button.addEventListener("click", copyConversionResult);  

resultBox.insertAdjacentElement("afterend", button);

}

function getCopyText() {
const amountText = amountInput.value.trim();
const amount = Number(amountText);
const from = selectedCurrencies.from.code;
const to = selectedCurrencies.to.code;
const resultText = resultBox.textContent.trim();

if (  
    !rates ||  
    amountText === "" ||  
    !Number.isFinite(amount) ||  
    amount < 0 ||  
    !Number(rates[from]) ||  
    !Number(rates[to]) ||  
    !resultText ||  
    !/^-?[\d,]+(?:\.\d+)?$/.test(resultText)  
) {  
    return "";  
}  

return `${amountText} ${from} = ${resultText} ${to}`;

}

async function copyConversionResult() {
const button = document.getElementById("copyResultButton");
const textToCopy = getCopyText();

if (!textToCopy) {  
    button.textContent = "No result to copy";  
    button.disabled = true;  

    setTimeout(() => {  
        button.textContent = "Copy Result";  
        button.disabled = false;  
    }, 1600);  

    return;  
}  

try {  
    if (navigator.clipboard && window.isSecureContext) {  
        await navigator.clipboard.writeText(textToCopy);  
    } else {  
        copyUsingFallback(textToCopy);  
    }  

    button.textContent = "Copied!";  
} catch (error) {  
    try {  
        copyUsingFallback(textToCopy);  
        button.textContent = "Copied!";  
    } catch (fallbackError) {  
        console.error("Copy failed:", fallbackError);  
        button.textContent = "Copy failed — try again";  
    }  
}  

setTimeout(() => {  
    button.textContent = "Copy Result";  
}, 1800);

}

function copyUsingFallback(text) {
const temporaryInput = document.createElement("textarea");
temporaryInput.value = text;
temporaryInput.setAttribute("readonly", "");
temporaryInput.style.position = "fixed";
temporaryInput.style.opacity = "0";
temporaryInput.style.pointerEvents = "none";

document.body.appendChild(temporaryInput);  
temporaryInput.select();  
temporaryInput.setSelectionRange(0, temporaryInput.value.length);  

const successful = document.execCommand("copy");  
temporaryInput.remove();  

if (!successful) {  
    throw new Error("Browser could not copy the result");  
}

}

/* OFFLINE RATE STORAGE */

function saveRatesLocally(rateData) {
try {
const savedData = {
rates: rateData,
updatedAt: Date.now()
};

localStorage.setItem(  
        RATE_STORAGE_KEY,  
        JSON.stringify(savedData)  
    );  

    ratesUpdatedAt = savedData.updatedAt;  
    usingSavedRates = false;  
    return true;  
} catch (error) {  
    console.warn("Could not save exchange rates locally:", error);  
    return false;  
}

}

function loadSavedRates() {
try {
const stored = localStorage.getItem(RATE_STORAGE_KEY);

if (!stored) return false;  

    const savedData = JSON.parse(stored);  

    if (  
        !savedData ||  
        !savedData.rates ||  
        typeof savedData.rates !== "object" ||  
        !Number(savedData.rates.USD) ||  
        !Number(savedData.rates.GHS)  
    ) {  
        return false;  
    }  

    const cleanedRates = {};  

    Object.entries(savedData.rates).forEach(([code, value]) => {  
        const rate = Number(value);  

        if (  
            /^[A-Z]{3}$/.test(code) &&  
            Number.isFinite(rate) &&  
            rate > 0  
        ) {  
            cleanedRates[code] = rate;  
        }  
    });  

    if (!cleanedRates.USD || !cleanedRates.GHS) {  
        return false;  
    }  

    rates = cleanedRates;  
    ratesUpdatedAt = Number(savedData.updatedAt) || null;  
    usingSavedRates = true;  

    return true;  
} catch (error) {  
    console.warn("Could not read saved exchange rates:", error);  
    return false;  
}

}

function formatUpdateTime(timestamp) {
if (!timestamp) return "unknown time";

try {  
    return new Date(timestamp).toLocaleString([], {  
        year: "numeric",  
        month: "short",  
        day: "numeric",  
        hour: "2-digit",  
        minute: "2-digit"  
    });  
} catch (error) {  
    return new Date(timestamp).toLocaleString();  
}

}

function updateRateStatus() {
if (!rates) {
rateBox.textContent =
"Rates are unavailable. Connect to the internet to load them.";
return;
}

const updated = formatUpdateTime(ratesUpdatedAt);  

if (usingSavedRates) {  
    rateBox.textContent =  
        `Offline — showing saved rates from ${updated}.`;  
} else {  
    rateBox.textContent =  
        `Live rates updated ${updated}.`;  
}

}

function searchCountries(query) {
const q = normalize(query);
const searchTerm = countryAliases[q] || q;
const matches = [];

const sourceCountries = countries.length  
    ? countries  
    : makeFallbackCountries();  

for (const country of sourceCountries) {  
    const countryName = normalize(country.name.common);  
    const officialName = normalize(country.name.official || "");  
    const countryCode = normalize(country.cca2 || "");  
    const threeLetterCountryCode = normalize(country.cca3 || "");  

    const countryMatches =  
        !q ||  
        countryName.includes(searchTerm) ||  
        officialName.includes(searchTerm) ||  
        countryCode === q ||  
        threeLetterCountryCode === q;  

    for (const [code, details] of Object.entries(country.currencies || {})) {  
        if (!rates || !(Number(rates[code]) > 0)) continue;  

        const currencyName = normalize(  
            details.name || getCurrencyName(code)  
        );  
        const standardName = normalize(getCurrencyName(code));  
        const currencyCode = normalize(code);  
        const currencySymbol = normalize(details.symbol || "");  

        const currencyMatches =  
            !q ||  
            currencyCode === q ||  
            currencyCode.includes(q) ||  
            currencyName.includes(q) ||  
            standardName.includes(q) ||  
            (currencySymbol && currencySymbol === q) ||  
            (searchTerm && currencyName.includes(searchTerm)) ||  
            (searchTerm && standardName.includes(searchTerm));  

        if (countryMatches || currencyMatches) {  
            matches.push({  
                code,  
                name: details.name || getCurrencyName(code),  
                symbol: details.symbol || "",  
                country: country.cca2,  
                countryName: country.name.common,  
                officialName: country.name.official || country.name.common,  
                cca3: country.cca3 || "",  
                exactCountry: countryName === searchTerm,  
                exactCode: currencyCode === q,  
                exactCurrency:  
                    currencyName === q ||  
                    standardName === q ||  
                    currencyName === searchTerm ||  
                    standardName === searchTerm  
            });  
        }  
    }  
}  

matches.sort((a, b) =>  
    Number(b.exactCurrency) - Number(a.exactCurrency) ||  
    Number(b.exactCode) - Number(a.exactCode) ||  
    Number(b.exactCountry) - Number(a.exactCountry) ||  
    a.countryName.localeCompare(b.countryName)  
);  

const unique = new Map();  

for (const item of matches) {  
    const key = item.country + ":" + item.code;  

    if (!unique.has(key)) unique.set(key, item);  
}  

return [...unique.values()];

}

function chooseCurrency(side, item) {
if (!rates || !(Number(rates[item.code]) > 0)) return;

selectedCurrencies[side] = {  
    code: item.code,  
    country: item.country  
};  

currencyUI[side].search.value = "";  
closeOptions(side);  
updateCurrencyDisplays();  
convertCurrency();

}

function showCurrencyOptions(side) {
const ui = currencyUI[side];

closeAllOptions(side);  
ui.options.replaceChildren();  

if (!rates) {  
    const message = document.createElement("div");  
    message.className = "no-results";  
    message.textContent = "Connect to the internet to load exchange rates.";  
    ui.options.appendChild(message);  
    ui.options.hidden = false;  
    ui.search.setAttribute("aria-expanded", "true");  
    return;  
}  

const matches = searchCountries(ui.search.value).slice(0, 100);  

if (!matches.length) {  
    const empty = document.createElement("div");  
    empty.className = "no-results";  
    empty.textContent =  
        "No matching supported currency. Try its 3-letter code.";  
    ui.options.appendChild(empty);  
} else {  
    matches.forEach(item => {  
        const button = document.createElement("button");  
        button.type = "button";  
        button.className = "currency-option";  
        button.setAttribute("role", "option");  

        const current = selectedCurrencies[side];  

        if (  
            current.code === item.code &&  
            current.country === item.country  
        ) {  
            button.setAttribute("aria-selected", "true");  
        }  

        const flag = document.createElement("span");  
        flag.className = "option-flag";  
        displayFlag(flag, item.country);  

        const text = document.createElement("span");  
        text.className = "option-text";  

        const codeLabel = document.createElement("span");  
        codeLabel.className = "option-code";  
        codeLabel.textContent = `${item.code} · ${item.countryName}`;  

        const nameLabel = document.createElement("span");  
        nameLabel.className = "option-name";  
        nameLabel.textContent = item.name;  

        text.append(codeLabel, nameLabel);  
        button.append(flag, text);  

        button.addEventListener("click", () => {  
            chooseCurrency(side, item);  
        });  

        ui.options.appendChild(button);  
    });  
}  

ui.options.hidden = false;  
ui.search.setAttribute("aria-expanded", "true");

}

async function loadCountries() {
const url =
"https://restcountries.com/v3.1/all?fields=name,cca2,cca3,currencies";

for (let attempt = 1; attempt <= 2; attempt++) {  
    const controller = new AbortController();  
    const timeout = setTimeout(() => controller.abort(), 10000);  

    try {  
        const response = await fetch(url, {  
            signal: controller.signal,  
            cache: "no-cache"  
        });  

        if (!response.ok) {  
            throw new Error("Country service returned " + response.status);  
        }  

        const data = await response.json();  

        if (!Array.isArray(data) || data.length === 0) {  
            throw new Error("Country list was empty");  
        }  

        const validCountries = data  
            .filter(country =>  
                country.cca2 &&  
                /^[A-Z]{2}$/.test(country.cca2) &&  
                country.name?.common &&  
                country.currencies  
            )  
            .sort((a, b) =>  
                a.name.common.localeCompare(b.name.common)  
            );  

        if (!validCountries.length) {  
            throw new Error("No usable country data was returned");  
        }  

        countries = validCountries;  
        countryListFailed = false;  
        updateCurrencyDisplays();  

        ["from", "to"].forEach(side => {  
            if (!currencyUI[side].options.hidden) {  
                showCurrencyOptions(side);  
            }  
        });  

        return;  
    } catch (error) {  
        console.error(`Country data attempt ${attempt} failed:`, error);  

        if (attempt === 2) {  
            countryListFailed = true;  
            countries = makeFallbackCountries();  
            updateCurrencyDisplays();  

            ["from", "to"].forEach(side => {  
                if (!currencyUI[side].options.hidden) {  
                    showCurrencyOptions(side);  
                }  
            });  
        }  
    } finally {  
        clearTimeout(timeout);  
    }  
}

}

async function loadRates(options = {}) {
if (refreshingRates) return;

refreshingRates = true;  

if (!rates) {  
    rateBox.textContent = "Connecting to live exchange rates...";  
}  

const controller = new AbortController();  
const timeout = setTimeout(() => controller.abort(), 12000);  

try {  
    const response = await fetch(  
        "https://cdn.moneyconvert.net/api/latest.json",  
        {  
            signal: controller.signal,  
            cache: "no-cache"  
        }  
    );  

    if (!response.ok) {  
        throw new Error("Rate service unavailable");  
    }  

    const data = await response.json();  

    if (!data.rates || typeof data.rates !== "object") {  
        throw new Error("Invalid rate data");  
    }  

    const newRates = {};  

    Object.entries(data.rates).forEach(([code, value]) => {  
        const rate = Number(value);  

        if (  
            /^[A-Z]{3}$/.test(code) &&  
            Number.isFinite(rate) &&  
            rate > 0  
        ) {  
            newRates[code] = rate;  
        }  
    });  

    newRates.USD = 1;  

    if (!(Number(newRates.GHS) > 0)) {  
        throw new Error("The rate service did not provide a GHS rate");  
    }  

    rates = newRates;  
    ratesUpdatedAt = Date.now();  
    usingSavedRates = false;  

    saveRatesLocally(newRates);  

    if (!(Number(rates[selectedCurrencies.from.code]) > 0)) {  
        selectedCurrencies.from = { code: "USD", country: "US" };  
    }  

    if (!(Number(rates[selectedCurrencies.to.code]) > 0)) {  
        selectedCurrencies.to = { code: "GHS", country: "GH" };  
    }  

    updateCurrencyDisplays();  
    convertCurrency();  

    ["from", "to"].forEach(side => {  
        if (!currencyUI[side].options.hidden) {  
            showCurrencyOptions(side);  
        }  
    });  
} catch (error) {  
    console.warn("Live exchange rates could not be loaded:", error);  

    if (!rates) {  
        const hasSavedRates = loadSavedRates();  

        if (hasSavedRates) {  
            updateCurrencyDisplays();  
            convertCurrency();  
        } else {  
            resultBox.textContent = "Unavailable";  
            rateBox.textContent =  
                "No saved rates yet. Connect to the internet to load exchange rates.";  
        }  
    } else {  
        usingSavedRates = true;  
        updateRateStatus();  
        convertCurrency();  
    }  

    ["from", "to"].forEach(side => {  
        if (!currencyUI[side].options.hidden) {  
            showCurrencyOptions(side);  
        }  
    });  
} finally {  
    clearTimeout(timeout);  
    refreshingRates = false;  
}

}

function convertCurrency() {
updateCurrencyDisplays();

if (!rates) {  
    resultBox.textContent = "Unavailable";  
    updateRateStatus();  
    return;  
}  

const text = amountInput.value.trim();  
const amount = Number(text);  

if (text === "" || !Number.isFinite(amount) || amount < 0) {  
    resultBox.textContent = "0.00";  
    updateRateStatus();  
    return;  
}  

const from = selectedCurrencies.from.code;  
const to = selectedCurrencies.to.code;  
const fromRate = Number(rates[from]);  
const toRate = Number(rates[to]);  

if (!(fromRate > 0) || !(toRate > 0)) {  
    resultBox.textContent = "Rate unavailable";  
    updateRateStatus();  
    return;  
}  

const exchangeRate = toRate / fromRate;  
const converted = amount * exchangeRate;  

resultBox.textContent = converted.toLocaleString("en-US", {  
    minimumFractionDigits: 2,  
    maximumFractionDigits: 2  
});  

const pairRate = `1 ${from} = ${exchangeRate.toFixed(4)} ${to}`;  

if (usingSavedRates) {  
    rateBox.textContent =  
        `${pairRate} · Offline, saved ${formatUpdateTime(ratesUpdatedAt)}`;  
} else {  
    rateBox.textContent =  
        `${pairRate} · Updated ${formatUpdateTime(ratesUpdatedAt)}`;  
}

}

function swapCurrencies() {
const temp = selectedCurrencies.from;
selectedCurrencies.from = selectedCurrencies.to;
selectedCurrencies.to = temp;

currencyUI.from.search.value = "";  
currencyUI.to.search.value = "";  

closeOptions("from");  
closeOptions("to");  

firstNumber = null;  
operator = null;  
waitingForNumber = false;  

updateCurrencyDisplays();  
convertCurrency();

}

swapButton.addEventListener("click", swapCurrencies);

function enterDigit(digit) {
if (waitingForNumber) {
amountInput.value = digit === "." ? "0." : digit;
waitingForNumber = false;
} else if (digit === ".") {
if (!amountInput.value.includes(".")) {
amountInput.value = amountInput.value
? amountInput.value + "."
: "0.";
}
} else if (amountInput.value === "0") {
amountInput.value = digit === "0" ? "0" : digit;
} else {
amountInput.value += digit;
}

convertCurrency();

}

function calculate(a, b, op) {
if (op === "+") return a + b;
if (op === "-") return a - b;
if (op === "×") return a * b;
if (op === "÷") return b === 0 ? null : a / b;
return b;
}

function handleOperator(op) {
const current = Number(amountInput.value);

if (!Number.isFinite(current)) return;  

if (op === "=") {  
    if (firstNumber !== null && operator !== null) {  
        const answer = calculate(firstNumber, current, operator);  

        if (answer === null || !Number.isFinite(answer)) {  
            resultBox.textContent = "Cannot divide by zero";  
            return;  
        }  

        amountInput.value = String(Number(answer.toPrecision(10)));  
        firstNumber = null;  
        operator = null;  
        waitingForNumber = true;  
        convertCurrency();  
    }  

    return;  
}  

if (  
    firstNumber !== null &&  
    operator !== null &&  
    !waitingForNumber  
) {  
    const answer = calculate(firstNumber, current, operator);  

    if (answer === null || !Number.isFinite(answer)) {  
        resultBox.textContent = "Cannot divide by zero";  
        return;  
    }  

    firstNumber = answer;  
    amountInput.value = String(Number(answer.toPrecision(10)));  
} else {  
    firstNumber = current;  
}  

operator = op;  
waitingForNumber = true;  
convertCurrency();

}

keypad.addEventListener("click", event => {
const button = event.target.closest("button");
if (!button) return;

const key = button.dataset.key;  
const action = button.dataset.action;  

if (key !== undefined && /^[0-9.]$/.test(key)) {  
    enterDigit(key);  
} else if (key && ["+", "-", "×", "÷"].includes(key)) {  
    handleOperator(key);  
} else if (action === "equals") {  
    handleOperator("=");  
} else if (action === "clear") {  
    amountInput.value = "0";  
    firstNumber = null;  
    operator = null;  
    waitingForNumber = false;  
    convertCurrency();  
} else if (action === "delete") {  
    if (!waitingForNumber) {  
        amountInput.value = amountInput.value.slice(0, -1) || "0";  
        convertCurrency();  
    }  
} else if (action === "swap") {  
    swapCurrencies();  
} else if (action === "percent") {  
    amountInput.value = String(Number(amountInput.value) / 100);  
    firstNumber = null;  
    operator = null;  
    waitingForNumber = false;  
    convertCurrency();  
}

});

amountInput.addEventListener("focus", () => {
if (amountInput.value === "0") {
amountInput.select();
}
});

amountInput.addEventListener("input", () => {
firstNumber = null;
operator = null;
waitingForNumber = false;
convertCurrency();
});

["from", "to"].forEach(side => {
const ui = currencyUI[side];

ui.search.addEventListener("focus", () => {  
    showCurrencyOptions(side);  
});  

ui.search.addEventListener("input", () => {  
    showCurrencyOptions(side);  
});  

ui.search.addEventListener("keydown", event => {  
    if (event.key === "Escape") {  
        closeOptions(side);  
        ui.search.blur();  
    }  

    if (event.key === "Enter") {  
        event.preventDefault();  
        const first = ui.options.querySelector(".currency-option");  
        if (first) first.click();  
    }  

    if (event.key === "ArrowDown") {  
        const first = ui.options.querySelector(".currency-option");  

        if (first) {  
            event.preventDefault();  
            first.focus();  
        }  
    }  
});

});

document.addEventListener("click", event => {
["from", "to"].forEach(side => {
if (!currencyUI[side].panel.contains(event.target)) {
closeOptions(side);
}
});
});

/* Start with saved rates immediately, then try to refresh online. */

updateCurrencyDisplays();
createCopyResultButton();

if (loadSavedRates()) {
convertCurrency();
} else {
resultBox.textContent = "Loading...";
rateBox.textContent = "Checking for saved rates...";
}

loadRates();
loadCountries();

/* Refresh when the browser detects that internet access has returned. */

window.addEventListener("online", () => {
rateBox.textContent = "Internet restored. Updating exchange rates...";
loadRates();
});

window.addEventListener("offline", () => {
if (rates) {
usingSavedRates = true;
convertCurrency();
} else {
resultBox.textContent = "Unavailable";
rateBox.textContent =
"Offline — no saved rates yet. Connect to the internet first.";
}
});

/* Refresh when the user returns to the app. */

document.addEventListener("visibilitychange", () => {
if (!document.hidden && navigator.onLine) {
loadRates();
}
});
