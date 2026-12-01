const wrapper = document.getElementById("wrapper");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sorter");
const favorCount = document.getElementById("favorCount");
const truckCount = document.getElementById("truckCount");

wrapper.style.display = "flex";
wrapper.style.flexWrap = "wrap";
wrapper.style.gap = "8px";
wrapper.style.marginTop = "10px";

if (!localStorage.getItem("favorites")) {
    localStorage.setItem("favorites", "[]");
}

let trucks = [];
const favorites = JSON.parse(localStorage.getItem("favorites"));
favorCount.innerHTML = "Favorites: " + favorites.length;

const sortMethods = {
    "rating-descend": (a, b) => b.rating - a.rating,
    "alpha-ascend": (a, b) => a.name.localeCompare(b.name)
};

async function grabAllTrucks() {
    const response = await fetch("https://joker-jonesy.github.io/n220-practical-2/trucks.json");
    const data = await response.json();
    return data;
}

function convertString(str) {
    return str.toLowerCase().replaceAll(" ", "");
}

function getPriceDollar(price) {
    let symbols = "";
    for (let i = 0; i < price; i++) {
        symbols = symbols + "$";
    }
    return symbols;
}

function updateDisplay() {
    const searchValue = convertString(searchInput.value);
    const sortKey = sortSelect.value;

    const filtered = trucks.filter((truck) => {
        return (
            convertString(truck.name).includes(searchValue) ||
            convertString(truck.cuisine).includes(searchValue)
        );
    });

    if (sortMethods[sortKey]) {
        filtered.sort(sortMethods[sortKey]);
    }

    renderTrucks(filtered);
}

function toggleFavorite(id) {
    if (favorites.includes(id)) {
        favorites.splice(favorites.indexOf(id), 1);
    } else {
        favorites.push(id);
    }

    localStorage.setItem("favorites", JSON.stringify(favorites));
    favorCount.innerHTML = "Favorites: " + favorites.length;
    updateDisplay();
}

function renderTruck(truck) {
    const ele = document.createElement("div");
    ele.style.position = "relative";
    ele.style.border = "2px solid black";
    ele.style.padding = "6px";
    ele.style.width = "150px";

    const emoji = document.createElement("p");
    emoji.innerHTML = truck.emoji;
    emoji.style.fontSize = "22px";
    emoji.style.margin = "2px";

    const name = document.createElement("h3");
    name.innerHTML = truck.name;
    name.style.margin = "2px";

    const info = document.createElement("p");
    info.innerHTML = truck.cuisine + " · " + getPriceDollar(truck.price);
    info.style.margin = "2px";

    const rating = document.createElement("p");
    rating.innerHTML = "⭐ " + truck.rating;
    rating.style.margin = "2px";

    const likeButton = document.createElement("button");
    likeButton.style.position = "absolute";
    likeButton.style.top = "4px";
    likeButton.style.right = "4px";
    likeButton.style.background = "none";
    likeButton.style.border = "none";

    if (favorites.includes(truck.id)) {
        likeButton.innerHTML = "♥";
    } else {
        likeButton.innerHTML = "♡";
    }

    likeButton.addEventListener("click", () => {
        toggleFavorite(truck.id);
    });

    ele.appendChild(emoji);
    ele.appendChild(name);
    ele.appendChild(info);
    ele.appendChild(rating);
    ele.appendChild(likeButton);

    return ele;
}

function renderTrucks(list) {
    wrapper.innerHTML = "";
    truckCount.innerHTML = "Showing " + list.length + " of " + trucks.length + " trucks";

    if (list.length === 0) {
        wrapper.innerHTML = "No trucks found.";
        return;
    }

    const mapped = list.map((truck) => {
        return renderTruck(truck);
    });

    mapped.forEach((item) => {
        wrapper.appendChild(item);
    });
}

searchInput.addEventListener("input", () => {
    updateDisplay();
});

sortSelect.addEventListener("change", () => {
    updateDisplay();
});

grabAllTrucks().then((data) => {
    trucks = data;
    updateDisplay();
});
