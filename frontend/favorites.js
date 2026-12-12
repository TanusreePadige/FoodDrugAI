const favoritesContainer = document.querySelector(".favorites-container");

async function loadFavorites() {

    try {

        const response = await fetch(
            "http://localhost:3000/favorites"
        );

        const favorites = await response.json();

        if (!response.ok) {
            throw new Error(
                favorites.message || "Unable to load favorites."
            );
        }

        // Clear existing content
        favoritesContainer.innerHTML = "";

        // If there are no favorites
        if (!Array.isArray(favorites) || favorites.length === 0) {

            favoritesContainer.innerHTML = `

                <div class="favorites-empty">

                    <div class="favorites-circle">
                        <i class="fa-regular fa-star"></i>
                    </div>

                    <h2>No favorites yet</h2>

                    <p>
                        Your saved predictions will appear here.
                        Add predictions to your favorites to revisit them anytime.
                    </p>

                </div>

            `;

            return;
        }

        // Display all favorites
        favorites.forEach((favorite) => {

            let statusIcon = "❓";

            const status = favorite.status
                ? favorite.status.toLowerCase().trim()
                : "";

            if (status === "safe") {

                statusIcon = "🟢";

            } else if (
                status === "high risk" ||
                status === "avoid"
            ) {

                statusIcon = "🔴";

            } else if (
                status === "moderate risk" ||
                status === "caution"
            ) {

                statusIcon = "🟡";

            }

            // Create favorite card
            const favoriteCard = document.createElement("div");

            favoriteCard.className = "favorite-card";

            favoriteCard.innerHTML = `

                <h2>
                    ${favorite.medicine || "Unknown Medicine"}
                    + ${favorite.food || "Unknown Food"}
                </h2>

                <p>
                    <strong>Status:</strong>
                    ${statusIcon} ${favorite.status || "No Data"}
                </p>

                <p>
                    <strong>Reason:</strong>
                    ${favorite.reason || "No reason available."}
                </p>

            `;

            favoritesContainer.appendChild(favoriteCard);

        });

    }

    catch (error) {

        console.error("Favorites Error:", error);

        // Show normal empty-state design instead of Connection Error
        favoritesContainer.innerHTML = `

            <div class="favorites-empty">

                <div class="favorites-circle">
                    <i class="fa-regular fa-star"></i>
                </div>

                <h2>No favorites yet</h2>

                <p>
                    Your saved predictions will appear here.
                    Add predictions to your favorites to revisit them anytime.
                </p>

            </div>

        `;

    }

}

// Load favorites when page opens
loadFavorites();