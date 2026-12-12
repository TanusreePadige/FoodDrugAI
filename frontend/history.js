const historyContainer = document.getElementById("historyContainer");

async function loadHistory() {

    try {

        const response = await fetch("http://localhost:3000/history");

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
                <div class="history-empty">

                    <div class="history-circle">
                        <i class="fa-solid fa-clock-rotate-left"></i>
                    </div>

                    <h2>No history yet</h2>

                    <p>
                        Your previous interaction checks will appear here.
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

            if (status === "safe") {
                statusIcon = "🟢";
            }
            else if (
                status === "high risk" ||
                status === "avoid"
            ) {
                statusIcon = "🔴";
            }
            else if (
                status === "moderate risk" ||
                status === "caution"
            ) {
                statusIcon = "🟡";
            }

            // Create history card
            const historyCard = document.createElement("div");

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

        // Do not display a Connection Error box.
        // Keep the existing empty-history design instead.

        historyContainer.innerHTML = `
            <div class="history-empty">

                <div class="history-circle">
                    <i class="fa-solid fa-clock-rotate-left"></i>
                </div>

                <h2>No history yet</h2>

                <p>
                    Your previous interaction checks will appear here.
                </p>

            </div>
        `;

    }

}

// Load history when page opens
loadHistory();
