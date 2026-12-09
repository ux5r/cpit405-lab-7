// Set this to the public URL of the deployed search worker.
const searchEndpoint = "https://cpit405-photo-search.qurdmo.workers.dev/";
const form = document.querySelector("form");
const gallery = document.querySelector("section");
const statusLine = document.querySelector("[role=status]");
let newestRequest = 0;

function xhrSearch(url) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", url);
    xhr.responseType = "json";
    xhr.onload = () => xhr.status === 200 ? resolve(xhr.response) : reject(Error("Search failed (HTTP " + xhr.status + ")."));
    xhr.onerror = () => reject(Error("Could not reach the search service."));
    xhr.send();
  });
}
function checkedJson(response) {
  if (!response.ok) throw Error("Search failed (HTTP " + response.status + ").");
  return response.json();
}
function promiseSearch(url) {
  return fetch(url).then(checkedJson);
}
async function asyncSearch(url) {
  const response = await fetch(url);
  return await checkedJson(response);
}
function creditLink(label, address) {
  const link = document.createElement("a");
  const url = new URL(address);
  url.searchParams.set("utm_source", "cpit405_photo_search");
  url.searchParams.set("utm_medium", "referral");
  link.href = url.href;
  link.textContent = label;
  return link;
}
function showPhoto(photo) {
  const figure = document.createElement("figure");
  const image = document.createElement("img");
  image.src = photo.urls.small;
  image.alt = photo.alt_description || "Photo by " + photo.user.name;
  image.loading = "lazy";
  const caption = document.createElement("figcaption");
  caption.append("Photo by ", creditLink(photo.user.name, photo.user.links.html), " on ", creditLink("Unsplash", photo.links.html));
  figure.append(image, caption);
  gallery.append(figure);
}
const methods = { xhr: xhrSearch, promises: promiseSearch, async: asyncSearch };
form.addEventListener("submit", async event => {
  event.preventDefault();
  const request = ++newestRequest;
  const query = form.elements.query.value.trim();
  gallery.replaceChildren();
  if (!query) { statusLine.textContent = "Enter a search term."; return; }
  if (!searchEndpoint) { statusLine.textContent = "The Unsplash search service has not been connected yet."; return; }
  statusLine.textContent = "Searching…";
  try {
    const url = new URL(searchEndpoint);
    url.searchParams.set("query", query);
    const data = await methods[form.elements.method.value](url);
    if (request !== newestRequest) return;
    data.results.forEach(showPhoto);
    statusLine.textContent = data.results.length ? "Photos shown: " + data.results.length : "No photos found.";
  } catch (error) {
    if (request === newestRequest) statusLine.textContent = error.message;
  }
});
