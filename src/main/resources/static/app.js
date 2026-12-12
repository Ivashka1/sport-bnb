const params = new URLSearchParams(location.search);
const city = params.get("city")?.trim().toLowerCase();
const sport = params.get("sport")?.trim().toLowerCase();
const cities = { bratislava: "Bratislava", trnava: "Trnava" };
const sports = { tenis: "Tennis", basketbal: "Basketball", volejbal: "Volleyball", futbal: "Football" };

const results = document.querySelector("#venues");
const message = document.querySelector('[role="status"]');
const photoPath = "/images/venues/";
const filters = new URLSearchParams();
if (city) filters.set("city", params.get("city"));
if (sport) filters.set("sport", params.get("sport"));

function showCard(venue) {
    const card = document.querySelector("#venue-card").content.cloneNode(true);
    card.querySelector("h2").textContent = venue.name;
    card.querySelector("p").textContent = venue.city + " · " + sports[venue.sport];
    const cover = card.querySelector("img");
    if (venue.photos?.length) {
        cover.src = photoPath + venue.photos[0].file;
    } else {
        cover.remove();
    }

    const link = card.querySelector("a");
    const query = new URLSearchParams(filters);
    query.set("id", venue.id);
    link.href = "/venue.html?" + query;
    link.setAttribute("aria-label", "Details for " + venue.name);
    results.append(card);
}

function showCatalog(venues) {
    document.querySelector("#filters").textContent =
        [cities[city] || city || "All cities", sports[sport] || sport || "All sports"].join(" · ");
    const matches = venues.filter(venue =>
        (!city || venue.city.toLowerCase() === city) && (!sport || venue.sport === sport)
    );
    message.textContent = matches.length
        ? matches.length + (matches.length === 1 ? " venue found" : " venues found")
        : "No matching venues. Try another city or sport.";
    matches.forEach(showCard);
}

function addPhoto(photo) {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", "Enlarge photo: " + photo.alt);
    const image = new Image();
    image.src = photoPath + photo.file;
    image.alt = photo.alt;
    button.append(image);
    button.addEventListener("click", () => {
        const dialog = document.querySelector("dialog");
        const fullPhoto = dialog.querySelector("img");
        fullPhoto.src = image.src;
        fullPhoto.alt = image.alt;
        dialog.showModal();
    });
    document.querySelector(".gallery").append(button);
}

function showDetails(venues) {
    const venue = venues.find(item => String(item.id) === params.get("id"));
    if (!venue) {
        message.textContent = "Venue not found. Choose another venue from the results.";
        return;
    }
    document.title = venue.name + " — SportBnb";
    document.querySelector("h1").textContent = venue.name;
    document.querySelector("#location").textContent =
        sports[venue.sport] + " · " + venue.address + ", " + venue.city;
    document.querySelector("#description").textContent = venue.description;
    venue.photos?.forEach(addPhoto);

    message.hidden = true;
    document.querySelector("#venue").hidden = false;
}

async function loadVenues() {
    if (!results && filters.size) {
        document.querySelector("#back").href = "/venues.html?" + filters;
    }
    try {
        const response = await fetch("/venues.json?v=2");
        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }
        const venues = await response.json();
        if (results) {
            showCatalog(venues);
        } else {
            showDetails(venues);
        }
    } catch (error) {
        message.textContent = "Could not load venues. Refresh the page to try again.";
        console.error(error);
    }
}

loadVenues();
