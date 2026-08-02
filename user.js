import { db } from "./firebase.js";

import {
    getAuth,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    collection,
    query,
    where,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const auth = getAuth();

const table = document.getElementById("myComplaintsTable");

// Check login
onAuthStateChanged(auth, (user) => {

    if (!user) {

        window.location.href = "index.html";
        return;

    }

    loadComplaints(user.uid);

});

// Logout
window.logout = function () {

    signOut(auth).then(() => {

        window.location.href = "index.html";

    });

};

// Load only logged-in user's complaints
function loadComplaints(uid) {

    const q = query(
        collection(db, "complaints"),
        where("userId", "==", uid)
    );

    onSnapshot(q, (snapshot) => {

        table.innerHTML = "";

        let total = 0;
        let pending = 0;
        let resolved = 0;

        snapshot.forEach((doc) => {

            total++;

            const data = doc.data();

            if (data.status === "Pending") pending++;
            if (data.status === "Resolved") resolved++;

            table.innerHTML += `

            <tr>

            <td>${data.complaintId}</td>

            <td>${data.issue}</td>

            <td>${data.location}</td>

            <td>${data.status}</td>

            <td>

            ${
                data.image
                ? `<img src="${data.image}" style="width:80px;border-radius:8px;">`
                : "No Photo"
            }

            </td>

            </tr>

            `;

        });

        document.getElementById("totalMyComplaints").innerHTML = total;
        document.getElementById("pendingMyComplaints").innerHTML = pending;
        document.getElementById("resolvedMyComplaints").innerHTML = resolved;

    });

}
import {
  collection,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const galleryContainer = document.getElementById("galleryContainer");

if (galleryContainer) {

  onSnapshot(collection(db, "gallery"), (snapshot) => {

    galleryContainer.innerHTML = "";

    snapshot.forEach((docSnap) => {

      const data = docSnap.data();

      galleryContainer.innerHTML += `
        <div class="team-card">
          <img src="${data.image}"
               style="width:100%;height:220px;object-fit:cover;border-radius:10px;">
        </div>
      `;

    });

  });

}
// ==========================
// Gallery
// ==========================

const galleryContainer = document.getElementById("galleryContainer");

if (galleryContainer) {

    onSnapshot(collection(db, "gallery"), (snapshot) => {

        galleryContainer.innerHTML = "";

        snapshot.forEach((docSnap) => {

            const data = docSnap.data();

            galleryContainer.innerHTML += `
                <div class="team-card">
                    <img src="${data.image}"
                    style="width:100%;height:220px;object-fit:cover;border-radius:10px;">
                </div>
            `;

        });

    });

}