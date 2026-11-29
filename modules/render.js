import {
  comments,
  token,
  userName,
  setToken,
  setUserName,
  postCommentToServer,
  getCommentsFromServer,
} from "./commentsData.js";
import { sanitizeHtml } from "./sanitize.js";
import { initLikeAndQuoteListeners } from "./listeners.js";
import { renderLoginPage } from "./loginPage.js";

export function renderComments() {
  const appEl = document.getElementById("app");

  const commentsHtml = comments
    .map((comment, index) => {
      return `
        <li class="comment" data-index="${index}">
          <div class="comment-header">
            <div>${sanitizeHtml(comment.name)}</div>
            <div>${comment.date}</div>
          </div>
          <div class="comment-body">
            <div class="comment-text">
              ${sanitizeHtml(comment.text)}
            </div>
          </div>
          <div class="comment-footer">
            <div class="likes">
              <span class="likes-counter">${comment.likes}</span>
              <button data-index="${index}" class="like-button ${comment.isLiked ? "-active-like" : ""}"></button>
            </div>
          </div>
        </li>
      `;
    })
    .join("");

  const formOrAuthPromptHtml = token
    ? `
      <div id="comment-adding-loader" style="margin-top: 20px; font-style: italic; color: gray; display: none;">
        Комментарий добавляется...
      </div>
      <div class="add-form" id="add-form">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <input type="text" class="add-form-name" id="name-input" value="${sanitizeHtml(userName)}" readonly />
          <a href="#" id="logout-link" class="auth-link" style="font-size: 14px;">Выйти</a>
        </div>
        <textarea type="textarea" class="add-form-text" id="text-input" placeholder="Введите ваш коментарий" rows="4"></textarea>
        <div class="add-form-row">
          <button class="add-form-button" id="add-button">Написать</button>
        </div>
      </div>
    `
    : `
      <p style="margin-top: 20px;">
        Чтобы добавить комментарий, <a href="#" id="go-to-login" class="auth-link">авторизуйтесь</a>.
      </p>
    `;

  appEl.innerHTML = `
    <ul class="comments" id="comments-list">
      ${commentsHtml}
    </ul>
    ${formOrAuthPromptHtml}
  `;

  initLikeAndQuoteListeners();

  if (!token) {
    const loginLink = document.getElementById("go-to-login");
    loginLink.addEventListener("click", (event) => {
      event.preventDefault();
      renderLoginPage();
    });
    return;
  }

  const logoutLink = document.getElementById("logout-link");
  logoutLink.addEventListener("click", (event) => {
    event.preventDefault();
    setToken(null);
    setUserName(null);
    renderComments();
  });

  const textInput = document.getElementById("text-input");
  const addButton = document.getElementById("add-button");
  const addForm = document.getElementById("add-form");
  const commentAddingLoader = document.getElementById("comment-adding-loader");

  textInput.addEventListener("input", () => textInput.classList.remove("error"));

  addButton.addEventListener("click", () => {
    textInput.classList.remove("error");

    if (textInput.value.trim() === "") {
      textInput.classList.add("error");
      return;
    }

    addForm.style.display = "none";
    commentAddingLoader.style.display = "block";

    postCommentToServer(textInput.value)
      .then(() => {
        return getCommentsFromServer();
      })
      .then(() => {
        renderComments();
      })
      .catch((error) => {
        if (error.message === "Failed to fetch") {
          alert("Кажется, у вас сломался интернет, попробуйте позже");
        } else {
          alert(error.message);
        }
        addForm.style.display = "flex";
        commentAddingLoader.style.display = "none";
      });
  });
}
