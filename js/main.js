// =====================================================
// Happy Tails - main script
// =====================================================

// ----- helper functions -----
function $(id) {
  return document.getElementById(id);
}

function showToast(text) {
  var toast = $("toast");
  toast.textContent = text;
  toast.classList.add("show");
  setTimeout(function () {
    toast.classList.remove("show");
  }, 2300);
}

function todayString() {
  var d = new Date();
  var month = String(d.getMonth() + 1).padStart(2, "0");
  var day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + month + "-" + day;
}

function showError(inputId, errorId, message) {
  $(errorId).textContent = message;
  if (inputId !== "") {
    if (message !== "") {
      $(inputId).classList.add("bad");
    } else {
      $(inputId).classList.remove("bad");
    }
  }
  return message === "";
}


$("burger").addEventListener("click", function () {
  $("menu").classList.toggle("open");
});

var menuLinks = document.querySelectorAll("#menu a");
for (var i = 0; i < menuLinks.length; i++) {
  menuLinks[i].addEventListener("click", function () {
    $("menu").classList.remove("open");
  });
}

window.addEventListener("scroll", function () {
  if (window.scrollY > 500) {
    $("toTop").classList.add("show");
  } else {
    $("toTop").classList.remove("show");
  }

  var sections = document.querySelectorAll("main section[id]");
  var current = "";
  for (var s = 0; s < sections.length; s++) {
    if (window.scrollY >= sections[s].offsetTop - 120) {
      current = sections[s].id;
    }
  }
  for (var l = 0; l < menuLinks.length; l++) {
    if (menuLinks[l].getAttribute("href") === "#" + current) {
      menuLinks[l].classList.add("active");
    } else {
      menuLinks[l].classList.remove("active");
    }
  }
});

$("toTop").addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});


var favourites = [];
var saved = localStorage.getItem("happytails-fav");
if (saved !== null) {
  favourites = JSON.parse(saved);
}

function saveFavourites() {
  localStorage.setItem("happytails-fav", JSON.stringify(favourites));
  $("favCount").textContent = favourites.length;
}

function dogCard(dog) {
  var isFav = favourites.indexOf(dog.id) !== -1;
  var yearWord = dog.age === 1 ? "year" : "years";
  var kidsTag = dog.kids ? "<span class='tag good'>Good with kids</span>" : "<span class='tag'>No small kids</span>";

  return `
    <article class="card">
      <div class="photo ${dog.color}">
        ${dog.img ? `<img src="${dog.img}" alt="${dog.name}" loading="lazy">` : `<i class="fa-solid ${dog.icon}"></i>`}
        <button type="button" class="heart ${isFav ? "on" : ""}" data-id="${dog.id}" aria-label="Favourite"><i class="fa-solid fa-heart"></i></button>
      </div>
      <h3 class="card-name">${dog.name}</h3>
      <div class="breed">${dog.breed}</div>
      <div class="tags">
        <span class="tag">${dog.age} ${yearWord}</span>
        <span class="tag">${dog.size}</span>
        <span class="tag">${dog.energy}</span>
        ${kidsTag}
      </div>
      <p class="story">${dog.story}</p>
      <button type="button" class="adopt-btn" data-id="${dog.id}">Adopt ${dog.name}</button>
    </article>`;
}


var sizeFilter = "All";
var sizes = ["All", "Small", "Medium", "Large"];


for (var k = 0; k < sizes.length; k++) {
  var pill = document.createElement("button");
  pill.type = "button";
  pill.className = "pill";
  pill.textContent = sizes[k];
  if (k === 0) {
    pill.classList.add("on");
  }
  pill.addEventListener("click", function () {
    var all = document.querySelectorAll(".pill");
    for (var p = 0; p < all.length; p++) {
      all[p].classList.remove("on");
    }
    this.classList.add("on");
    sizeFilter = this.textContent;
    showDogs();
  });
  $("sizePills").appendChild(pill);
}

function showDogs() {
  var text = $("search").value.trim().toLowerCase();
  var result = [];

  for (var i = 0; i < dogs.length; i++) {
    var d = dogs[i];
    var ok = true;

    if (text !== "" && (d.name + " " + d.breed).toLowerCase().indexOf(text) === -1) ok = false;
    if (sizeFilter !== "All" && d.size !== sizeFilter) ok = false;
    if ($("onlyKids").checked && d.kids === false) ok = false;
    if ($("onlyFav").checked && favourites.indexOf(d.id) === -1) ok = false;

    if (ok) result.push(d);
  }

  var sort = $("sort").value;
  if (sort === "young") {
    result.sort(function (a, b) { return a.age - b.age; });
  } else if (sort === "old") {
    result.sort(function (a, b) { return b.age - a.age; });
  } else if (sort === "name") {
    result.sort(function (a, b) { return a.name.localeCompare(b.name); });
  }

  $("count").textContent = "Dogs found: " + result.length;

  if (result.length === 0) {
    $("cards").innerHTML = "<div class='empty'>No dogs match your search. Try something else.</div>";
    return;
  }

  var html = "";
  for (var j = 0; j < result.length; j++) {
    html += dogCard(result[j]);
  }
  $("cards").innerHTML = html;
}

$("search").addEventListener("input", showDogs);
$("sort").addEventListener("change", showDogs);
$("onlyKids").addEventListener("change", showDogs);
$("onlyFav").addEventListener("change", showDogs);


function handleCardClick(e) {
  var heart = e.target.closest(".heart");
  var adopt = e.target.closest(".adopt-btn");

  if (heart) {
    var id = Number(heart.dataset.id);
    var pos = favourites.indexOf(id);
    if (pos === -1) {
      favourites.push(id);
      showToast("Added to favourites");
    } else {
      favourites.splice(pos, 1);
      showToast("Removed from favourites");
    }
    saveFavourites();
    showDogs();
  }

  if (adopt) {
    $("dog").value = adopt.dataset.id;
    $("dogErr").textContent = "";
    $("apply").scrollIntoView({ behavior: "smooth" });
    showToast("Dog selected in the form");
  }
}
$("cards").addEventListener("click", handleCardClick);
$("matchCards").addEventListener("click", handleCardClick);


$("dayBtn").addEventListener("click", function () {
  var dog = dogs[Math.floor(Math.random() * dogs.length)];
  $("dayBox").innerHTML =
    "<div class='day-card'><h3>Dog of the day: " + dog.name + "</h3>" +
    "<p>" + dog.breed + ", " + dog.age + " y/o. " + dog.story + "</p></div>";
});

$("matchForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var life = document.querySelector("input[name='life']:checked");
  var home = document.querySelector("input[name='home']:checked");

  if (life === null || home === null) {
    $("matchErr").textContent = "Please answer both questions.";
    return;
  }
  $("matchErr").textContent = "";


  var scored = [];
  for (var i = 0; i < dogs.length; i++) {
    var points = 0;
    if (dogs[i].energy === life.value) points += 2;
    if (dogs[i].size === home.value) points += 2;
    if (home.value === "Large") points += 1;
    scored.push({ dog: dogs[i], points: points });
  }
  scored.sort(function (a, b) { return b.points - a.points; });

  var html = "";
  for (var j = 0; j < 4; j++) {
    html += dogCard(scored[j].dog);
  }
  $("matchCards").innerHTML = html;
  showToast("Here are your top 4 matches!");
});


for (var t = 0; t < tips.length; t++) {
  var box = document.createElement("div");
  box.className = "tip";

  var big = document.createElement("div");
  big.className = "big";
  big.innerHTML = "<i class='fa-solid " + tips[t].icon + "'></i>";

  var title = document.createElement("h3");
  title.textContent = tips[t].title;

  var text = document.createElement("p");
  text.textContent = tips[t].text;

  box.appendChild(big);
  box.appendChild(title);
  box.appendChild(text);
  $("tips").appendChild(box);
}


function makeFaq(item) {
  var wrap = document.createElement("div");
  wrap.className = "faq-item";

  var button = document.createElement("button");
  button.type = "button";
  button.className = "faq-q";
  button.innerHTML = "<strong></strong><span>+</span>";
  button.firstChild.textContent = item.q;

  var answer = document.createElement("div");
  answer.className = "faq-a";
  answer.textContent = item.a;

  button.addEventListener("click", function () {
    wrap.classList.toggle("open");
  });

  wrap.appendChild(button);
  wrap.appendChild(answer);
  $("faqList").appendChild(wrap);
}
for (var f = 0; f < faqs.length; f++) {
  makeFaq(faqs[f]);
}


var options = "<option value=''>-- choose a dog --</option>";
for (var o = 0; o < dogs.length; o++) {
  options += "<option value='" + dogs[o].id + "'>" + dogs[o].name + " (" + dogs[o].breed + ")</option>";
}
$("dog").innerHTML = options;
$("visit").min = todayString();


var nameRegex = /^[A-ZČĆŠŽĐ][a-zčćšžđ]+(?:[-\s][A-ZČĆŠŽĐ][a-zčćšžđ]+)+$/;
var emailRegex = /^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i;
var phoneRegex = /^\+?\d[\d\s-]{7,14}\d$/;
var whyRegex = /^[A-Za-z0-9\s.,!?()'"\-:;]{20,300}$/;

$("form").addEventListener("submit", function (e) {
  e.preventDefault();
  var ok = true;
  var msg = "";

  var name = $("name").value.trim();
  if (name === "") msg = "Please enter your full name.";
  else if (!nameRegex.test(name)) msg = "Enter your first and last name using letters (e.g. Marko Aleksić).";
  else msg = "";
  if (!showError("name", "nameErr", msg)) ok = false;

  var email = $("email").value.trim();
  if (email === "") msg = "Please enter your email.";
  else if (!emailRegex.test(email)) msg = "This email is not valid.";
  else msg = "";
  if (!showError("email", "emailErr", msg)) ok = false;

  var phone = $("phone").value.trim();
  if (phone === "") msg = "Please enter your phone number.";
  else if (!phoneRegex.test(phone)) msg = "Example: 064 123 4567.";
  else msg = "";
  if (!showError("phone", "phoneErr", msg)) ok = false;

  var age = $("age").value;
  if (age === "") msg = "Please enter your age.";
  else if (!Number.isInteger(Number(age))) msg = "Please enter your age as a whole number";
  else if (Number(age) < 18) msg = "You must be at least 18.";
  else if (Number(age) > 99) msg = "Please enter a real age.";
  else msg = "";
  if (!showError("age", "ageErr", msg)) ok = false;
  
  var selectedDog = dogs.find(function(dog) {return dog.id === Number ($("dog").value); });
  if (!showError("dog", "dogErr", selectedDog ? "" : "Please choose a dog.")) ok = false;

  var visit = $("visit").value;
  if (visit === "") msg = "Please choose a date.";
  else if (visit < todayString()) msg = "The date cannot be in the past.";
  else msg = "";
  if (!showError("visit", "visitErr", msg)) ok = false;

  var house = document.querySelector("input[name='house']:checked");
  if (!showError("", "houseErr", house === null ? "Please choose where you live." : "")) ok = false;

  var why = $("why").value.trim();
  if (why === "") msg = "Please tell us why you want to adopt.";
  else if (!whyRegex.test(why)) msg = "Use 20 to 300 letters and numbers only.";
  else msg = "";
  if (!showError("why", "whyErr", msg)) ok = false;

  if (!showError("", "promiseErr", $("promise").checked ? "" : "Please make the promise.")) ok = false;

  if (!ok) {
    $("success").classList.remove("show");
    showToast("Please fix the marked fields");
    return;
  }

  var petBoxes = document.querySelectorAll("input[name='pets']:checked");
  var pets = [];
  for (var p = 0; p < petBoxes.length; p++) {
    pets.push(petBoxes[p].value);
  }

  var dogName = dogs[Number($("dog").value) - 1].name;
  var text = "Thank you, " + name.split(" ")[0] + "! Your application for " + dogName + " was sent. See you on " + visit + "!";
  if (pets.length > 0) {
    text += " (Other pets: " + pets.join(", ") + ")";
  }
  $("success").textContent = text;
  $("success").classList.add("show");
  $("form").reset();
});


$("favCount").textContent = favourites.length;
showDogs();
