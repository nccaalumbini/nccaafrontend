//cade.js
document.addEventListener('DOMContentLoaded', function () {
    // Initialize charts
    const districtCtx = document.getElementById('districtChart').getContext('2d');
    new Chart(districtCtx, {
        type: 'line',
        data: {
            labels: ['Palpa', 'Rupandehi', 'Arghakhanchi', 'Kapilvastu', 'Gulmi', 'Dang', 'Pyuthan', 'Rolpa', 'Banke', 'Bardiya', 'Navalparasi', 'Tanahu'],
            datasets: [{
                label: 'Number of Cadets',
                data: [120, 98, 75, 64, 52, 48, 42, 38, 35, 32, 28, 25],
                backgroundColor: 'rgba(30, 58, 138, 0.1)',
                borderColor: '#1e3a8a',
                borderWidth: 2,
                tension: 0.3,
                pointBackgroundColor: '#1e3a8a',
                pointRadius: 4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        drawBorder: false
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });

    // Passout Year Chart
    const passoutCtx = document.getElementById('passoutChart').getContext('2d');
    new Chart(passoutCtx, {
        type: 'bar',
        data: {
            labels: ['2019', '2020', '2021', '2022', '2023', '2024'],
            datasets: [{
                label: 'Cadets',
                data: [85, 92, 178, 245, 312, 335],
                backgroundColor: [
                    'rgba(30, 58, 138, 0.7)',
                    'rgba(30, 58, 138, 0.7)',
                    'rgba(30, 58, 138, 0.7)',
                    'rgba(30, 58, 138, 0.7)',
                    'rgba(30, 58, 138, 0.7)',
                    'rgba(30, 58, 138, 0.7)'
                ],
                borderColor: '#1e3a8a',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Status Chart
    const statusCtx = document.getElementById('statusChart').getContext('2d');
    new Chart(statusCtx, {
        type: 'doughnut',
        data: {
            labels: ['Active', 'Inactive'],
            datasets: [{
                data: [987, 260],
                backgroundColor: [
                    'rgba(5, 150, 105, 0.7)',
                    'rgba(217, 119, 6, 0.7)'
                ],
                borderColor: [
                    '#059669',
                    '#d97706'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });

    // Modal handling
    const modals = document.querySelectorAll('.modal');
    const tabs = document.querySelectorAll('.tab');
    const sections = document.querySelectorAll('.section');

    // Tab navigation - FIXED
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.getAttribute('data-target');

            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Show corresponding section - FIXED SELECTORS
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === target) {
                    section.classList.add('active');
                }
            });
        });
    });

    // Open modal function - FIXED
    function openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }
    }

    // Close modal function - FIXED
    function closeModals() {
        modals.forEach(modal => {
            modal.classList.add('hidden');
        });
        document.body.style.overflow = 'auto';
    }

    // Open modal buttons - FIXED SELECTORS
    const _addListener = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
    };

    _addListener('addCadetBtn', () => openModal('addCadetModal'));
    _addListener('quickAddCadet', () => openModal('addCadetModal'));
    _addListener('generateReportBtn', () => openModal('generateReportModal'));
    _addListener('printIdCardsBtn', () => openModal('printIdCardsModal'));
    _addListener('sendNotificationsBtn', () => openModal('sendNotificationsModal'));

    // View All Cadets button - FIXED
    _addListener('viewAllCadets', () => {
        // Switch to All Cadets tab - FIXED SELECTORS
        tabs.forEach(tab => tab.classList.remove('active'));
        const allTab = document.querySelector('[data-target="cadetAllCadets"]');
        if (allTab) allTab.classList.add('active');

        sections.forEach(section => {
            section.classList.remove('active');
            if (section.id === 'cadetAllCadets') {
                section.classList.add('active');
            }
        });
    });


    // View cadet profile - FIXED
    document.querySelectorAll('.view-cadet').forEach(btn => {
        btn.addEventListener('click', () => openModal('cadetProfileModal'));
    });

    // Edit cadet - FIXED
    document.querySelectorAll('.edit-cadet').forEach(btn => {
        btn.addEventListener('click', () => openModal('addCadetModal'));
    });

    // Close modal buttons - FIXED
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', closeModals);
    });

    // Close modal when clicking outside - FIXED
    modals.forEach(modal => {
        modal.addEventListener('click', function (event) {
            if (event.target === this) {
                closeModals();
            }
        });
    });

    // Recipient selection logic
    const recipientSelect = document.getElementById('recipientSelect');
    const recipientFilters = document.querySelector('.recipient-filters');

    if (recipientSelect && recipientFilters) {
        recipientSelect.addEventListener('change', function () {
            if (this.value === 'all') {
                recipientFilters.classList.add('hidden');
            } else {
                recipientFilters.classList.remove('hidden');
            }
        });
    }

    // Form tabs functionality
    const formTabs = document.querySelectorAll('.form-tab');
    const formTabContents = document.querySelectorAll('.form-tab-content');

    formTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.getAttribute('data-tab');

            // Update active tab
            formTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Show corresponding tab content
            formTabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabId}-tab`) {
                    content.classList.add('active');
                }
            });
        });
    });

    // Photo upload functionality
    const photoUploadBtn = document.querySelector('.photo-upload-actions .btn-primary');
    const photoPreview = document.querySelector('.photo-preview');
    const profilePhoto = document.getElementById('profilePhoto');

    if (photoUploadBtn) {
        photoUploadBtn.addEventListener('click', function () {
            // Simulate file input click
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/*';
            fileInput.onchange = function (e) {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function (event) {
                        profilePhoto.src = event.target.result;
                        profilePhoto.style.display = 'block';
                        photoPreview.querySelector('i').style.display = 'none';
                    };
                    reader.readAsDataURL(file);
                }
            };
            fileInput.click();
        });
    }

    // Sample data for demonstration
    const sampleCadetData = {
        id: 1,
        cadetNo: "NCC-2023-001",
        fullName: "Ramesh Kumar",
        nepaliName: "रमेश कुमार",
        rank: "Cadet",
        status: "Active",
        school: "Shree Janapriya School",
        district: "Palpa",
        contact: "98XXXXXXXX",
        passoutYear: "2023",
        gender: "Male",
        dob: "2005-03-15",
        bloodGroup: "O+",
        address: "Tansen, Palpa",
        phone: "98XXXXXXXX",
        email: "ramesh@example.com",
        emergencyContact: "98XXXXXXXX",
        batch: "Batch 2022-2023",
        grade: "10",
        guardianName: "Hari Kumar",
        guardianRelation: "Father",
        guardianContact: "98XXXXXXXX",
        guardianOccupation: "Farmer",
        guardianAddress: "Tansen, Palpa"
    };

    // Function to populate profile view
    function populateProfileView(data) {
        document.getElementById('profileName').textContent = data.fullName;
        document.getElementById('profileCadetNo').textContent = data.cadetNo;
        document.getElementById('profileRank').textContent = data.rank;
        document.getElementById('profileStatus').textContent = data.status;
        document.getElementById('profileSchool').textContent = data.school;
        document.getElementById('profileDistrict').textContent = data.district;
        document.getElementById('profileContact').textContent = data.contact;
        document.getElementById('profilePassout').textContent = data.passoutYear;

        document.getElementById('profileFullName').textContent = data.fullName;
        document.getElementById('profileNepaliName').textContent = data.nepaliName;
        document.getElementById('profileGender').textContent = data.gender;
        document.getElementById('profileDob').textContent = data.dob;
        document.getElementById('profileBloodGroup').textContent = data.bloodGroup;

        document.getElementById('profileAddress').textContent = data.address;
        document.getElementById('profilePhone').textContent = data.phone;
        document.getElementById('profileEmail').textContent = data.email;
        document.getElementById('profileEmergencyContact').textContent = data.emergencyContact;

        document.getElementById('profileSchoolFull').textContent = data.school;
        document.getElementById('profileDistrictFull').textContent = data.district;
        document.getElementById('profileBatch').textContent = data.batch;
        document.getElementById('profilePassoutYear').textContent = data.passoutYear;
        document.getElementById('profileGrade').textContent = data.grade;

        document.getElementById('profileGuardianName').textContent = data.guardianName;
        document.getElementById('profileGuardianRelation').textContent = data.guardianRelation;
        document.getElementById('profileGuardianContact').textContent = data.guardianContact;
        document.getElementById('profileGuardianOccupation').textContent = data.guardianOccupation;
        document.getElementById('profileGuardianAddress').textContent = data.guardianAddress;
    }

    // When viewing a cadet profile, populate with data
    document.querySelectorAll('.view-cadet').forEach(btn => {
        btn.addEventListener('click', () => {
            openModal('cadetProfileModal');
            populateProfileView(sampleCadetData);
        });
    });

    // Save draft functionality
    const saveDraftBtn = document.getElementById('saveDraftBtn');
    if (saveDraftBtn) {
        saveDraftBtn.addEventListener('click', function () {
            // Here you would implement save as draft functionality
            alert('Draft saved successfully!');
        });
    }

    // Form submission
    const addCadetForm = document.querySelector('#addCadetModal form');
    if (addCadetForm) {
        addCadetForm.addEventListener('submit', function (e) {
            e.preventDefault();
            // Here you would handle form submission
            alert('Cadet registered successfully!');
            closeModals();
        });
    }
});
// api-service.js
const API_BASE_URL = 'http://localhost:8081/api';

class ApiService {
    // Schools API
    static async getSchools(page = 0, size = 10, sortBy = 'name', direction = 'asc') {
        const response = await fetch(
            `${API_BASE_URL}/schools?page=${page}&size=${size}&sortBy=${sortBy}&direction=${direction}`
        );
        return response.json();
    }

    static async searchSchools(query, page = 0, size = 10) {
        const response = await fetch(
            `${API_BASE_URL}/schools/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}`
        );
        return response.json();
    }

    // Districts API
    static async getDistricts() {
        const response = await fetch(`${API_BASE_URL}/districts`);
        return response.json();
    }

    // Cadets API
    static async getCadets(page = 0, size = 10, sortBy = 'id', sortDir = 'asc') {
        const response = await fetch(
            `${API_BASE_URL}/cadets?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`
        );
        return response.json();
    }

    static async getCadetById(id) {
        const response = await fetch(`${API_BASE_URL}/cadets/${id}`);
        return response.json();
    }

    static async createCadet(cadetData) {
        const response = await fetch(`${API_BASE_URL}/cadets`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(cadetData),
        });
        return response.json();
    }

    static async updateCadet(id, cadetData) {
        const response = await fetch(`${API_BASE_URL}/cadets/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(cadetData),
        });
        return response.json();
    }

    static async deleteCadet(id) {
        const response = await fetch(`${API_BASE_URL}/cadets/${id}`, {
            method: 'DELETE',
        });
        return response.ok;
    }

    static async searchCadets(filters = {}, page = 0, size = 10) {
        const params = new URLSearchParams({ ...filters, page, size });
        const response = await fetch(`${API_BASE_URL}/cadets/search?${params}`);
        return response.json();
    }

    static async getCadetsByDistrict(districtId) {
        const response = await fetch(`${API_BASE_URL}/cadets/district/${districtId}`);
        return response.json();
    }

    static async getCadetsBySchool(schoolId) {
        const response = await fetch(`${API_BASE_URL}/cadets/school/${schoolId}`);
        return response.json();
    }

    static async getCadetsByStatus(status) {
        const response = await fetch(`${API_BASE_URL}/cadets/status/${status}`);
        return response.json();
    }

    static async getTotalCadetsCount() {
        const response = await fetch(`${API_BASE_URL}/cadets/count`);
        return response.json();
    }

    static async getSchoolStats() {
        const response = await fetch(`${API_BASE_URL}/schools/stats`);
        return response.json();
    }
}

// form-population.js
class FormPopulation {
    static async populateDistrictDropdown() {
        try {
            const districts = await ApiService.getDistricts();
            const districtSelects = document.querySelectorAll('select[name="districtId"], #districtFilter');

            districtSelects.forEach(select => {
                // Clear existing options except the first one
                while (select.options.length > 1) {
                    select.remove(1);
                }

                // Add district options
                districts.forEach(district => {
                    const option = document.createElement('option');
                    option.value = district.id;
                    option.textContent = district.name;
                    select.appendChild(option);
                });
            });
        } catch (error) {
            console.error('Error populating district dropdown:', error);
        }
    }


    static async populateSchoolDropdown(districtId = null) {
        try {
            let schools;
            if (districtId) {
                // Get schools by district
                schools = await ApiService.getCadetsByDistrict(districtId);
            } else {
                // Get all schools with pagination
                schools = await ApiService.getSchools(0, 1000); // Large page size to get all schools
            }

            const schoolSelects = document.querySelectorAll('select[name="schoolId"], #schoolFilter');

            schoolSelects.forEach(select => {
                // Clear existing options except the first one
                while (select.options.length > 1) {
                    select.remove(1);
                }

                // Add school options
                schools.content.forEach(school => {
                    const option = document.createElement('option');
                    option.value = school.id;
                    option.textContent = school.name;
                    select.appendChild(option);
                });
            });
        } catch (error) {
            console.error('Error populating school dropdown:', error);
        }
    }

    static async populatePassoutYearDropdown() {
        const yearSelects = document.querySelectorAll('select[name="passoutYear"]');
        const currentYear = new Date().getFullYear();

        yearSelects.forEach(select => {
            // Clear existing options except the first one
            while (select.options.length > 1) {
                select.remove(1);
            }

            // Add year options (e.g., from current year to 10 years back)
            for (let year = currentYear; year >= currentYear - 10; year--) {
                const option = document.createElement('option');
                option.value = year;
                option.textContent = year;
                select.appendChild(option);
            }
        });
    }

    static async populateBatchDropdown() {
        const batchSelects = document.querySelectorAll('select[name="batch"]');
        const currentYear = new Date().getFullYear();

        batchSelects.forEach(select => {
            // Clear existing options except the first one
            while (select.options.length > 1) {
                select.remove(1);
            }

            // Add batch options (e.g., Batch 2020-2021, Batch 2021-2022, etc.)
            for (let year = currentYear; year >= currentYear - 5; year--) {
                const nextYear = year + 1;
                const option = document.createElement('option');
                option.value = `Batch ${year}-${nextYear}`;
                option.textContent = `Batch ${year}-${nextYear}`;
                select.appendChild(option);
            }
        });
    }

    static async initializeFormPopulations() {
        await this.populateDistrictDropdown();
        await this.populateSchoolDropdown();
        await this.populatePassoutYearDropdown();
        await this.populateBatchDropdown();

        // Add event listener for district change to update schools
        const districtSelects = document.querySelectorAll('select[name="districtId"], #districtFilter');
        districtSelects.forEach(select => {
            select.addEventListener('change', async (e) => {
                await this.populateSchoolDropdown(e.target.value);
            });
        });
    }
}
document.addEventListener('DOMContentLoaded', async function () {
    // Initialize form populations
    await FormPopulation.initializeFormPopulations();

    // Initialize cadets list
    window.cadetsList = new CadetsList();
    await window.cadetsList.loadCadets();

    // Load dashboard data
    await Dashboard.loadDashboardData();


});
class CadetFormHandler {
    static async handleCadetFormSubmit(e, isEdit = false, cadetId = null) {
        e.preventDefault();

        const formData = new FormData(e.target);
        const cadetData = {
            cadetNumber: formData.get('cadetNumber'),
            fullName: formData.get('fullName'),
            nepaliName: formData.get('nepaliName'),
            rank: formData.get('rank'),
            status: formData.get('status'),
            gender: formData.get('gender'),
            dateOfBirth: formData.get('dateOfBirth'),
            bloodGroup: formData.get('bloodGroup'),
            contactNumber: formData.get('contactNumber'),
            email: formData.get('email'),
            address: formData.get('address'),
            emergencyContact: formData.get('emergencyContact'),
            schoolId: parseInt(formData.get('schoolId')),
            districtId: parseInt(formData.get('districtId')),
            batch: formData.get('batch'),
            passoutYear: parseInt(formData.get('passoutYear')),
            grade: formData.get('grade'),
            rollNumber: formData.get('rollNumber'),
            guardianName: formData.get('guardianName'),
            guardianRelation: formData.get('guardianRelation'),
            guardianContact: formData.get('guardianContact'),
            guardianOccupation: formData.get('guardianOccupation'),
            guardianAddress: formData.get('guardianAddress'),
            allergies: formData.get('allergies'),
            medicalConditions: formData.get('medicalConditions'),
            emergencyMedicalNotes: formData.get('emergencyMedicalNotes')
        };

        try {
            let result;
            if (isEdit && cadetId) {
                result = await ApiService.updateCadet(cadetId, cadetData);
            } else {
                result = await ApiService.createCadet(cadetData);
            }

            alert(`Cadet ${isEdit ? 'updated' : 'created'} successfully!`);
            closeModals();

            // Refresh the cadets list
            if (window.cadetsList) {
                window.cadetsList.loadCadets();
            }
        } catch (error) {
            console.error('Error saving cadet:', error);
            alert('Error saving cadet. Please try again.');
        }
    }

    static async populateCadetForm(cadetId) {
        try {
            const cadet = await ApiService.getCadetById(cadetId);

            // Populate form fields
            document.querySelector('input[name="cadetNumber"]').value = cadet.cadetNumber || '';
            document.querySelector('input[name="fullName"]').value = cadet.fullName || '';
            document.querySelector('input[name="nepaliName"]').value = cadet.nepaliName || '';
            document.querySelector('select[name="rank"]').value = cadet.rank || '';
            document.querySelector('select[name="status"]').value = cadet.status || '';
            document.querySelector('select[name="gender"]').value = cadet.gender || '';
            document.querySelector('input[name="dateOfBirth"]').value = cadet.dateOfBirth || '';
            document.querySelector('select[name="bloodGroup"]').value = cadet.bloodGroup || '';
            document.querySelector('input[name="contactNumber"]').value = cadet.contactNumber || '';
            document.querySelector('input[name="email"]').value = cadet.email || '';
            document.querySelector('input[name="address"]').value = cadet.address || '';
            document.querySelector('input[name="emergencyContact"]').value = cadet.emergencyContact || '';
            document.querySelector('select[name="districtId"]').value = cadet.districtId || '';

            // Populate schools based on selected district
            await FormPopulation.populateSchoolDropdown(cadet.districtId);
            document.querySelector('select[name="schoolId"]').value = cadet.schoolId || '';

            document.querySelector('select[name="batch"]').value = cadet.batch || '';
            document.querySelector('select[name="passoutYear"]').value = cadet.passoutYear || '';
            document.querySelector('input[name="grade"]').value = cadet.grade || '';
            document.querySelector('input[name="rollNumber"]').value = cadet.rollNumber || '';
            document.querySelector('input[name="guardianName"]').value = cadet.guardianName || '';
            document.querySelector('select[name="guardianRelation"]').value = cadet.guardianRelation || '';
            document.querySelector('input[name="guardianContact"]').value = cadet.guardianContact || '';
            document.querySelector('input[name="guardianOccupation"]').value = cadet.guardianOccupation || '';
            document.querySelector('input[name="guardianAddress"]').value = cadet.guardianAddress || '';
            document.querySelector('input[name="allergies"]').value = cadet.allergies || '';
            document.querySelector('input[name="medicalConditions"]').value = cadet.medicalConditions || '';
            document.querySelector('textarea[name="emergencyMedicalNotes"]').value = cadet.emergencyMedicalNotes || '';
        } catch (error) {
            console.error('Error populating cadet form:', error);
        }
    }
}

// cadets-list.js
class CadetsList {
    constructor() {
        this.currentPage = 0;
        this.pageSize = 10;
        this.sortBy = 'id';
        this.sortDir = 'asc';
        this.filters = {};
    }

    async loadCadets() {
        try {
            const cadets = await ApiService.getCadets(
                this.currentPage,
                this.pageSize,
                this.sortBy,
                this.sortDir
            );

            this.renderCadets(cadets.content);
            this.renderPagination(cadets);
        } catch (error) {
            console.error('Error loading cadets:', error);
        }
    }

    async searchCadets() {
        try {
            const cadets = await ApiService.searchCadets(
                this.filters,
                this.currentPage,
                this.pageSize
            );

            this.renderCadets(cadets.content);
            this.renderPagination(cadets);
        } catch (error) {
            console.error('Error searching cadets:', error);
        }
    }

    renderCadets(cadets) {
        const tbody = document.querySelector('#cadetsTable tbody');
        tbody.innerHTML = '';

        cadets.forEach(cadet => {
            const row = document.createElement('tr');
            row.innerHTML = `
    <td class="font-medium">${cadet.cadetNumber}</td>
    <td>${cadet.fullName}</td>
    <td><span class="badge badge-primary">${cadet.rank}</span></td>
    <td>${cadet.schoolName}</td>
    <td>${cadet.districtName}</td>
    <td><span class="badge ${cadet.status === 'ACTIVE' ? 'badge-success' : 'badge-warning'}">${cadet.status}</span></td>
    <td>
        <div class="action-buttons">
            <button class="action-btn text-blue-600 hover:text-blue-800 view-cadet" data-id="${cadet.id}">
                <i class="fas fa-eye"></i>
            </button>
            <button class="action-btn text-green-600 hover:text-green-800 edit-cadet" data-id="${cadet.id}">
                <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn text-red-600 hover:text-red-800 delete-cadet" data-id="${cadet.id}">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    </td>
    `;
            tbody.appendChild(row);
        });

        // Add event listeners
        this.addEventListeners();
    }

    renderPagination(cadetsPage) {
        const paginationContainer = document.querySelector('.pagination-container');
        if (!paginationContainer) return;

        const totalPages = cadetsPage.totalPages;
        const currentPage = cadetsPage.number;

        let paginationHTML = `
    <div class="flex justify-between items-center">
        <div class="text-sm text-gray-600">
            Showing ${currentPage * this.pageSize + 1} to ${Math.min((currentPage + 1) * this.pageSize, cadetsPage.totalElements)} of ${cadetsPage.totalElements} results
        </div>
        <div class="flex space-x-2">
            `;

        // Previous button
        paginationHTML += `
            <button class="px-3 py-1 rounded border border-gray-300 text-gray-600 hover:bg-gray-50 pagination-btn"
                ${currentPage === 0 ? 'disabled' : ''} data-page="${currentPage - 1}">
                Previous
            </button>
            `;

        // Page numbers
        for (let i = 0; i < totalPages; i++) {
            paginationHTML += `
        <button class="px-3 py-1 rounded border ${i === currentPage ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-300 text-gray-600 hover:bg-gray-50'} pagination-btn" 
                data-page="${i}">
          ${i + 1}
        </button>
      `;
        }

        // Next button
        paginationHTML += `
            <button class="px-3 py-1 rounded border border-gray-300 text-gray-600 hover:bg-gray-50 pagination-btn"
                ${currentPage === totalPages - 1 ? 'disabled' : ''} data-page="${currentPage + 1}">
                Next
            </button>
            `;

        paginationHTML += `</div></div>`;
        paginationContainer.innerHTML = paginationHTML;

        // Add event listeners to pagination buttons
        document.querySelectorAll('.pagination-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentPage = parseInt(e.target.dataset.page);
                if (Object.keys(this.filters).length > 0) {
                    this.searchCadets();
                } else {
                    this.loadCadets();
                }
            });
        });
    }

    addEventListeners() {
        // View cadet
        document.querySelectorAll('.view-cadet').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cadetId = e.target.closest('.view-cadet').dataset.id;
                this.viewCadet(cadetId);
            });
        });

        // Edit cadet
        document.querySelectorAll('.edit-cadet').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cadetId = e.target.closest('.edit-cadet').dataset.id;
                this.editCadet(cadetId);
            });
        });

        // Delete cadet
        document.querySelectorAll('.delete-cadet').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cadetId = e.target.closest('.delete-cadet').dataset.id;
                this.deleteCadet(cadetId);
            });
        });
    }

    async viewCadet(cadetId) {
        try {
            const cadet = await ApiService.getCadetById(cadetId);
            // Populate the profile modal with cadet data
            this.populateProfileModal(cadet);
            openModal('cadetProfileModal');
        } catch (error) {
            console.error('Error viewing cadet:', error);
        }
    }

    async editCadet(cadetId) {
        try {
            await CadetFormHandler.populateCadetForm(cadetId);

            // Change the modal title to "Edit Cadet"
            document.querySelector('#addCadetModal h3').textContent = 'Edit Cadet';

            // Update the form submission handler
            const form = document.querySelector('#addCadetModal form');
            form.onsubmit = (e) => CadetFormHandler.handleCadetFormSubmit(e, true, cadetId);

            openModal('addCadetModal');
        } catch (error) {
            console.error('Error editing cadet:', error);
        }
    }

    async deleteCadet(cadetId) {
        if (confirm('Are you sure you want to delete this cadet?')) {
            try {
                const success = await ApiService.deleteCadet(cadetId);
                if (success) {
                    alert('Cadet deleted successfully!');
                    this.loadCadets();
                } else {
                    alert('Error deleting cadet. Please try again.');
                }
            } catch (error) {
                console.error('Error deleting cadet:', error);
                alert('Error deleting cadet. Please try again.');
            }
        }
    }

    populateProfileModal(cadet) {
        // Populate all profile fields with cadet data
        document.getElementById('profileName').textContent = cadet.fullName;
        document.getElementById('profileCadetNo').textContent = cadet.cadetNumber;
        document.getElementById('profileRank').textContent = cadet.rank;
        document.getElementById('profileStatus').textContent = cadet.status;
        document.getElementById('profileSchool').textContent = cadet.schoolName;
        document.getElementById('profileDistrict').textContent = cadet.districtName;
        document.getElementById('profileContact').textContent = cadet.contactNumber;
        document.getElementById('profilePassout').textContent = cadet.passoutYear;

        // Personal Information
        document.getElementById('profileFullName').textContent = cadet.fullName;
        document.getElementById('profileNepaliName').textContent = cadet.nepaliName || 'N/A';
        document.getElementById('profileGender').textContent = cadet.gender;
        document.getElementById('profileDob').textContent = cadet.dateOfBirth || 'N/A';
        document.getElementById('profileBloodGroup').textContent = cadet.bloodGroup || 'N/A';

        // Contact Information
        document.getElementById('profileAddress').textContent = cadet.address;
        document.getElementById('profilePhone').textContent = cadet.contactNumber;
        document.getElementById('profileEmail').textContent = cadet.email || 'N/A';
        document.getElementById('profileEmergencyContact').textContent = cadet.emergencyContact || 'N/A';

        // Education Information
        document.getElementById('profileSchoolFull').textContent = cadet.schoolName;
        document.getElementById('profileDistrictFull').textContent = cadet.districtName;
        document.getElementById('profileBatch').textContent = cadet.batch || 'N/A';
        document.getElementById('profilePassoutYear').textContent = cadet.passoutYear || 'N/A';
        document.getElementById('profileGrade').textContent = cadet.grade || 'N/A';

        // Guardian Information
        document.getElementById('profileGuardianName').textContent = cadet.guardianName || 'N/A';
        document.getElementById('profileGuardianRelation').textContent = cadet.guardianRelation || 'N/A';
        document.getElementById('profileGuardianContact').textContent = cadet.guardianContact || 'N/A';
        document.getElementById('profileGuardianOccupation').textContent = cadet.guardianOccupation || 'N/A';
        document.getElementById('profileGuardianAddress').textContent = cadet.guardianAddress || 'N/A';

        // Update the edit button data-id
        document.querySelector('.edit-cadet').dataset.id = cadet.id;
    }
}

// dashboard.js
class Dashboard {
    static async loadDashboardData() {
        try {
            // Get total cadets count
            const totalCadets = await ApiService.getTotalCadetsCount();
            document.querySelector('.stat-card:nth-child(1) .text-2xl').textContent = totalCadets;

            // Get school stats
            const schoolStats = await ApiService.getSchoolStats();
            document.querySelector('.stat-card:nth-child(2) .text-2xl').textContent = schoolStats.totalSchools || 42;
            document.querySelector('.stat-card:nth-child(3) .text-2xl').textContent = schoolStats.totalDistricts || 12;

            // Update charts with real data
            this.updateCharts();
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    }

    static async updateCharts() {
        try {
            // Get cadets by district for the chart
            const districts = await ApiService.getDistricts();
            const districtCounts = {};

            for (const district of districts) {
                const cadets = await ApiService.getCadetsByDistrict(district.id);
                districtCounts[district.name] = cadets.length;
            }

            // Update district chart
            const districtChart = Chart.getChart('districtChart');
            if (districtChart) {
                districtChart.data.labels = Object.keys(districtCounts);
                districtChart.data.datasets[0].data = Object.values(districtCounts);
                districtChart.update();
            }

            // Get cadets by status for the status chart
            const activeCadets = await ApiService.getCadetsByStatus('ACTIVE');
            const inactiveCadets = await ApiService.getCadetsByStatus('INACTIVE');

            // Update status chart
            const statusChart = Chart.getChart('statusChart');
            if (statusChart) {
                statusChart.data.datasets[0].data = [activeCadets.length, inactiveCadets.length];
                statusChart.update();
            }

            // Get cadets by passout year for the passout chart
            // This would require a custom endpoint or client-side grouping
            // For now, we'll use a placeholder
        } catch (error) {
            console.error('Error updating charts:', error);
        }
    }
}

// main.js
document.addEventListener('DOMContentLoaded', async function () {
    // Initialize form populations
    await FormPopulation.initializeFormPopulations();

    // Initialize cadets list
    window.cadetsList = new CadetsList();
    await window.cadetsList.loadCadets();

    // Load dashboard data
    await Dashboard.loadDashboardData();

    // Set up event listeners for search and filters
    const searchInput = document.querySelector('.search-input');
    const searchButton = document.querySelector('#searchButton');

    if (searchInput && searchButton) {
        searchButton.addEventListener('click', () => {
            window.cadetsList.filters.query = searchInput.value;
            window.cadetsList.currentPage = 0;
            window.cadetsList.searchCadets();
        });

        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchButton.click();
            }
        });
    }

    // Set up filter event listeners
    const districtFilter = document.querySelector('#districtFilter');
    const schoolFilter = document.querySelector('#schoolFilter');
    const rankFilter = document.querySelector('#rankFilter');
    const statusFilter = document.querySelector('#statusFilter');
    const applyFiltersButton = document.querySelector('#applyFilters');

    if (applyFiltersButton) {
        applyFiltersButton.addEventListener('click', () => {
            window.cadetsList.filters = {};

            if (districtFilter.value) {
                window.cadetsList.filters.districtId = districtFilter.value;
            }

            if (schoolFilter.value) {
                window.cadetsList.filters.schoolId = schoolFilter.value;
            }

            if (rankFilter.value) {
                window.cadetsList.filters.rank = rankFilter.value;
            }

            if (statusFilter.value) {
                window.cadetsList.filters.status = statusFilter.value;
            }

            window.cadetsList.currentPage = 0;
            window.cadetsList.searchCadets();
        });
    }

    // Set up add cadet form submission
    const addCadetForm = document.querySelector('#addCadetModal form');
    if (addCadetForm) {
        addCadetForm.onsubmit = (e) => CadetFormHandler.handleCadetFormSubmit(e, false, null);
    }

    // Set up tab switching
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.getAttribute('data-target');

            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Show corresponding section
            document.querySelectorAll('.section').forEach(section => {
                section.classList.remove('active');
                if (section.id === target) {
                    section.classList.add('active');

                    // Load data when switching to specific tabs
                    if (target === 'allCadets') {
                        window.cadetsList.loadCadets();
                    } else if (target === 'dashboard') {
                        Dashboard.loadDashboardData();
                    }
                }
            });
        });
    });
});





