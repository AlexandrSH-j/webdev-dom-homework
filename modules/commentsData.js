const BASE_URL = "https://wedev-api.sky.pro/api/v2/Alexander";
const LOGIN_URL = "https://wedev-api.sky.pro/api/user/login";
const REGISTER_URL = "https://wedev-api.sky.pro/api/user";

export let comments = [];
export let token = localStorage.getItem("userToken") || null;
export let userName = localStorage.getItem("userName") || null;

export function setToken(newToken) {
  token = newToken;
  if (newToken) {
    localStorage.setItem("userToken", newToken);
  } else {
    localStorage.removeItem("userToken");
  }
}

export function setUserName(newName) {
  userName = newName;
  if (newName) {
    localStorage.setItem("userName", newName);
  } else {
    localStorage.removeItem("userName");
  }
}

export function getCommentsFromServer() {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  return fetch(`${BASE_URL}/comments`, {
    method: "GET",
    headers: headers,
  })
    .then((response) => {
      if (response.status === 500) {
        throw new Error("Сервер сломался, попробуй позже");
      }
      if (!response.ok) {
        throw new Error("Не удалось загрузить комментарии");
      }
      return response.json();
    })
    .then((responseData) => {
      comments = responseData.comments.map((comment) => {
        return {
          id: comment.id,
          name: comment.author.name,
          date: new Date(comment.date).toLocaleString("ru-RU", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
          }).replace(",", ""),
          text: comment.text,
          likes: comment.likes,
          isLiked: comment.isLiked,
        };
      });
    });
}

export function postCommentToServer(text) {
  let responseStatus = 0;

  return fetch(`${BASE_URL}/comments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      text: text,
    }),
  })
    .then((response) => {
      responseStatus = response.status;

      if (responseStatus === 500) {
        throw new Error("Сервер сломался, попробуй позже");
      }
      if (responseStatus === 401) {
        throw new Error("Вы не авторизованы");
      }
      if (responseStatus === 400 || responseStatus === 201) {
        return response.json();
      }
      throw new Error("Неизвестная ошибка сервера");
    })
    .then((data) => {
      if (responseStatus === 400) {
        throw new Error(data.error);
      }
      return data;
    });
}

export function toggleLikeOnServer(id) {
  return fetch(`${BASE_URL}/comments/${id}/toggle-like`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).then((response) => {
    if (response.status === 401) {
      throw new Error("Чтобы поставить лайк, авторизуйтесь");
    }
    if (!response.ok) {
      throw new Error("Ошибка при обновлении лайка");
    }
    return response.json();
  });
}

export function deleteCommentFromServer(id) {
  return fetch(`${BASE_URL}/comments/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).then((response) => {
    if (response.status === 401) {
      throw new Error("Нет прав для удаления");
    }
    if (!response.ok) {
      throw new Error("Ошибка при удалении комментария");
    }
    return response.json();
  });
}

export function loginUser(login, password) {
  let responseStatus = 0;

  return fetch(LOGIN_URL, {
    method: "POST",
    body: JSON.stringify({ login, password }),
  })
    .then((response) => {
      responseStatus = response.status;
      if (responseStatus === 400 || responseStatus === 201) {
        return response.json();
      }
      throw new Error("Ошибка сервера при входе");
    })
    .then((data) => {
      if (responseStatus === 400) {
        throw new Error(data.error);
      }
      return data;
    });
}

export function registerUser(login, name, password) {
  let responseStatus = 0;

  return fetch(REGISTER_URL, {
    method: "POST",
    body: JSON.stringify({ login, name, password }),
  })
    .then((response) => {
      responseStatus = response.status;
      if (responseStatus === 400 || responseStatus === 201) {
        return response.json();
      }
      throw new Error("Ошибка сервера при регистрации");
    })
    .then((data) => {
      if (responseStatus === 400) {
        throw new Error(data.error);
      }
      return data;
    });
}
