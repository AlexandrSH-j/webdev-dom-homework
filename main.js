import { getCommentsFromServer } from "./modules/commentsData.js";
import { renderComments } from "./modules/render.js";

const appEl = document.getElementById("app");

getCommentsFromServer()
  .then(() => {
    renderComments();
  })
  .catch((error) => {
    if (error.message === "Failed to fetch") {
      appEl.innerHTML = `<p>Кажется, у вас сломался интернет, попробуйте обновить страницу позже.</p>`;
      alert("Кажется, у вас сломался интернет, попробуйте позже");
    } else {
      appEl.innerHTML = `<p>${error.message}</p>`;
      alert(error.message);
    }
  });
