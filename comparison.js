const drugContainer = document.getElementById("drugContainer");
const foodContainer = document.getElementById("foodContainer");

const addDrugBtn = document.getElementById("addDrugBtn");
const addFoodBtn = document.getElementById("addFoodBtn");

const compareBtn = document.getElementById("compareBtn");
const comparisonResult = document.getElementById("comparisonResult");


// ADD DRUG

addDrugBtn.addEventListener("click", () => {

    const drugCount =
        document.querySelectorAll(".drug-input").length + 1;

    const drugBox = document.createElement("div");

    drugBox.className = "drug-box";

    drugBox.innerHTML = `
        <div class="input-box">

            <i class="fa-solid fa-pills"></i>

            <input
                type="text"
                class="drug-input"
                placeholder="Drug ${drugCount}..."
            >

        </div>
    `;

    drugContainer.appendChild(drugBox);

});


// ADD FOOD

addFoodBtn.addEventListener("click", () => {

    const foodCount =
        document.querySelectorAll(".food-input").length + 1;

    const foodBox = document.createElement("div");

    foodBox.className = "food-box";

    foodBox.innerHTML = `
        <div class="input-box">

            <i class="fa-solid fa-magnifying-glass"></i>

            <input
                type="text"
                class="food-input"
                placeholder="Food ${foodCount}..."
            >

        </div>
    `;

    foodContainer.appendChild(foodBox);

});


// COMPARE ALL

compareBtn.addEventListener("click", async () => {

    const drugInputs =
        document.querySelectorAll(".drug-input");

    const foodInputs =
        document.querySelectorAll(".food-input");


    // GET MEDICINES

    const medicines = Array.from(drugInputs)
        .map(input => input.value.trim())
        .filter(value => value !== "");


    // GET FOODS

    const foods = Array.from(foodInputs)
        .map(input => input.value.trim())
        .filter(value => value !== "");


    // VALIDATION

    if (medicines.length === 0 || foods.length === 0) {

        comparisonResult.innerHTML = `
            <div class="center">

                <div class="circle">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                </div>

                <h2>Missing Information</h2>

                <p>
                    Please enter at least one medication
                    and one dietary component.
                </p>

            </div>
        `;

        return;

    }


    // LOADING MESSAGE

    comparisonResult.innerHTML = `
        <div class="center">

            <div class="circle">
                <i class="fa-solid fa-spinner fa-spin"></i>
            </div>

            <h2>Comparing...</h2>

            <p>
                Analyzing medication and food interactions.
            </p>

        </div>
    `;


    try {

        const medicinesQuery =
            encodeURIComponent(medicines.join(","));

        const foodsQuery =
            encodeURIComponent(foods.join(","));


        const response = await fetch(
            `http://localhost:3000/comparison?medicines=${medicinesQuery}&foods=${foodsQuery}`
        );


        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data.message || "Unable to compare interactions."
            );

        }


        let resultsHTML = `
            <div class="comparison-results">

                <h2>Comparison Results</h2>
        `;


        // DISPLAY RESULTS

        for (const item of data) {

            let statusIcon = "❓";

            if (
                item.status &&
                item.status.toLowerCase() === "safe"
            ) {

                statusIcon = "🟢";

            }

            else if (
                item.status &&
                (
                    item.status.toLowerCase() === "high risk" ||
                    item.status.toLowerCase() === "avoid"
                )
            ) {

                statusIcon = "🔴";

            }

            else if (
                item.status &&
                (
                    item.status.toLowerCase() === "moderate risk" ||
                    item.status.toLowerCase() === "caution"
                )
            ) {

                statusIcon = "🟡";

            }


            resultsHTML += `

                <div class="comparison-item">

                    <h3>
                        ${item.medicine}
                        +
                        ${item.food}
                    </h3>

                    <p>
                        <strong>Status:</strong>
                        ${statusIcon}
                        ${item.status}
                    </p>

                    <p>
                        <strong>Reason:</strong>
                        ${item.reason}
                    </p>

                </div>

            `;


            // SAVE COMPARISON RESULT TO HISTORY

            try {

                const historyResponse = await fetch(
                    "http://localhost:3000/history",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({
                            medicine: item.medicine,
                            food: item.food,
                            status: item.status,
                            reason: item.reason
                        })
                    }
                );


                if (!historyResponse.ok) {

                    console.error(
                        "Comparison result was not saved to History."
                    );

                }

            }

            catch (historyError) {

                console.error(
                    "Error saving comparison to History:",
                    historyError
                );

            }

        }


        resultsHTML += `</div>`;


        comparisonResult.innerHTML = resultsHTML;


    }

    catch (error) {

        console.error(error);

        comparisonResult.innerHTML = `

            <div class="center">

                <div class="circle">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                </div>

                <h2>Connection Error</h2>

                <p>
                    Unable to connect to the FoodDrugAI backend.
                    Please make sure the server is running.
                </p>

            </div>

        `;

    }

});