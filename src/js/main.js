let extensionData = [];
let filterData = [];

const extensionStorage = "EXTENSION_STORAGE";
const themeStorage = "THEME_STORAGE";

const createCard = (data) => {
  return `
<div class="card">
          <div class="card-header">
            <img src=${data.logo} class="w-13" />
          </div>
          <div class="card-description">
            <h3 class="title">${data.name}</h3>
            <p class="description">
             ${data.description}
            </p>
          </div>
          <div class="card-footer">
            <button class="btn-remove">Remove</button>
            <label for=${data.name + "BtnRemove"}>
              <input type="checkbox" id=${
                data.name + "BtnRemove"
              } class="hidden peer" ${data.isActive ? "checked" : ""}/>
              <div class="toggle-container">
                <div class="toggle-circle"></div>
              </div>
            </label>
          </div>
        </div>
`;
};

const getDataFromAPI = () => {
  return fetch("data.json")
    .then((res) => res.json())
    .then((res) => res);
};

const getDataFromStorage = () => {
  let data = [];
  try {
    data = JSON.parse(localStorage.getItem(extensionStorage));
  } catch (e) {
    data = [];
    throw new Error(e);
  }

  return data;
};

const removeDataFromStorage = (exName) => {
  let data = [];
  try {
    data = JSON.parse(localStorage.getItem(extensionStorage));
    data = data.filter((el) => el.name !== exName);
    localStorage.setItem(extensionStorage, JSON.stringify(data));
  } catch (e) {
    throw new Error("Gagal menghapus data!");
  }
};

const getThemeFromStorage = () => {
  let theme = null;
  try {
    theme = localStorage.getItem(themeStorage);
    return theme;
  } catch (e) {
    throw new Error("Gagal mendapatkan theme dari Storage!");
  }
};

const updateThemeFromStorage = (value) => {
  try {
    localStorage.setItem(themeStorage, value);
  } catch (e) {
    throw new Error("Gagal mengupdate theme !");
  }
};

const updateDataStorage = (exName) => {
  let data = [];
  try {
    data = JSON.parse(localStorage.getItem(extensionStorage));
    const dataTarget = data.find((el) => el.name === exName);
    dataTarget.isActive = dataTarget.isActive ? false : true;
    data = data.filter((el) => (el.name === exName ? dataTarget : el));
    localStorage.setItem(extensionStorage, JSON.stringify(data));
  } catch (e) {
    throw new Error("Gagal mengupdate data!");
  }
};

const renderTheme = () => {
  const html = document.querySelector("html");
  const themeIcon = document.getElementById("themeIcon");
  themeIcon.setAttribute(
    "src",
    `assets/images/${
      html.classList.contains("dark") ? "icon-sun" : "icon-moon"
    }.svg`
  );

  const appsLogo = document.getElementById("appsLogo");
  appsLogo.setAttribute(
    "src",
    `assets/images/${
      html.classList.contains("dark") ? "logo-dark.svg" : "logo-light.svg"
    }`
  );
};

const renderEvent = (data) => {
  const listContainer = document.getElementById("listContainer");
  listContainer.innerHTML = "";

  if (data.length > 0) {
    let el = "";
    data.forEach((ex) => (el += createCard(ex)));
    listContainer.innerHTML = el;
  } else {
    listContainer.innerHTML = "";
  }
};

document.addEventListener("DOMContentLoaded", async () => {
  if (typeof Storage === "undefined") {
    alert(`Maaf browser kamu tidak mendukung Web Storage`);
    return;
  }

  if (localStorage.getItem(extensionStorage) === null) {
    localStorage.setItem(extensionStorage, JSON.stringify([]));
  }

  if (localStorage.getItem(themeStorage) === null) {
    localStorage.setItem(themeStorage, "");
  }

  const html = document.querySelector("html");
  const getTheme = getThemeFromStorage();

  getTheme === "dark"
    ? html.classList.add("dark")
    : html.removeAttribute("class");

  renderTheme();

  extensionData = getDataFromStorage();

  if (extensionData.length < 1) {
    extensionData = await getDataFromAPI();
    localStorage.setItem(extensionStorage, JSON.stringify(extensionData));
  }

  renderEvent(extensionData);

  document.addEventListener("click", (e) => {
    if (e.target.classList.contains("theme")) {
      html.classList.toggle("dark");

      updateThemeFromStorage(
        `${html.classList.contains("dark") ? "dark" : ""}`
      );
      renderTheme();
    }

    if (e.target.classList.contains("btn-remove")) {
      const targetName = e.target
        .closest(".card")
        ?.querySelector(".title")?.innerText;

      try {
        removeDataFromStorage(targetName);
        Swal.fire({
          title: "Berhasil menghapus data !",
          icon: "success",
        });

        extensionData = getDataFromStorage();

        if (filterData.length > 0) {
          filterData = filterData.filter((data) => data.name !== targetName);
          renderEvent(filterData);
        } else {
          renderEvent(extensionData);
        }
      } catch (e) {
        Swal.fire({
          title: e,
          icon: "error",
        });
      }
    }

    if (e.target.classList.contains("toggle-container")) {
      const targetName = e.target
        .closest(".card")
        ?.querySelector(".title")?.innerText;

      try {
        updateDataStorage(targetName);
        extensionData = getDataFromStorage();
        renderEvent(extensionData);
        const filterList = document.querySelectorAll(".filter");
        filterList.forEach((el) =>
          el.getAttribute("id") !== "all"
            ? (el.checked = false)
            : (el.checked = true)
        );
        if (filterData.length > 0) {
          filterData = [];
        }
      } catch (e) {
        Swal.fire({
          title: e,
          icon: "error",
        });
      }
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.getAttribute("type") === "radio") {
      const value = e.target.getAttribute("value");
      if (value !== "all") {
        filterData = extensionData.filter((el) =>
          value === "active" ? el.isActive : !el.isActive
        );
        renderEvent(filterData);
      } else {
        if (filterData.length > 0) {
          filterData = [];
        }
        renderEvent(extensionData);
      }
    }
  });
});
