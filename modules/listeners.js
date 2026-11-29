import {
  comments,
  token,
  toggleLikeOnServer,
  deleteCommentFromServer,
  getCommentsFromServer,
} from "./commentsData.js";
import { renderComments } from "./render.js";

export function initLikeAndQuoteListeners() {
  const textInput = document.querySelector(".add-form-text");
  const likeButtons = document.querySelectorAll(".like-button");
  const deleteButtons = document.querySelectorAll(".delete-button");
  const commentsElements = document.querySelectorAll(".comment");

  for (const likeButton of likeButtons) {
    likeButton.addEventListener("click", (event) => {
      event.stopPropagation();

      if (!token) {
        alert("Чтобы поставить лайк, пожалуйста, авторизуйтесь");
        return;
      }

      const index = likeButton.dataset.index;
      const comment = comments[index];

      toggleLikeOnServer(comment.id)
        .then((responseData) => {
          comment.likes = responseData.result.likes;
          comment.isLiked = responseData.result.isLiked;
          renderComments();
        })
        .catch((error) => {
          alert(error.message === "Failed to fetch" ? "Нет интернета" : error.message);
        });
    });
  }

  for (const deleteButton of deleteButtons) {
    deleteButton.addEventListener("click", (event) => {
      event.stopPropagation();

      const id = deleteButton.dataset.id;

      deleteCommentFromServer(id)
        .then(() => {
          return getCommentsFromServer();
        })
        .then(() => {
          renderComments();
        })
        .catch((error) => {
          alert(error.message === "Failed to fetch" ? "Нет интернета" : error.message);
        });
    });
  }

  for (const commentElement of commentsElements) {
    commentElement.addEventListener("click", () => {
      if (!token || !textInput) {
        alert("Чтобы ответить на комментарий, пожалуйста, авторизуйтесь");
        return;
      }

      const index = commentElement.dataset.index;
      const currentComment = comments[index];

      textInput.value = `> ${currentComment.name}:\n${currentComment.text}\n\n`;
      textInput.focus();
    });
  }
}