import { db } from "./firebase.js";

import {
    collection,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const galleryGrid = document.getElementById("galleryGrid");

onSnapshot(collection(db, "gallery"), (snapshot) => {

    galleryGrid.innerHTML = "";

    snapshot.forEach((docSnap) => {

        const data = docSnap.data();

        galleryGrid.innerHTML += `
            <img
                src="${data.image}"
                alt="Gallery Image"
                onclick="openImage('${data.image}')">
        `;

    });

});

window.openImage = function(image){

    document.getElementById("previewImage").src = image;

    document.getElementById("lightbox").style.display = "flex";

}