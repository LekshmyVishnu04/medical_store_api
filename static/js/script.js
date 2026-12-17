
// ==========================================
// 1. USER LOGIN
// ==========================================

document.getElementById("loginForm")?.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const errorMessage = document.getElementById("error-message");

    errorMessage.textContent = "";

    const formData = new URLSearchParams();

    formData.append("username", email);
    formData.append("password", password);

    try {

        const response = await fetch("/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {

            errorMessage.textContent = data.detail || "Login failed";
            return;

        }

        // Store JWT token
        sessionStorage.setItem("access_token", data.access_token);

        // Redirect to dashboard
        window.location.href = "/dashboard";

    } catch (error) {

        errorMessage.textContent = "Unable to connect to server";
        console.error("Login error:", error);

    }

});


// ==========================================
// 2. USER SIGNUP
// ==========================================

document.getElementById("signupForm")?.addEventListener("submit", async function (event) {

    event.preventDefault();

    const username = document.getElementById("username").value;
    const email = document.getElementById("signup-email").value;
    const password = document.getElementById("signup-password").value;

    const errorMessage = document.getElementById("signup-error");
    const successMessage = document.getElementById("signup-success");

    errorMessage.textContent = "";
    successMessage.textContent = "";

    const userData = {
        username: username,
        email: email,
        password: password
    };

    try {

        const response = await fetch("/auth/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (!response.ok) {

            errorMessage.textContent = data.detail || "Registration failed";
            return;

        }

        successMessage.textContent = "Registration successful! Please login.";

        document.getElementById("signupForm").reset();

    } catch (error) {

        errorMessage.textContent = "Unable to connect to server";
        console.error("Signup error:", error);

    }

});


// ==========================================
// 3. LOAD MEDICINES
// ==========================================

async function loadMedicines(search = "") {

    const token = sessionStorage.getItem("access_token");

    const medicineList = document.getElementById("medicine-list");
    const errorMessage = document.getElementById("medicine-error");

    // Execute only on medicine listing page
    if (!medicineList) {
        return;
    }

    // Check login token
    if (!token) {

        window.location.href = "/";
        return;

    }

    try {

        let url = "/medicines/";

        if (search) {

            url += "?search=" + encodeURIComponent(search);

        }

        const response = await fetch(url, {

            method: "GET",

            headers: {
                "Authorization": "Bearer " + token
            }

        });

        const data = await response.json();

        if (!response.ok) {

            errorMessage.textContent = data.detail || "Unable to load medicines";
            return;

        }

        // Clear previous records
        medicineList.innerHTML = "";

        errorMessage.textContent = "";

        if (data.length === 0) {

            medicineList.innerHTML =
                "<tr><td colspan='6'>No medicines found</td></tr>";

            return;

        }

        // Display medicines
        data.forEach(medicine => {

            const row = document.createElement("tr");

            const values = [

                medicine.id,
                medicine.medicine_name,
                medicine.description || "-",
                medicine.available_stock,
                new Date(medicine.added_at).toLocaleString()

            ];

            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);

            });

            // Action column (Edit/Delete will be implemented next)
            const actionCell = document.createElement("td");

            actionCell.textContent = "Edit / Delete";

            row.appendChild(actionCell);

            medicineList.appendChild(row);

        });

    } catch (error) {

        errorMessage.textContent = "Unable to connect to server";

        console.error("Medicine loading error:", error);

    }

}


// ==========================================
// 4. INITIALIZE PAGE
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    // Load medicines on listing page
    loadMedicines();

    // Medicine search
    const searchInput = document.getElementById("search-medicine");

    if (searchInput) {

        searchInput.addEventListener("input", function () {

            loadMedicines(this.value);

        });

    }

});


// ==========================================
// LOAD MEDICINES
// ==========================================

async function loadMedicines(search = "") {

    const token = sessionStorage.getItem("access_token");

    const medicineList = document.getElementById("medicine-list");
    const errorMessage = document.getElementById("medicine-error");

    if (!medicineList) return;

    if (!token) {
        window.location.href = "/";
        return;
    }

    try {

        let url = "/medicines/";

        if (search) {
            url += "?search=" + encodeURIComponent(search);
        }

        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok) {
            errorMessage.textContent = data.detail || "Unable to load medicines";
            return;
        }

        medicineList.innerHTML = "";
        errorMessage.textContent = "";

        if (data.length === 0) {
            medicineList.innerHTML =
                "<tr><td colspan='6'>No medicines found</td></tr>";
            return;
        }

        data.forEach(medicine => {

            const row = document.createElement("tr");

            const values = [
                medicine.id,
                medicine.medicine_name,
                medicine.description || "-",
                medicine.available_stock,
                new Date(medicine.added_at).toLocaleString()
            ];

            values.forEach(value => {

                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);

            });

            // Edit button
            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "btn";
            editButton.style.marginBottom = "5px";

            editButton.addEventListener("click", function () {
                window.location.href = `/edit-medicine-page/${medicine.id}`;
            });

            // Delete button
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.style.backgroundColor = "#dc3545";
            deleteButton.style.color = "white";
            deleteButton.style.padding = "10px";
            deleteButton.style.border = "none";
            deleteButton.style.borderRadius = "5px";
            deleteButton.style.cursor = "pointer";

            deleteButton.addEventListener("click", function () {
                deleteMedicine(medicine.id);
            });

            actionCell.appendChild(editButton);
            actionCell.appendChild(deleteButton);

            row.appendChild(actionCell);

            medicineList.appendChild(row);

        });

    } catch (error) {

        errorMessage.textContent = "Unable to connect to server";
        console.error(error);

    }
}


// ==========================================
// DELETE MEDICINE
// ==========================================

async function deleteMedicine(medicineId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this medicine?"
    );

    if (!confirmDelete) return;

    const token = sessionStorage.getItem("access_token");

    try {

        const response = await fetch(`/medicines/${medicineId}`, {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.detail || "Unable to delete medicine");
            return;
        }

        alert("Medicine deleted successfully!");

        loadMedicines();

    } catch (error) {

        alert("Unable to connect to server");
        console.error(error);

    }
}


// ==========================================
// INITIALIZE MEDICINE LISTING
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    loadMedicines();

    const searchInput = document.getElementById("search-medicine");

    if (searchInput) {

        searchInput.addEventListener("input", function () {
            loadMedicines(this.value);
        });

    }

});


// ==========================================
// LOAD MEDICINE DETAILS FOR EDITING
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    const editForm = document.getElementById("editMedicineForm");

    if (!editForm) return;

    const medicineId = editForm.dataset.medicineId;

    const token = sessionStorage.getItem("access_token");

    const errorMessage = document.getElementById("edit-error");

    if (!token) {
        window.location.href = "/";
        return;
    }

    try {

        const response = await fetch(`/medicines/${medicineId}`, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok) {
            errorMessage.textContent = data.detail || "Medicine not found";
            return;
        }

        document.getElementById("edit-name").value = data.medicine_name;
        document.getElementById("edit-description").value = data.description || "";
        document.getElementById("edit-stock").value = data.available_stock;

    } catch (error) {

        errorMessage.textContent = "Unable to load medicine details";

    }

});


// ==========================================
// UPDATE MEDICINE
// ==========================================

document.getElementById("editMedicineForm")?.addEventListener("submit", async function (event) {

    event.preventDefault();

    const medicineId = this.dataset.medicineId;

    const token = sessionStorage.getItem("access_token");

    const errorMessage = document.getElementById("edit-error");
    const successMessage = document.getElementById("edit-success");

    errorMessage.textContent = "";
    successMessage.textContent = "";

    const medicineData = {
        medicine_name: document.getElementById("edit-name").value,
        description: document.getElementById("edit-description").value || null,
        available_stock: Number(document.getElementById("edit-stock").value)
    };

    try {

        const response = await fetch(`/medicines/${medicineId}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },

            body: JSON.stringify(medicineData)

        });

        const data = await response.json();

        if (!response.ok) {
            errorMessage.textContent = data.detail || "Update failed";
            return;
        }

        successMessage.textContent = "Medicine updated successfully!";

        setTimeout(function () {
            window.location.href = "/medicines-page";
        }, 1000);

    } catch (error) {

        errorMessage.textContent = "Unable to connect to server";

    }

});


// ==========================================
// ADD MEDICINE
// ==========================================

document.getElementById("addMedicineForm")?.addEventListener("submit", async function (event) {

    event.preventDefault();

    const token = sessionStorage.getItem("access_token");

    const errorMessage = document.getElementById("add-error");
    const successMessage = document.getElementById("add-success");

    errorMessage.textContent = "";
    successMessage.textContent = "";

    if (!token) {
        window.location.href = "/";
        return;
    }

    const medicineData = {
        medicine_name: document.getElementById("medicine-name").value,
        description: document.getElementById("medicine-description").value || null,
        available_stock: Number(document.getElementById("available-stock").value)
    };

    try {

        const response = await fetch("/medicines/", {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },

            body: JSON.stringify(medicineData)

        });

        const data = await response.json();

        if (!response.ok) {

            errorMessage.textContent = data.detail || "Unable to add medicine";
            return;

        }

        successMessage.textContent = "Medicine added successfully!";

        document.getElementById("addMedicineForm").reset();

        setTimeout(function () {
            window.location.href = "/medicines-page";
        }, 1000);

    } catch (error) {

        errorMessage.textContent = "Unable to connect to server";

        console.error("Add medicine error:", error);

    }

});


// ==========================================
// LOGOUT FUNCTIONALITY
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const token = sessionStorage.getItem("access_token");

    const navbar = document.getElementById("mainNavbar");

    const logoutButton = document.getElementById("logoutButton");

    // Show navbar only when user is logged in
    if (navbar && token) {
        navbar.style.display = "flex";
    }

    // Logout button click
    if (logoutButton) {

        logoutButton.addEventListener("click", function () {

            const confirmLogout = confirm(
                "Are you sure you want to logout?"
            );

            if (!confirmLogout) return;

            // Remove JWT token
            sessionStorage.removeItem("access_token");

            // Redirect to login page
            window.location.href = "/";

        });

    }

});

