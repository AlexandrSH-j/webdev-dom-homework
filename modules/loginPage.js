import {
  loginUser,
  registerUser,
  setToken,
  setUserName,
  getCommentsFromServer,
} from "./commentsData.js";
import { renderComments } from "./render.js";

export function renderLoginPage() {
  const appEl = document.getElementById("app");
  let isLoginMode = true;

  const renderForm = () => {
    appEl.innerHTML = `
      <div class="add-form">
        <h3 style="margin-top: 0;">${isLoginMode ? "Форма входа" : "Форма регистрации"}</h3>
        ${
          isLoginMode
            ? ""
            : `<input type="text" id="reg-name-input" class="add-form-name" style="margin-bottom: 12px;" placeholder="Введите ваше имя" />`
        }
        <input type="text" id="login-input" class="add-form-name" style="margin-bottom: 12px;" placeholder="Введите логин" />
        <input type="password" id="password-input" class="add-form-name" style="margin-bottom: 12px;" placeholder="Введите пароль" />
        
        <div class="add-form-row" style="justify-content: space-between; align-items: center;">
          <button class="add-form-button" id="auth-button">
            ${isLoginMode ? "Войти" : "Зарегистрироваться"}
          </button>
          <a href="#" id="toggle-mode-link" class="auth-link">
            ${isLoginMode ? "Зарегистрироваться" : "Перейти ко входу"}
          </a>
        </div>

        <div style="margin-top: 15px;">
          <a href="#" id="back-to-comments" class="auth-link" style="font-size: 14px;">← Вернуться к комментариям</a>
        </div>
      </div>
    `;

    const authButton = document.getElementById("auth-button");
    const loginInput = document.getElementById("login-input");
    const passwordInput = document.getElementById("password-input");
    const toggleModeLink = document.getElementById("toggle-mode-link");
    const backLink = document.getElementById("back-to-comments");

    toggleModeLink.addEventListener("click", (event) => {
      event.preventDefault();
      isLoginMode = !isLoginMode;
      renderForm();
    });

    backLink.addEventListener("click", (event) => {
      event.preventDefault();
      renderComments();
    });

    authButton.addEventListener("click", () => {
      const login = loginInput.value.trim();
      const password = passwordInput.value.trim();

      if (!login || !password) {
        alert("Пожалуйста, заполните логин и пароль");
        return;
      }

      authButton.disabled = true;
      authButton.textContent = "Подождите...";

      if (isLoginMode) {
        loginUser(login, password)
          .then((responseData) => {
            setToken(responseData.user.token);
            setUserName(responseData.user.name);
            return getCommentsFromServer();
          })
          .then(() => {
            renderComments();
          })
          .catch((error) => {
            alert(error.message === "Failed to fetch" ? "Нет интернета" : error.message);
          })
          .finally(() => {
            authButton.disabled = false;
            authButton.textContent = "Войти";
          });
      } else {
        const regNameInput = document.getElementById("reg-name-input");
        const name = regNameInput.value.trim();

        if (!name) {
          alert("Пожалуйста, введите ваше имя");
          authButton.disabled = false;
          authButton.textContent = "Зарегистрироваться";
          return;
        }

        registerUser(login, name, password)
          .then((responseData) => {
            setToken(responseData.user.token);
            setUserName(responseData.user.name);
            return getCommentsFromServer();
          })
          .then(() => {
            renderComments();
          })
          .catch((error) => {
            alert(error.message === "Failed to fetch" ? "Нет интернета" : error.message);
          })
          .finally(() => {
            authButton.disabled = false;
            authButton.textContent = "Зарегистрироваться";
          });
      }
    });
  };

  renderForm();
}
