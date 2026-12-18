let students = JSON.parse(localStorage.getItem("students")) || [];
let editIndex = -1;

// --- Security: escape any user-entered text before injecting into HTML ---
function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

// --- Basic format validation ---
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
    return /^[0-9]{10}$/.test(phone);
}

function addStudent() {
    let name = document.getElementById("studentName").value.trim();
    let roll = document.getElementById("rollNumber").value.trim();
    let email = document.getElementById("email").value.trim();
    let phone = document.getElementById("phone").value.trim();
    let course = document.getElementById("course").value.trim();

    if (name === "" || roll === "" || email === "" || phone === "" || course === "") {
        alert("Please fill all the fields!");
        return;
    }

    if (!isValidEmail(email)) {
        alert("Please enter a valid email address.");
        return;
    }

    if (!isValidPhone(phone)) {
        alert("Please enter a valid 10-digit phone number.");
        return;
    }

    // Prevent duplicate roll numbers (ignore the student currently being edited)
    let duplicate = students.some((s, i) =>
        s.roll.toLowerCase() === roll.toLowerCase() && i !== editIndex
    );
    if (duplicate) {
        alert("A student with this roll number already exists!");
        return;
    }

    if (editIndex !== -1) {
        students[editIndex] = { name, roll, email, phone, course };
        cancelEdit();
    } else {
        students.push({ name, roll, email, phone, course });
    }

    saveStudents();
    displayStudents();
    clearForm();
}

function renderRows(list) {
    let studentList = document.getElementById("studentList");
    studentList.innerHTML = "";

    if (list.length === 0) {
        studentList.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center; color:#888; padding:20px;">
                    No students found
                </td>
            </tr>`;
        return;
    }

    list.forEach(({ student, index }) => {
        let row = document.createElement("tr");
        row.innerHTML = `
            <td>${escapeHtml(student.name)}</td>
            <td>${escapeHtml(student.roll)}</td>
            <td>${escapeHtml(student.email)}</td>
            <td>${escapeHtml(student.phone)}</td>
            <td>${escapeHtml(student.course)}</td>
            <td>
                <button class="edit-btn" onclick="editStudent(${index})">Edit</button>
                <button class="delete-btn" onclick="deleteStudent(${index})">Delete</button>
            </td>
        `;
        studentList.appendChild(row);
    });
}

function displayStudents() {
    renderRows(students.map((student, index) => ({ student, index })));
    updateDashboard();
}

function editStudent(index) {
    let student = students[index];

    document.getElementById("studentName").value = student.name;
    document.getElementById("rollNumber").value = student.roll;
    document.getElementById("email").value = student.email;
    document.getElementById("phone").value = student.phone;
    document.getElementById("course").value = student.course;

    editIndex = index;

    let btn = document.querySelector(".form-box .primary-btn");
    btn.textContent = "Update Student";
    document.getElementById("cancelEditBtn").style.display = "inline-block";

    document.getElementById("studentName").scrollIntoView({ behavior: "smooth", block: "center" });
}

function cancelEdit() {
    editIndex = -1;
    document.querySelector(".form-box .primary-btn").textContent = "Add Student";
    document.getElementById("cancelEditBtn").style.display = "none";
    clearForm();
}

function deleteStudent(index) {
    if (confirm("Are you sure you want to delete this student?")) {
        students.splice(index, 1);
        if (editIndex === index) cancelEdit(); // in case they deleted the one they were editing
        saveStudents();
        displayStudents();
    }
}

function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}

function clearForm() {
    document.getElementById("studentName").value = "";
    document.getElementById("rollNumber").value = "";
    document.getElementById("email").value = "";
    document.getElementById("phone").value = "";
    document.getElementById("course").value = "";
    document.getElementById("studentName").focus();
}

function searchStudent() {
    let searchValue = document.getElementById("searchStudent").value.toLowerCase();

    let filtered = students
        .map((student, index) => ({ student, index }))
        .filter(({ student }) =>
            student.name.toLowerCase().includes(searchValue) ||
            student.roll.toLowerCase().includes(searchValue)
        );

    renderRows(filtered);
}

function updateDashboard() {
    document.getElementById("totalStudents").textContent = students.length;

    let courses = new Set(students.map(student => student.course.toLowerCase()));
    document.getElementById("totalCourses").textContent = courses.size;
}

// Allow pressing Enter in any form field to submit
document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".form-box input").forEach(input => {
        input.addEventListener("keyup", (e) => {
            if (e.key === "Enter") addStudent();
        });
    });
});

displayStudents();