
const predictBtn = document.getElementById("predictBtn");

predictBtn.addEventListener("click", async () => {

    const medicine = document.getElementById("medicine").value.trim();
    const food = document.getElementById("food").value.trim();

    const resultDiv = document.getElementById("result");

    if (!medicine || !food) {

        resultDiv.innerHTML = `
            <div class="result-box error-box">
                <div class="result-symbol">
                    <i class="fa-solid fa-circle-exclamation"></i>
                </div>
                <h3>Missing Information</h3>
                <p>Please enter both medicine and food names.</p>
            </div>
        `;

        return;
    }

    predictBtn.disabled = true;

    predictBtn.innerHTML = `
        <span>
            <i class="fa-solid fa-spinner fa-spin"></i>
            Analyzing Interaction...
        </span>
    `;

    resultDiv.innerHTML = `
        <div class="waiting">
            <div class="loading-circle">
                <i class="fa-solid fa-dna"></i>
            </div>
            <h3>Analyzing Interaction</h3>
            <p>Our system is checking the potential interaction...</p>
        </div>
    `;

    try {

        const response = await fetch(
            `http://localhost:3000/prediction?medicine=${encodeURIComponent(medicine)}&food=${encodeURIComponent(food)}`
        );

        const data = await response.json();

        if (!response.ok) {

            resultDiv.innerHTML = `
                <div class="result-box error-box">
                    <h3>Prediction Unavailable</h3>
                    <p>${data.message || "Unable to analyze this combination."}</p>
                </div>
            `;

            return;
        }

        let status = data.status;
        let statusClass = "";
        let statusIcon = "";

        if (status.toLowerCase() === "safe") {

            status = "Safe";
            statusClass = "safe-status";
            statusIcon = "fa-circle-check";

        } else if (
            status.toLowerCase() === "avoid" ||
            status.toLowerCase() === "high risk"
        ) {

            status = "High Risk";
            statusClass = "high-status";
            statusIcon = "fa-triangle-exclamation";

        } else {

            status = "Moderate Risk";
            statusClass = "moderate-status";
            statusIcon = "fa-circle-exclamation";

        }

        const recommendation = getRecommendation(status);

        resultDiv.innerHTML = `
            <div class="result-box">

                <div class="result-top">
                    <div class="result-label">
                        INTERACTION ANALYSIS COMPLETE
                    </div>
                    <div class="result-check">
                        <i class="fa-solid fa-check"></i>
                    </div>
                </div>

                <div class="status-display ${statusClass}">
                    <i class="fa-solid ${statusIcon}"></i>
                    <span>${status}</span>
                </div>

                <div class="result-details">

                    <div class="detail-item">
                        <span>
                            <i class="fa-solid fa-capsules"></i>
                            Medicine
                        </span>
                        <strong>${escapeHTML(data.medicine)}</strong>
                    </div>

                    <div class="detail-item">
                        <span>
                            <i class="fa-solid fa-utensils"></i>
                            Food
                        </span>
                        <strong>${escapeHTML(data.food)}</strong>
                    </div>

                </div>

                <div class="reason-box">
                    <h4>
                        <i class="fa-solid fa-circle-info"></i>
                        Interaction Reason
                    </h4>
                    <p>${escapeHTML(data.reason)}</p>
                </div>

                <div class="recommendation-box">
                    <h4>
                        <i class="fa-solid fa-lightbulb"></i>
                        Recommendation
                    </h4>
                    <p>${escapeHTML(recommendation)}</p>
                </div>

                <div class="medical-note">
                    <i class="fa-solid fa-shield-heart"></i>
                    This result is for educational purposes.
                    Consult a qualified healthcare professional
                    before making medication or dietary changes.
                </div>

            </div>
        `;

        // SAVE PREDICTION TO HISTORY

        try {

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
                        status: status,
                        reason: data.reason
                    })
                }
            );

            if (!historyResponse.ok) {
                console.error(
                    "Prediction result was not saved to History."
                );
            }

        } catch (historyError) {

            console.error("History saving error:", historyError);

        }

    } catch (error) {

        console.error(error);

        resultDiv.innerHTML = `
            <div class="result-box error-box">

                <div class="result-symbol">
                    <i class="fa-solid fa-plug-circle-xmark"></i>
                </div>

                <h3>Connection Error</h3>

                <p>
                    Unable to connect to the FoodDrugAI backend.
                    Please make sure the Node.js server is running.
                </p>

            </div>
        `;

    } finally {

        predictBtn.disabled = false;

        predictBtn.innerHTML = `
            <span>
                <i class="fa-solid fa-wand-magic-sparkles"></i>
                Analyze Interaction
            </span>
            <i class="fa-solid fa-arrow-right"></i>
        `;

    }

});


function getRecommendation(status) {

    if (status === "Safe") {

        return "This combination is classified as safe by the available system data. Continue to follow your prescribed medication instructions.";

    }

    if (status === "Moderate Risk") {

        return "Use caution with this combination. Seek advice from a qualified healthcare professional before changing your diet or medication.";

    }

    if (status === "High Risk") {

        return "This combination is classified as high risk by the available system data. Contact your healthcare professional for guidance.";

    }

    return "Please consult a qualified healthcare professional for more information.";

}


// Prevent HTML injection in returned API text

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}
