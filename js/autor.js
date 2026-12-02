var photoBox = document.getElementById("photo");
var img = new Image();
img.onload = function () {
  photoBox.innerHTML = "";
  img.alt = "Photo of the author";
  photoBox.appendChild(img);
  document.querySelector(".photo-hint").style.display = "none";
};
img.src = "images/autor.jpg";
