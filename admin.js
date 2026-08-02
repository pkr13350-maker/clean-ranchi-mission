import { db } from "./firebase.js";

import {
    getAuth,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    collection,
    addDoc,
    onSnapshot,
    doc,
    updateDoc,
    deleteDoc,
    getDocs,
    increment,
    setDoc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const auth = getAuth();
// ===========================
// Cloudinary Configuration
// ===========================

const CLOUD_NAME = "ltb6olaj";
const UPLOAD_PRESET = "cleanranchi";
// ===========================
// Load Tree & Dustbin Counts
// ===========================

onSnapshot(doc(db, "dashboard", "counts"), (docSnap) => {

    if (docSnap.exists()) {

        const data = docSnap.data();

        const treeCount = document.getElementById("treeCount");
        const dustbinCount = document.getElementById("dustbinCount");

        if (treeCount) treeCount.textContent = data.trees || 0;
        if (dustbinCount) dustbinCount.textContent = data.dustbins || 0;

        const treeInput = document.getElementById("treeInput");
        const dustbinInput = document.getElementById("dustbinInput");

        if (treeInput) treeInput.value = data.trees || 0;
        if (dustbinInput) dustbinInput.value = data.dustbins || 0;
    }

});

// Protect Admin Page
onAuthStateChanged(auth, (user) => {
    if (!user) {
        window.location.href = "index.html";
    }
});

// Logout Function
window.logout = function () {
    signOut(auth).then(() => {
        window.location.href = "index.html";
    });
};

const table = document.getElementById("complaintsTable");
const searchBox = document.getElementById("searchComplaint");

let complaints = [];

// ===========================
// Load Complaints (Real-Time)
// ===========================

onSnapshot(collection(db, "complaints"), (snapshot) => {

    complaints = [];

    snapshot.forEach((docSnap) => {

        complaints.push({
            id: docSnap.id,
            ...docSnap.data()
        });

    });

    displayComplaints(complaints);

});

// ===========================
// Display Complaints
// ===========================

function displayComplaints(data) {
  if (!table) return;

    table.innerHTML = "";

    let total = data.length;
    let pending = 0;
    let progress = 0;
    let resolved = 0;

    data.forEach((item) => {

        if (item.status === "Pending") pending++;
        else if (item.status === "In Progress") progress++;
        else if (item.status === "Resolved") resolved++;

        table.innerHTML += `
<tr>

<td>${item.complaintId || ""}</td>

<td>${item.name || ""}</td>

<td>${item.mobile || ""}</td>

<td>${item.issue || ""}</td>

<td>${item.location || ""}</td>

<td>
${
item.image
? `<img src="${item.image}"
style="width:80px;height:80px;border-radius:8px;object-fit:cover;">`
: "No Photo"
}
</td>

<td>

<select id="status-${item.id}">

<option value="Pending"
${item.status==="Pending"?"selected":""}>
Pending
</option>

<option value="In Progress"
${item.status==="In Progress"?"selected":""}>
In Progress
</option>

<option value="Resolved"
${item.status==="Resolved"?"selected":""}>
Resolved
</option>

</select>

</td>

<td>

<button onclick="viewComplaint('${item.id}')">
View
</button>

<button onclick="changeStatus('${item.id}')">
Update
</button>

<button onclick="deleteComplaint('${item.id}')">
Delete
</button>

</td>

</tr>
`;

    });

 const totalEl = document.getElementById("totalComplaints");
const pendingEl = document.getElementById("pendingComplaints");
const progressEl = document.getElementById("progressComplaints");
const resolvedEl = document.getElementById("resolvedComplaints");

if (totalEl) totalEl.textContent = total;
if (pendingEl) pendingEl.textContent = pending;
if (progressEl) progressEl.textContent = progress;
if (resolvedEl) resolvedEl.textContent = resolved;

}

// ===========================
// Update Status
// ===========================

window.changeStatus = async function(id){

  const statusSelect = document.getElementById(`status-${id}`);
if (!statusSelect) return;

const status = statusSelect.value;

    try{

        await updateDoc(doc(db,"complaints",id),{

            status: status

        });

        alert("✅ Status Updated");

    }catch(error){

        console.error(error);

        alert("❌ Failed to update status.");

    }

}

// ===========================
// Delete Complaint
// ===========================

window.deleteComplaint = async function(id){

    if(!confirm("Delete this complaint?")) return;

    try{

        await deleteDoc(doc(db,"complaints",id));

        alert("✅ Complaint Deleted");

    }catch(error){

        console.error(error);

        alert("❌ Failed to delete complaint.");

    }

}
// ===========================
// Live Search
// ===========================

if (searchBox) {

    searchBox.addEventListener("keyup", function () {

        const value = this.value.toLowerCase();

        const filtered = complaints.filter(item =>

            (item.complaintId || "").toLowerCase().includes(value) ||

            (item.name || "").toLowerCase().includes(value) ||

            (item.issue || "").toLowerCase().includes(value)

        );

        displayComplaints(filtered);

    });

}
window.viewComplaint = function(id){

    const item = complaints.find(c => c.id === id);

    if(!item) return;

    const modalBody = document.getElementById("modalBody");
const viewModal = document.getElementById("viewModal");

if (!modalBody || !viewModal) return;

modalBody.innerHTML = `
    <p><b>Complaint ID:</b> ${item.complaintId || "-"}</p>
<p><b>Name:</b> ${item.name || "-"}</p>
<p><b>Mobile:</b> ${item.mobile || "-"}</p>
<p><b>Issue:</b> ${item.issue || "-"}</p>
<p><b>Location:</b> ${item.location || "-"}</p>
<p><b>Status:</b> ${item.status || "-"}</p>

    ${
        item.image
        ? `<img src="${item.image}" style="width:100%;max-width:400px;border-radius:10px;">`
        : "<p><i>No photo uploaded.</i></p>"
    }
`;

viewModal.style.display = "block";
};

window.closeModal = function () {

    const viewModal = document.getElementById("viewModal");

    if (viewModal) {
        viewModal.style.display = "none";
    }

};
// ===========================
// Sidebar Navigation
// ===========================

const menuItems = document.querySelectorAll(".sidebar li[data-page]");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("pageTitle");

menuItems.forEach(item => {

    item.addEventListener("click", () => {

        const page = item.dataset.page;

        // Hide all pages
        pages.forEach(p => p.style.display = "none");

        // Show selected page safely
        const selectedPage = document.getElementById(page);

        if (selectedPage) {
            selectedPage.style.display = "block";
        }

        // Active menu
        menuItems.forEach(i => i.classList.remove("active"));
        item.classList.add("active");

        // Change title
        if (pageTitle) {
            pageTitle.textContent = item.innerText.trim();
        }

    });

});
// ===========================
// Volunteers Management
// ===========================

const volunteersTable = document.getElementById("volunteersTable");

if (volunteersTable) {

    onSnapshot(collection(db, "volunteers"), (snapshot) => {
      const volunteerCount = document.getElementById("volunteerCount");

if (volunteerCount) {
    volunteerCount.innerText = snapshot.size;
}

        volunteersTable.innerHTML = "";

        snapshot.forEach((docSnap) => {

            const v = {
                id: docSnap.id,
                ...docSnap.data()
            };

            volunteersTable.innerHTML += `
            <tr>
                <td>${v.name || "-"}</td>
                <td>${v.email || "-"}</td>
                <td>${v.phone || "-"}</td>
                <td>${v.area || "-"}</td>

                <td>
                    <select id="vol-status-${v.id}">
                        <option value="Pending" ${v.status=="Pending"?"selected":""}>Pending</option>
                        <option value="Approved" ${v.status=="Approved"?"selected":""}>Approved</option>
                        <option value="Rejected" ${v.status=="Rejected"?"selected":""}>Rejected</option>
                    </select>
                </td>

                <td>
                    <button onclick="updateVolunteer('${v.id}')">Update</button>
                    <button onclick="deleteVolunteer('${v.id}')">Delete</button>
                </td>
            </tr>
            `;

        });

    });

}

window.updateVolunteer = async function(id){

    const status = document.getElementById(`vol-status-${id}`).value;

    try{

        await updateDoc(doc(db,"volunteers",id),{
            status:status
        });

        alert("Volunteer Updated");

    }catch(err){

        console.error(err);

    }

}

window.deleteVolunteer = async function(id){

    if(!confirm("Delete volunteer?")) return;

    try{

        await deleteDoc(doc(db,"volunteers",id));

        alert("Volunteer Deleted");

    }catch(err){

        console.error(err);

    }

}
// ===========================
// Volunteer Management
// ===========================

window.approveVolunteer = async function(id){

    await updateDoc(doc(db,"volunteers",id),{
        status:"Approved"
    });

    await updateDoc(doc(db,"dashboard","live"),{
        volunteers: increment(1)
    });

    alert("Volunteer Approved");

}

window.deleteVolunteer = async function(id){

    if(!confirm("Delete volunteer?")) return;

    await deleteDoc(doc(db,"volunteers",id));

    alert("Volunteer Deleted");

}
window.addDrive = async function () {

    const title = document.getElementById("driveTitle").value;
    const location = document.getElementById("driveLocation").value;
    const date = document.getElementById("driveDate").value;

    if (!title || !location || !date) {
        alert("Fill all fields");
        return;
    }

    await addDoc(collection(db, "drives"), {
        title,
        location,
        date,
        status: "Upcoming"
    });

    await updateDoc(doc(db, "dashboard", "live"), {
        drives: increment(1)
    });

    alert("Drive Added Successfully");

    document.getElementById("driveTitle").value = "";
    document.getElementById("driveLocation").value = "";
    document.getElementById("driveDate").value = "";
};

const drivesList = document.getElementById("drivesList");
if (drivesList) {
 onSnapshot(collection(db, "drives"), (snapshot) => {

    const driveCount = document.getElementById("driveCount");

    if (driveCount) {
        driveCount.innerText = snapshot.size;
    }

    drivesList.innerHTML = "";

    snapshot.forEach((docSnap) => {
            const drive = docSnap.data();

 drivesList.innerHTML += `
<div class="card">

<input type="text"
id="title-${docSnap.id}"
value="${drive.title}">

<input type="text"
id="location-${docSnap.id}"
value="${drive.location}">

<input type="date"
id="date-${docSnap.id}"
value="${drive.date}">

<select id="drive-status-${docSnap.id}">
    <option value="Upcoming" ${drive.status=="Upcoming"?"selected":""}>Upcoming</option>
    <option value="Ongoing" ${drive.status=="Ongoing"?"selected":""}>Ongoing</option>
    <option value="Completed" ${drive.status=="Completed"?"selected":""}>Completed</option>
</select>

<button onclick="updateDrive('${docSnap.id}')">
💾 Save
</button>

<button onclick="deleteDrive('${docSnap.id}')">
🗑 Delete
</button>

</div>
`;
        });
    });
}
window.updateDrive = async function(id){

    await updateDoc(doc(db,"drives",id),{

        title: document.getElementById(`title-${id}`).value,

        location: document.getElementById(`location-${id}`).value,

        date: document.getElementById(`date-${id}`).value,

        status: document.getElementById(`drive-status-${id}`).value

    });

    alert("✅ Drive updated successfully.");

}

window.deleteDrive = async function(id){
const ok = confirm("⚠️ Are you sure you want to delete this drive?\n\nThis action cannot be undone.");

if (!ok) return;

await deleteDoc(doc(db, "drives", id));

alert("✅ Drive deleted successfully.");
}
const searchDrive = document.getElementById("searchDrive");

if (searchDrive) {

    searchDrive.addEventListener("keyup", function () {

        const text = this.value.toLowerCase();

        const cards = document.querySelectorAll("#drivesList .card");

        cards.forEach(card => {

            if (card.innerText.toLowerCase().includes(text)) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }

        });

    });

}
window.saveCounters = async function () {

    const trees = Number(document.getElementById("treeInput").value);
    const dustbins = Number(document.getElementById("dustbinInput").value);

    await setDoc(doc(db, "dashboard", "counters"), {
        trees: trees,
        dustbins: dustbins
    });

    alert("✅ Counts Saved");
};

async function loadCounters() {

    const snap = await getDoc(doc(db, "dashboard", "counters"));

    if (snap.exists()) {

        const data = snap.data();

        document.getElementById("treeCount").textContent = data.trees || 0;
        document.getElementById("dustbinCount").textContent = data.dustbins || 0;

        document.getElementById("treeInput").value = data.trees || 0;
        document.getElementById("dustbinInput").value = data.dustbins || 0;

    }
}

loadCounters();
onSnapshot(doc(db, "dashboard", "counts"), (snap) => {

    if (!snap.exists()) return;

    const data = snap.data();

    document.getElementById("treeCount").textContent = data.trees || 0;

    document.getElementById("dustbinCount").textContent = data.dustbins || 0;

    document.getElementById("treeInput").value = data.trees || 0;

    document.getElementById("dustbinInput").value = data.dustbins || 0;

});
window.saveCounters = async function () {

    const trees = Number(document.getElementById("treeInput").value);

    const dustbins = Number(document.getElementById("dustbinInput").value);

    await setDoc(doc(db, "dashboard", "counts"), {

        trees,

        dustbins

    });

    alert("Counts Saved");

}
window.saveCounters = async function () {

    const trees = Number(document.getElementById("treeInput").value);

    const dustbins = Number(document.getElementById("dustbinInput").value);

    await setDoc(doc(db, "dashboard", "counts"), {
        trees: trees,
        dustbins: dustbins
    });

    alert("✅ Counts Saved");
};
// ==========================
// Total Donations
// ==========================

onSnapshot(collection(db, "donations"), (snapshot) => {

    let total = 0;

    snapshot.forEach((docSnap) => {

        const data = docSnap.data();

        total += Number(data.amount || 0);

    });

    const donationCard = document.getElementById("totalDonation");

    if (donationCard) {
        donationCard.innerText = "₹" + total;
    }

});
// ==========================
// Events Management
// ==========================

const saveEventBtn = document.getElementById("saveEventBtn");
const eventsTable = document.getElementById("eventsTable");

if (saveEventBtn) {

    saveEventBtn.addEventListener("click", async () => {

        const title = document.getElementById("eventTitle").value.trim();
        const date = document.getElementById("eventDate").value;
        const location = document.getElementById("eventLocation").value.trim();
        const description = document.getElementById("eventDescription").value.trim();

        if (!title || !date || !location || !description) {
            alert("Fill all fields.");
            return;
        }

        await addDoc(collection(db, "news"), {
            title,
            date,
            location,
            description
        });

        alert("✅ Event Added");

        document.getElementById("eventTitle").value = "";
        document.getElementById("eventDate").value = "";
        document.getElementById("eventLocation").value = "";
        document.getElementById("eventDescription").value = "";

    });

}

if (eventsTable) {

    onSnapshot(collection(db, "news"), (snapshot) => {

        eventsTable.innerHTML = "";

        snapshot.forEach((docSnap) => {

            const event = docSnap.data();

            eventsTable.innerHTML += `
<tr>

<td>${event.title}</td>

<td>${event.date}</td>

<td>${event.location}</td>

<td>

<button onclick="deleteEvent('${docSnap.id}')">
Delete
</button>

</td>

</tr>
`;

        });

    });

}

window.deleteEvent = async function(id){

    if(!confirm("Delete this event?")) return;

    await deleteDoc(doc(db,"news",id));

    alert("Event Deleted");

}
// ===========================
// Gallery Upload (Cloudinary)
// ===========================

const uploadBtn = document.getElementById("uploadGalleryBtn");

if (uploadBtn) {

    uploadBtn.addEventListener("click", async () => {
      alert("Upload button clicked");

        const file = document.getElementById("galleryImage").files[0];
        const caption = document.getElementById("galleryCaption").value;

        if (!file) {
            alert("Please select an image.");
            return;
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", UPLOAD_PRESET);

        try {

            const response = await fetch(
                `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
                {
                    method: "POST",
                    body: formData
                }
            );

            const data = await response.json();

            const imageUrl = data.secure_url;

await addDoc(collection(db, "gallery"), {
    image: imageUrl,
    createdAt: new Date()
});

alert("✅ Image uploaded successfully!");

        } catch (err) {

            console.error(err);
            alert("Upload failed.");

        }

    });

}
// ===========================
// Gallery Display
// ===========================

const galleryContainer = document.getElementById("galleryContainer");

if (galleryContainer) {

    onSnapshot(collection(db, "gallery"), (snapshot) => {

        galleryContainer.innerHTML = "";

        snapshot.forEach((docSnap) => {

            const item = docSnap.data();

            galleryContainer.innerHTML += `
                <div class="card">
                    <img src="${item.image}" 
                         style="width:100%;border-radius:10px;">
                    <br><br>
                    <button onclick="deleteGalleryImage('${docSnap.id}')">
                        Delete
                    </button>
                </div>
            `;

        });

    });

}

window.deleteGalleryImage = async function(id){

    if(!confirm("Delete this image?")) return;

    await deleteDoc(doc(db,"gallery",id));

    alert("Image Deleted");

}