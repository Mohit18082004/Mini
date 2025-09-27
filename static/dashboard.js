document.addEventListener('DOMContentLoaded', function() {
    // Initialize the application
    initApp();
});

function initApp() {
    // Set up event listeners
    const addPatientForm = document.getElementById('addPatientForm');
    if (addPatientForm) {
        addPatientForm.addEventListener('submit', handleAddPatient);
    }
    
    // Set up search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
    }
    
    // Set current date as default for admission date
    const today = new Date().toISOString().split('T')[0];
    const admissionDateField = document.getElementById('admission_date');
    if (admissionDateField) {
        admissionDateField.value = today;
    }
    
    // Load initial patient data if on the dashboard
    if (window.location.pathname === '/' || window.location.pathname === '/dashboard') {
        loadPatients();
    }
}

// Modal functions
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Close modals when clicking outside
window.onclick = function(event) {
    const modals = document.getElementsByClassName('modal');
    for (let i = 0; i < modals.length; i++) {
        if (event.target == modals[i]) {
            modals[i].style.display = 'none';
        }
    }
}

// Show notification
function showNotification(message, isSuccess) {
    const notification = document.getElementById('notification');
    if (!notification) return;
    
    notification.textContent = message;
    notification.className = 'notification ' + (isSuccess ? 'success' : 'error');
    notification.style.display = 'block';
    
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

// Handle add patient form submission
function handleAddPatient(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const patientData = {
        first_name: formData.get('first_name'),
        last_name: formData.get('last_name'),
        date_of_birth: formData.get('date_of_birth'),
        gender: formData.get('gender'),
        contact_number: formData.get('contact_number'),
        email: formData.get('email'),
        address: formData.get('address'),
        blood_type: formData.get('blood_type'),
        primary_diagnosis: formData.get('primary_diagnosis'),
        attending_physician: formData.get('attending_physician'),
        admission_date: formData.get('admission_date'),
        status: formData.get('status'),
        notes: formData.get('notes')
    };
    
    // Send request to server
    fetch('/add_patient', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(patientData)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(data => {
        if (data.success) {
            showNotification('Patient added successfully!', true);
            e.target.reset();
            closeModal('addPatientModal');
            
            // Reload patient list if on dashboard
            if (window.location.pathname === '/' || window.location.pathname === '/dashboard') {
                loadPatients();
            }
        } else {
            showNotification('Error: ' + data.message, false);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error adding patient. Please try again.', false);
    });
}

// Handle search functionality
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const patientRows = document.querySelectorAll('#patientsTable tbody tr');
    
    patientRows.forEach(row => {
        const patientText = row.textContent.toLowerCase();
        if (patientText.includes(searchTerm)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Load patients for dashboard
function loadPatients() {
    fetch('/get_patients')
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(patients => {
        const tableBody = document.querySelector('#patientsTable tbody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        patients.forEach(patient => {
            const row = document.createElement('tr');
            
            // Format date of birth for display
            const dob = new Date(patient.date_of_birth);
            const formattedDob = dob.toLocaleDateString();
            
            // Format admission date for display
            const admissionDate = new Date(patient.admission_date);
            const formattedAdmissionDate = admissionDate.toLocaleDateString();
            
            row.innerHTML = `
                <td>${patient.first_name} ${patient.last_name}</td>
                <td>${formattedDob}</td>
                <td>${patient.gender}</td>
                <td>${patient.contact_number}</td>
                <td>${patient.primary_diagnosis}</td>
                <td>${patient.attending_physician}</td>
                <td>${formattedAdmissionDate}</td>
                <td>${patient.status}</td>
                <td>
                    <button class="btn btn-info" onclick="viewPatient(${patient.id})">View</button>
                    <button class="btn btn-warning" onclick="editPatient(${patient.id})">Edit</button>
                    <button class="btn btn-danger" onclick="deletePatient(${patient.id})">Delete</button>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error loading patients. Please try again.', false);
    });
}

// View patient details
function viewPatient(patientId) {
    fetch(`/get_patient/${patientId}`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(patient => {
        // Populate view modal with patient data
        document.getElementById('viewFirstName').textContent = patient.first_name;
        document.getElementById('viewLastName').textContent = patient.last_name;
        document.getElementById('viewDob').textContent = new Date(patient.date_of_birth).toLocaleDateString();
        document.getElementById('viewGender').textContent = patient.gender;
        document.getElementById('viewContact').textContent = patient.contact_number;
        document.getElementById('viewEmail').textContent = patient.email;
        document.getElementById('viewAddress').textContent = patient.address;
        document.getElementById('viewBloodType').textContent = patient.blood_type;
        document.getElementById('viewDiagnosis').textContent = patient.primary_diagnosis;
        document.getElementById('viewPhysician').textContent = patient.attending_physician;
        document.getElementById('viewAdmissionDate').textContent = new Date(patient.admission_date).toLocaleDateString();
        document.getElementById('viewStatus').textContent = patient.status;
        document.getElementById('viewNotes').textContent = patient.notes;
        
        openModal('viewPatientModal');
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error loading patient details. Please try again.', false);
    });
}

// Edit patient
function editPatient(patientId) {
    fetch(`/get_patient/${patientId}`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(patient => {
        // Populate edit form with patient data
        document.getElementById('edit_first_name').value = patient.first_name;
        document.getElementById('edit_last_name').value = patient.last_name;
        document.getElementById('edit_date_of_birth').value = patient.date_of_birth;
        document.getElementById('edit_gender').value = patient.gender;
        document.getElementById('edit_contact_number').value = patient.contact_number;
        document.getElementById('edit_email').value = patient.email;
        document.getElementById('edit_address').value = patient.address;
        document.getElementById('edit_blood_type').value = patient.blood_type;
        document.getElementById('edit_primary_diagnosis').value = patient.primary_diagnosis;
        document.getElementById('edit_attending_physician').value = patient.attending_physician;
        document.getElementById('edit_admission_date').value = patient.admission_date;
        document.getElementById('edit_status').value = patient.status;
        document.getElementById('edit_notes').value = patient.notes;
        
        // Set the patient ID in the form for submission
        document.getElementById('editPatientForm').dataset.patientId = patientId;
        
        openModal('editPatientModal');
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error loading patient for editing. Please try again.', false);
    });
}

// Handle edit patient form submission
function handleEditPatient(e) {
    e.preventDefault();
    
    const patientId = e.target.dataset.patientId;
    const formData = new FormData(e.target);
    const patientData = {
        first_name: formData.get('first_name'),
        last_name: formData.get('last_name'),
        date_of_birth: formData.get('date_of_birth'),
        gender: formData.get('gender'),
        contact_number: formData.get('contact_number'),
        email: formData.get('email'),
        address: formData.get('address'),
        blood_type: formData.get('blood_type'),
        primary_diagnosis: formData.get('primary_diagnosis'),
        attending_physician: formData.get('attending_physician'),
        admission_date: formData.get('admission_date'),
        status: formData.get('status'),
        notes: formData.get('notes')
    };
    
    // Send request to server
    fetch(`/update_patient/${patientId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(patientData)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(data => {
        if (data.success) {
            showNotification('Patient updated successfully!', true);
            closeModal('editPatientModal');
            loadPatients(); // Reload the patient list
        } else {
            showNotification('Error: ' + data.message, false);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error updating patient. Please try again.', false);
    });
}

// Delete patient
function deletePatient(patientId) {
    if (confirm('Are you sure you want to delete this patient?')) {
        fetch(`/delete_patient/${patientId}`, {
            method: 'POST'
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            if (data.success) {
                showNotification('Patient deleted successfully!', true);
                loadPatients(); // Reload the patient list
            } else {
                showNotification('Error: ' + data.message, false);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Error deleting patient. Please try again.', false);
        });
    }
}

// Add event listener for edit form if it exists
const editPatientForm = document.getElementById('editPatientForm');
if (editPatientForm) {
    editPatientForm.addEventListener('submit', handleEditPatient);
}