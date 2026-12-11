const predictBtn = document.getElementById("predictBtn");

predictBtn.addEventListener("click", async () => {

    const medicine = document.getElementById("medicine").value.trim();
    const food = document.getElementById("food").value.trim();

    const resultDiv = document.getElementById("result");

    if (!medicine || !food) {

        resultDiv.innerHTML = `
            <div class="result-box">
                <h3>Please enter both Medicine and Food.</h3>
            </div>
        `;

        return;
    }

    resultDiv.innerHTML = `
        <div class="waiting">
            <i class="fa-solid fa-spinner"></i>
            <h3>Checking interaction...</h3>
        </div>
    `;

    try {

        const response = await fetch(
            `http://localhost:3000/prediction?medicine=${encodeURIComponent(medicine)}&food=${encodeURIComponent(food)}`
        );

        const data = await response.json();

        if (!response.ok) {

            resultDiv.innerHTML = `
                <div class="result-box">
                    <h3>No Interaction Found</h3>
                    <p>${data.message}</p>
                </div>
            `;

            return;
        }

        let status = data.status;
        let statusClass = "";

        if (status.toLowerCase() === "safe") {

            status = "🟢 Safe";
            statusClass = "safe-status";

        } else if (
            status.toLowerCase() === "avoid" ||
            status.toLowerCase() === "high risk"
        ) {

            status = "🔴 High Risk";
            statusClass = "high-status";

        } else {

            status = "🟡 Moderate Risk";
            statusClass = "moderate-status";

        }

        resultDiv.innerHTML = `
            <div class="result-box">

                <p>
                    <strong>Medicine:</strong>
                    ${data.medicine}
                </p>

                <p>
                    <strong>Food:</strong>
                    ${data.food}
                </p>

                <p>
                    <strong>Status:</strong>
                    <span class="${statusClass}">
                        ${status}
                    </span>
                </p>

                <p>
                    <strong>Reason:</strong>
                    ${data.reason}
                </p>

                <p>
                    <strong>Recommendation:</strong>
                    ${getRecommendation(status)}
                </p>

            </div>
        `;

        // SAVE PREDICTION TO HISTORY

        const historyResponse = await fetch(
            "http://localhost:3000/history",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    medicine: data.medicine,
                    food: data.food,
                    status: status
                        .replace("🟢 ", "")
                        .replace("🟡 ", "")
                        .replace("🔴 ", ""),
                    reason: data.reason
                })
            }
        );

        if (!historyResponse.ok) {

            console.error(
                "Prediction result was not saved to History."
            );

        }

    } catch (error) {

        console.error(error);

        resultDiv.innerHTML = `
            <div class="result-box">

                <h3>Connection Error</h3>

                <p>
                    Unable to connect to the FoodDrugAI backend.
                    Please make sure the server is running.
                </p>

            </div>
        `;

    }

});


function getRecommendation(status) {

    if (status.includes("Safe")) {

        return "This food and medicine combination is generally considered safe based on the available data.";

    }

    if (status.includes("Moderate")) {

        return "Use caution and consult a healthcare professional if necessary.";

    }

    if (status.includes("High Risk")) {

        return "Avoid consuming this food with the selected medicine and consult a healthcare professional.";

    }

    return "Please consult a healthcare professional for more information.";

}