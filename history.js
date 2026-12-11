const historyContainer = document.getElementById("historyContainer");

async function loadHistory() {

    try {

        const response = await fetch(
            "http://localhost:3000/history"
        );

        const history = await response.json();

        if (!response.ok) {
            throw new Error(
                history.message || "Unable to load history."
            );
        }

        historyContainer.innerHTML = "";

        // If there is no history
        if (!Array.isArray(history) || history.length === 0) {

            historyContainer.innerHTML = `
                <div class="history-card empty-history">

                    <h2>No History Yet</h2>

                    <p>
                        Your prediction and comparison searches
                        will appear here.
                    </p>

                </div>
            `;

            return;
        }


        // Show newest history first
        history.slice().reverse().forEach((item) => {

            let statusIcon = "❓";

            const status = item.status
                ? item.status.toLowerCase().trim()
                : "";


            // Safe
            if (status === "safe") {

                statusIcon = "🟢";

            }

            // High Risk / Avoid
            else if (
                status === "high risk" ||
                status === "avoid"
            ) {

                statusIcon = "🔴";

            }

            // Moderate Risk / Caution
            else if (
                status === "moderate risk" ||
                status === "caution"
            ) {

                statusIcon = "🟡";

            }


            // Create history card
            const historyCard =
                document.createElement("div");

            historyCard.className = "history-card";


            historyCard.innerHTML = `
                
                <h2>
                    ${item.medicine || "Unknown Medicine"}
                    +
                    ${item.food || "Unknown Food"}
                </h2>

                <p>
                    <strong>Status:</strong>
                    ${statusIcon}
                    ${item.status || "No Data"}
                </p>

                <p>
                    <strong>Reason:</strong>
                    ${item.reason || "No reason available."}
                </p>

            `;


            historyContainer.appendChild(historyCard);

        });

    }

    catch (error) {

        console.error("History Error:", error);

        historyContainer.innerHTML = `
            
            <div class="history-card empty-history">

                <h2>Connection Error</h2>

                <p>
                    Unable to connect to the FoodDrugAI backend.
                    Please make sure the server is running.
                </p>

            </div>

        `;

    }

}


// Load history when page opens
loadHistory();