const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    let users = JSON.parse(localStorage.getItem("users")) || [];
    if (users.find((u) => u.email === email)) {
      alert("Email already exists");
      return;
    }

    users.push({ name, email, password });
    localStorage.setItem("users", JSON.stringify(users));
    alert("Signup successful!");
    window.location.href = "index.html";
  });
}


const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    const users = JSON.parse(localStorage.getItem("users")) || [];
    const user = users.find(
      (u) => u.email === email && u.password === password
    );

    if (user) {
      localStorage.setItem("currentUser", JSON.stringify(user));
      window.location.href = "main.html";
    } else {
      document.getElementById("errorMsg").innerText =
        "Invalid email or password";
    }
  });
}


const currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser && window.location.pathname.includes("main.html")) {
  window.location.href = "index.html";
}


if (currentUser) {
  const greeting = document.getElementById("userGreeting");
  if (greeting) greeting.innerText = `Hello, ${currentUser.name}`;
}


const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
  });
}


const postBtn = document.getElementById("postBtn");
const feed = document.getElementById("feed");
let posts = JSON.parse(localStorage.getItem("posts")) || [];

function renderPosts() {
  if (!feed) return;
  feed.innerHTML = "";
  posts.forEach((p, index) => {
    const postDiv = document.createElement("div");
    postDiv.className = "bg-white p-4 rounded shadow";

    const imgHTML = p.image
      ? `<img src="${p.image}" class="mb-2 max-h-64 w-full object-cover rounded">`
      : "";
    const likeText = `Likes: ${p.likes || 0}`;
    const commentsHTML = (p.comments || [])
      .map((c) => `<p class="text-sm">${c}</p>`)
      .join("");

    postDiv.innerHTML = `
  <p class="font-medium mb-1">${p.user}</p>
  <p class="mb-2">${p.text}</p>
  ${imgHTML}
  <button class="likeBtn text-white py-1 px-2 rounded mr-2">❤️</button>
  <button class="editBtn bg-yellow-400 text-white py-1 px-2 rounded mr-2">Edit</button>
  <button class="deleteBtn bg-red-500 text-white py-1 px-2 rounded">Delete</button>
  <p class="mt-2">${likeText}</p>
  <div class="mt-2">${commentsHTML}</div>
  <input type="text" placeholder="Add comment" class="commentInput border p-1 rounded mt-2 w-full">
`;

    postDiv.querySelector(".likeBtn").addEventListener("click", () => {
      p.likes = (p.likes || 0) + 1;
      localStorage.setItem("posts", JSON.stringify(posts));
      renderPosts();
    });

 
    postDiv.querySelector(".deleteBtn").addEventListener("click", () => {
      if (p.user === currentUser.name) {
        posts.splice(index, 1);
        localStorage.setItem("posts", JSON.stringify(posts));
        renderPosts();
      } else {
        alert("You can only delete your own posts");
      }
    });


    postDiv.querySelector(".editBtn").addEventListener("click", () => {
      if (p.user === currentUser.name) {
        const newText = prompt("Edit your post:", p.text);
        if (newText) {
          p.text = newText;
          localStorage.setItem("posts", JSON.stringify(posts));
          renderPosts();
        }
      } else {
        alert("You can only edit your own posts");
      }
    });

    const commentInput = postDiv.querySelector(".commentInput");
    commentInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter" && commentInput.value.trim()) {
        p.comments = p.comments || [];
        p.comments.push(`${currentUser.name}: ${commentInput.value}`);
        localStorage.setItem("posts", JSON.stringify(posts));
        renderPosts();
      }
    });

    feed.appendChild(postDiv);
  });
}

renderPosts();

if (postBtn) {
  postBtn.addEventListener("click", () => {
    const text = document.getElementById("postText").value;
    const imageInput = document.getElementById("postImage");
    if (!text && !imageInput.files.length)
      return alert("Enter text or select image");

    const reader = new FileReader();
    reader.onload = function (e) {
      const image = e.target.result;
      posts.unshift({
        user: currentUser.name,
        text,
        image,
        likes: 0,
        comments: [],
      });
      localStorage.setItem("posts", JSON.stringify(posts));
      document.getElementById("postText").value = "";
      imageInput.value = "";
      renderPosts();
    };
    if (imageInput.files.length) {
      reader.readAsDataURL(imageInput.files[0]);
    } else {
      posts.unshift({ user: currentUser.name, text, likes: 0, comments: [] });
      localStorage.setItem("posts", JSON.stringify(posts));
      document.getElementById("postText").value = "";
      renderPosts();
    }
  });
}
