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


        // Clear the placeholder cards

        favoritesContainer.innerHTML = "";


        // If there are no favorites

        if (favorites.length === 0) {

            favoritesContainer.innerHTML = `

                <div class="favorite-card empty-favorites">

                    <h2>No Favorites Yet</h2>

                    <p>
                        Your saved food and medicine interactions
                        will appear here.
                    </p>

                </div>

            `;

            return;
        }


        // Display all favorites

        favorites.forEach((favorite) => {

            let statusIcon = "❓";


            if (
                favorite.status.toLowerCase() === "safe"
            ) {

                statusIcon = "🟢";

            } else if (
                favorite.status.toLowerCase() === "high risk" ||
                favorite.status.toLowerCase() === "avoid"
            ) {

                statusIcon = "🔴";

            } else if (
                favorite.status.toLowerCase() === "moderate risk" ||
                favorite.status.toLowerCase() === "caution"
            ) {

                statusIcon = "🟡";

            }


            const favoriteCard = document.createElement("div");

            favoriteCard.className = "favorite-card";


            favoriteCard.innerHTML = `

                <h2>
                    ${favorite.medicine} + ${favorite.food}
                </h2>

                <p>
                    <strong>Status:</strong>
                    ${statusIcon} ${favorite.status}
                </p>

                <p>
                    <strong>Reason:</strong>
                    ${favorite.reason}
                </p>

            `;


            favoritesContainer.appendChild(favoriteCard);

        });

    }

    catch (error) {

        favoritesContainer.innerHTML = `

            <div class="favorite-card empty-favorites">

                <h2>Connection Error</h2>

                <p>
                    Unable to connect to the FoodDrugAI backend.
                    Please make sure the server is running.
                </p>

            </div>

        `;

    }

}


// Load favorites when page opens

loadFavorites();