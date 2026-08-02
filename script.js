import { db } from "./firebase.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  collection,
  addDoc,
  setDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const auth = getAuth();

// ===========================
// Mobile Menu
// ===========================

function toggleMenu() {

    document.getElementById("menu").classList.toggle("active");
    document.getElementById("overlay").classList.toggle("active");

}

window.toggleMenu = toggleMenu;


// ===========================
// User Login (Coming Soon)
// ===========================



// ===========================
// Admin Login
// ===========================

const adminLoginForm = document.getElementById("adminLoginForm");

if (adminLoginForm) {

    adminLoginForm.addEventListener("submit", async function(e) {

        e.preventDefault();

        const email = document.getElementById("adminEmail").value.trim();
        const password = document.getElementById("adminPassword").value.trim();

        try {

            await signInWithEmailAndPassword(auth, email, password);

            window.location.href = "admin.html";

        } catch (error) {

            console.error(error);

            alert("❌ Invalid Email or Password");

        }

    });

}

// ===========================
// Citizen Registration
// ===========================

const signupForm = document.getElementById("signupForm");

if (signupForm) {

    signupForm.addEventListener("submit", async function(e) {

        e.preventDefault();

        const name = document.getElementById("signupName").value.trim();

        const email = document.getElementById("signupEmail").value.trim();

        const password = document.getElementById("signupPassword").value;

        try {

            await createUserWithEmailAndPassword(auth, email, password);

alert("✅ Account Created Successfully!");

signupForm.reset();

window.location.href = "index.html";

        } catch (error) {

            console.error(error);

            alert(error.message);

        }

    });

}
// ===========================
// Citizen Login
// ===========================

const userLoginForm = document.getElementById("userLoginForm");

if (userLoginForm) {

    userLoginForm.addEventListener("submit", async function (e) {

        e.preventDefault();

        const email = document.getElementById("userEmail").value.trim();
        const password = document.getElementById("userPassword").value.trim();

        try {

            const userCredential =
                await signInWithEmailAndPassword(auth, email, password);

            window.location.href = "user-dashboard.html";


        } catch (error) {

            console.error(error);
            alert("❌ Invalid Email or Password");

        }

    });

}
// ===========================
// Complaint Form
// ===========================

const complaintForm = document.getElementById("complaintForm");

if (complaintForm) {

    complaintForm.addEventListener("submit", async function(e) {

        e.preventDefault();

        const complaintId =
            "CRM-C" + Date.now().toString().slice(-6);

        const name =
            document.getElementById("name").value.trim();

        const mobile =
            document.getElementById("mobile").value.trim();

        const issue =
            document.getElementById("issue").value;

        const location =
            document.getElementById("location").value.trim();

        const description =
            document.getElementById("description").value.trim();

        const photo =
            document.getElementById("photo").files[0];

        let imageUrl = "";

        try {

            if (photo) {

                const formData = new FormData();

                formData.append("file", photo);

                formData.append("upload_preset", "cleanranchi");

                const response = await fetch(
                    "https://api.cloudinary.com/v1_1/ltb6olaj/image/upload",
                    {
                        method: "POST",
                        body: formData
                    }
                );

                const data = await response.json();

                imageUrl = data.secure_url;

            }
if (!auth.currentUser) {

    alert("Please login before submitting a complaint.");

    return;

}
            await addDoc(collection(db, "complaints"), {
              userId: auth.currentUser.uid,

                complaintId,
                name,
                mobile,
                issue,
                location,
                description,
                image: imageUrl,
                status: "Pending",
                createdAt: new Date()

            });

            alert(
                "✅ Complaint Submitted Successfully!\n\nComplaint ID : " +
                complaintId
            );

            complaintForm.reset();

        } catch (error) {

            console.error(error);

            alert("❌ Error submitting complaint.");

        }

    });

}
// ===========================
// Track Complaint
// ===========================

import {
    query,
    where,
    getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

window.trackComplaint = async function () {

    const complaintId = document.getElementById("complaintID").value.trim();

    if (!complaintId) {
        alert("Please enter Complaint ID");
        return;
    }

    try {

        const q = query(
            collection(db, "complaints"),
            where("complaintId", "==", complaintId)
        );

        const snapshot = await getDocs(q);

        if (snapshot.empty) {

            document.getElementById("statusResult").innerHTML = `
                <p style="color:red;">
                    ❌ Complaint not found.
                </p>
            `;

            return;
        }

        const data = snapshot.docs[0].data();

        document.getElementById("statusResult").innerHTML = `
            <div class="status-card">

                <h3>Complaint Details</h3>

                <p><strong>Complaint ID:</strong> ${data.complaintId}</p>

                <p><strong>Name:</strong> ${data.name}</p>

                <p><strong>Issue:</strong> ${data.issue}</p>

                <p><strong>Location:</strong> ${data.location}</p>

                <p><strong>Status:</strong> ${data.status}</p>

                ${
                    data.image
                    ? `<img src="${data.image}"
                        style="
                        width:220px;
                        border-radius:10px;
                        margin-top:10px;
                        ">`
                    : ""
                }

            </div>
        `;

    } catch (error) {

        console.error(error);

        alert("Error fetching complaint.");

    }

};


// ===========================
// Donor Search
// ===========================

function searchDonor() {

    const input =
        document.getElementById("donorSearch").value.toLowerCase();

    const rows =
        document.querySelectorAll(".donor-table tr");

    rows.forEach((row, index) => {

        if (index === 0) return;

        const text =
            row.innerText.toLowerCase();

        row.style.display =
            text.includes(input)
            ? ""
            : "none";

    });

}

window.searchDonor = searchDonor;


// ===========================
// Back To Top
// ===========================

function scrollToTop() {

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}

window.scrollToTop = scrollToTop;
window.forgotPassword = async function () {

    const email = prompt("Enter your registered email:")?.trim();

if (!email) return;

    if (!email) return;

    try {

        await sendPasswordResetEmail(auth, email);

        alert(
            "✅ Password reset email sent.\n\nCheck your Gmail inbox."
        );

    } catch (error) {

        console.error(error);

        console.log(error.code);
console.log(error.message);
alert(error.code);

    }

};

const volunteerForm = document.getElementById("volunteerForm");

if (volunteerForm) {

    volunteerForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const name = document.getElementById("volName").value.trim();
        const email = document.getElementById("volEmail").value.trim();
        const phone = document.getElementById("volPhone").value.trim();
        const area = document.getElementById("volArea").value.trim();

        try {

            await addDoc(collection(db, "volunteers"), {

                name,
                email,
                phone,
                area,
                status: "Pending",
                createdAt: serverTimestamp()

            });

            alert("✅ Volunteer Registered Successfully!");

            volunteerForm.reset();

        } catch (error) {

            console.error(error);
            alert(error.message);

        }

    });

}
const publicDrives = document.getElementById("publicDrives");

if (publicDrives) {

    onSnapshot(collection(db, "drives"), (snapshot) => {

        publicDrives.innerHTML = "";

        snapshot.forEach((docSnap) => {

            const drive = docSnap.data();

            publicDrives.innerHTML += `
                <div class="drive-card">

                    <h3>${drive.title}</h3>

                    <p>📍 ${drive.location}</p>

                    <p>📅 ${drive.date}</p>

                    <p>Status: <strong>${drive.status}</strong></p>

                </div>
            `;
        });

    });

}
// ==========================
// Live Drive Count
// ==========================

onSnapshot(collection(db, "drives"), (snapshot) => {

    const liveDrives = document.getElementById("liveDrives");

    if (liveDrives) {
        liveDrives.innerText = snapshot.size;
    }

});
// ===========================
// Load Events
// ===========================

const eventsContainer = document.getElementById("eventsContainer");

if (eventsContainer) {

    onSnapshot(collection(db, "news"), (snapshot) => {

        eventsContainer.innerHTML = "";

        snapshot.forEach((docSnap) => {

            const event = docSnap.data();

            eventsContainer.innerHTML += `
                <div class="event-card">

                    <h3>${event.title}</h3>

                    <p>📅 ${event.date}</p>

                    <p>📍 ${event.location}</p>

                    <p>${event.description}</p>

                </div>
            `;

        });

    });

}
// ==========================
// Gallery Preview (5 Images)
// ==========================

const galleryContainer = document.getElementById("galleryContainer");
const viewMoreBtn = document.getElementById("viewMoreGallery");

if (galleryContainer && viewMoreBtn) {

    let galleryImages = [];

    onSnapshot(collection(db, "gallery"), (snapshot) => {

        galleryImages = [];

        snapshot.forEach((docSnap) => {
            galleryImages.push(docSnap.data());
        });

        showGallery(5);

        if (galleryImages.length <= 5) {
            viewMoreBtn.style.display = "none";
        } else {
            viewMoreBtn.style.display = "inline-block";
        }

    });

    function showGallery(limit) {

        galleryContainer.innerHTML = "";

        galleryImages.slice(0, limit).forEach((data) => {

            galleryContainer.innerHTML += `
                <div class="gallery-card">
                    <img src="${data.image}" alt="Gallery Image">
                </div>
            `;

        });

    }

    viewMoreBtn.addEventListener("click", () => {

        window.location.href = "gallery.html";

    });

}