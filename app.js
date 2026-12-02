
// API URL
const BASE_URL =
    "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies";

const FALLBACK_URL =
    "https://latest.currency-api.pages.dev/v1/currencies";


// HTML Elements
const amountInput = document.querySelector("#amount");

const fromCurr = document.querySelector("#from-currency");

const toCurr = document.querySelector("#to-currency");

const convertedAmount = document.querySelector("#converted-amount");

const result = document.querySelector("#result");

const rateInfo = document.querySelector("#rate-info");

const convertBtn = document.querySelector("#convert-btn");

const resetBtn = document.querySelector("#reset-btn");

const swapBtn = document.querySelector("#swap");


// Populate Dropdowns
for (let select of [fromCurr, toCurr]) {

    for (let currCode in countryList) {

        let option = document.createElement("option");

        option.value = currCode;
        option.innerText = currCode;

        if (select.id === "from-currency" && currCode === "USD") {
            option.selected = true;
        }

        if (select.id === "to-currency" && currCode === "INR") {
            option.selected = true;
        }

        select.append(option);
    }

    select.addEventListener("change", () => {
        updateFlag(select);
        updateExchangeRate();
    });
}


// Update Flag
function updateFlag(select) {

    let countryCode = countryList[select.value];

    let img = select.parentElement.querySelector("img");

    if (countryCode) {
        img.src = `https://flagsapi.com/${countryCode}/flat/64.png`;
    }
}


// Fetch Currency Data
async function fetchCurrencyData(currency) {

    const urls = [
        `${BASE_URL}/${currency}.json`,
        `${FALLBACK_URL}/${currency}.json`
    ];

    for (let url of urls) {

        try {

            let response = await fetch(url);

            if (!response.ok) {
                throw new Error("API request failed");
            }

            return await response.json();

        } catch (error) {
            console.log("API source failed:", error);
        }
    }

    throw new Error("Unable to fetch currency data");
}


// Convert Currency
async function updateExchangeRate() {

    let amount = Number(amountInput.value);

    if (!Number.isFinite(amount) || amount <= 0) {

        result.innerText = "Enter valid amount";
        convertedAmount.value = "";
        rateInfo.innerText = "Please enter an amount";

        return;
    }

    let from = fromCurr.value.toLowerCase();

    let to = toCurr.value.toLowerCase();

    try {

        result.innerText = "Converting...";
        rateInfo.innerText = "Fetching exchange rate...";

        let rate;

        if (from === to) {

            rate = 1;

        } else {

            let data = await fetchCurrencyData(from);

            rate = data[from]?.[to];

            if (typeof rate !== "number" || !Number.isFinite(rate)) {
                throw new Error("Exchange rate not found");
            }
        }

        let finalAmount = amount * rate;

        convertedAmount.value = finalAmount.toFixed(2);

        result.innerText =
            `${finalAmount.toFixed(2)} ${toCurr.value}`;

        rateInfo.innerText =
            `1 ${fromCurr.value} = ${rate.toFixed(4)} ${toCurr.value}`;

    } catch (error) {

        console.error(error);

        result.innerText = "Conversion Failed";

        convertedAmount.value = "";

        rateInfo.innerText =
            "Unable to get exchange rate. Try again.";

    }
}


// Convert Button
convertBtn.addEventListener("click", updateExchangeRate);


// Swap Currency
swapBtn.addEventListener("click", () => {

    let temp = fromCurr.value;

    fromCurr.value = toCurr.value;

    toCurr.value = temp;

    updateFlag(fromCurr);

    updateFlag(toCurr);

    updateExchangeRate();

});


// Reset Button
resetBtn.addEventListener("click", () => {

    amountInput.value = 1;

    fromCurr.value = "USD";

    toCurr.value = "INR";

    updateFlag(fromCurr);

    updateFlag(toCurr);

    updateExchangeRate();

});


// Load Page
window.addEventListener("load", () => {

    updateFlag(fromCurr);

    updateFlag(toCurr);

    updateExchangeRate();

});
