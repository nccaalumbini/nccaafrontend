// Your JavaScript code with the fix
const API_BASE_URL = 'http://localhost:8081';

// Global variables
let currentPage = 1;
let schoolsPerPage = 10;
let totalSchools = 0;
let currentSchoolId = null;
let isEditMode = false;
let sessionCount = 0;
let schoolToDelete = null;
let districts = [];
// UI filters/state
let currentSearchQuery = '';
let currentDistrictFilter = '';


// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
    initializeApp();
    setupEventListeners();
});

// Initialize the application
async function initializeApp() {
    await loadDistricts();
    await loadSchools();
    await loadStats();
}

// Set up all event listeners
function setupEventListeners() {
    // Open school form
    const openFormBtn = document.getElementById('openSchoolFormBtn');
    const openFormBtn2 = document.getElementById('openSchoolFormBtn2');

    [openFormBtn, openFormBtn2].forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => openSchoolForm());
        }
    });

    // Close school form
    const closeFormBtn = document.getElementById('closeSchoolFormBtn');
    if (closeFormBtn) {
        closeFormBtn.addEventListener('click', () => closeSchoolForm());
    }

    // Cancel school form
    const cancelFormBtn = document.getElementById('cancelSchoolFormBtn');
    if (cancelFormBtn) {
        cancelFormBtn.addEventListener('click', () => closeSchoolForm());
    }

    // Form submit handler
    const schoolForm = document.getElementById('schoolForm');
    if (schoolForm) {
        schoolForm.addEventListener('submit', handleFormSubmit);
    }

    // Add training session
    const addSessionBtn = document.getElementById('addSessionBtn');
    if (addSessionBtn) {
        addSessionBtn.addEventListener('click', () => addTrainingSession());
    }

    // Export schools button
    const exportBtn = document.getElementById('exportSchoolsBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', () => exportSchools());
    }

    // Keyword search (server-side)
    const searchInput = document.getElementById('schoolSearchInput');
    if (searchInput) {
        let sTimeout = null;
        searchInput.addEventListener('input', function () {
            clearTimeout(sTimeout);
            sTimeout = setTimeout(() => {
                currentSearchQuery = this.value.trim();
                currentPage = 1;
                loadSchools();
            }, 300);
        });
    }

    // District filter (table)
    const tableDistrictFilter = document.getElementById('filterDistrict') || document.getElementById('districtFilter') || document.getElementById('tableDistrictFilter');
    if (tableDistrictFilter) {
        tableDistrictFilter.addEventListener('change', function () {
            currentDistrictFilter = this.value || '';
            currentPage = 1;
            loadSchools();
        });
    }

    // Export format buttons (if present)
    const exportPdfBtn = document.getElementById('exportPdfBtn');
    if (exportPdfBtn) exportPdfBtn.addEventListener('click', () => exportSchools('pdf'));
    const exportExcelBtn = document.getElementById('exportExcelBtn');
    if (exportExcelBtn) exportExcelBtn.addEventListener('click', () => exportSchools('excel'));
    const exportCsvBtn = document.getElementById('exportCsvBtn');
    if (exportCsvBtn) exportCsvBtn.addEventListener('click', () => exportSchools('csv'));

    // Close view modal
    const closeViewModalBtn = document.getElementById('closeViewModalBtn');
    if (closeViewModalBtn) {
        closeViewModalBtn.addEventListener('click', () => closeViewSchoolModal());
    }

    // Close view modal with X button
    const closeViewSchoolModalBtn = document.getElementById('closeViewSchoolModal');
    if (closeViewSchoolModalBtn) {
        closeViewSchoolModalBtn.addEventListener('click', () => closeViewSchoolModal());
    }

    // Tab switching in view modal
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tab = button.getAttribute('data-tab');
            switchTab(tab);
        });
    });
}

// Event delegation for dynamically created elements
document.addEventListener('click', function (e) {
    // Edit school buttons
    if (e.target.classList.contains('edit-btn') || e.target.closest('.edit-btn')) {
        const btn = e.target.classList.contains('edit-btn') ? e.target : e.target.closest('.edit-btn');
        const schoolId = btn.dataset.id;
        openSchoolForm(true, schoolId);
    }
    // View school buttons
    if (e.target.classList.contains('view-btn') || e.target.closest('.view-btn')) {
        const btn = e.target.classList.contains('view-btn') ? e.target : e.target.closest('.view-btn');
        const schoolId = btn.dataset.id;
        viewSchool(schoolId);
    }

    // Delete school buttons
    if (e.target.classList.contains('delete-btn') || e.target.closest('.delete-btn')) {
        const btn = e.target.classList.contains('delete-btn') ? e.target : e.target.closest('.delete-btn');
        const schoolId = btn.dataset.id;
        confirmDeleteSchool(schoolId);
    }

    // Remove session buttons
    if (e.target.classList.contains('removeSessionBtn') || e.target.closest('.removeSessionBtn')) {
        const btn = e.target.classList.contains('removeSessionBtn') ? e.target : e.target.closest('.removeSessionBtn');
        const sessionRow = btn.closest('.session-row');
        if (sessionRow && document.querySelectorAll('.session-row').length > 1) {
            sessionRow.remove();
        } else {
            showNotification('You must have at least one training session', 'error');
        }
    }
});

// API request helper
async function apiRequest(url, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${url}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(options.headers || {}),
            },
            body: options.body ? JSON.stringify(options.body) : undefined,
        });

        if (!response.ok) {
            let errorData;
            try {
                errorData = await response.json();
            } catch (e) {
                errorData = { message: `HTTP Error: ${response.status} ${response.statusText}` };
            }

            const error = new Error(errorData.message || `API Error: ${response.status}`);
            error.details = errorData;
            error.status = response.status;
            throw error;
        }

        // Handle empty responses for DELETE operations
        if (response.status === 204) {
            return null;
        }

        return await response.json();
    } catch (error) {
        console.error('API request failed:', error);
        throw error;
    }
}

// School API functions
async function getSchools(page = 1, limit = 10, q = '', districtId = '') {
    try {
        const params = new URLSearchParams();
        params.set('page', String(page - 1));
        params.set('size', String(limit));
        params.set('sortBy', 'name');
        params.set('direction', 'asc');
        if (q) params.set('q', q);
        if (districtId) params.set('districtId', String(districtId));

        const response = await apiRequest(`/api/schools?${params.toString()}`);
        totalSchools = response.totalElements || response.length || 0;
        return response.content || response;
    } catch (error) {
        console.error('Failed to fetch schools:', error);
        showNotification('Failed to load schools', 'error');
        return [];
    }
}

async function getSchoolById(id) {
    try {
        return await apiRequest(`/api/schools/${id}`);
    } catch (error) {
        console.error('Failed to fetch school:', error);
        showNotification('Failed to load school details', 'error');
        return null;
    }
}

// In createSchool function
async function createSchool(schoolData) {
    try {
        console.debug('Creating school with data:', JSON.stringify(schoolData, null, 2));
        const res = await apiRequest('/api/schools', {
            method: 'POST',
            body: schoolData
        });
        console.debug('School created successfully:', res);
        return res;
    } catch (error) {
        console.error('Failed to create school:', error);
        // Add more detailed error information
        if (error.details) {
            console.error('Error details:', error.details);
        }
        throw error;
    }
}

// In updateSchool function
async function updateSchool(id, schoolData) {
    try {
        console.debug(`Updating school ${id} with data:`, JSON.stringify(schoolData, null, 2));
        const res = await apiRequest(`/api/schools/${id}`, {
            method: 'PUT',
            body: schoolData
        });
        console.debug('School updated successfully:', res);
        return res;
    } catch (error) {
        console.error('Failed to update school:', error);
        throw error;
    }
}

async function deleteSchool(id) {
    try {
        return await apiRequest(`/api/schools/${id}`, {
            method: 'DELETE'
        });
    } catch (error) {
        console.error('Failed to delete school:', error);
        throw error;
    }
}

async function getStats() {
    try {
        return await apiRequest('/api/schools/stats');
    } catch (error) {
        console.error('Failed to fetch stats:', error);
        return {
            totalSchools: 0,
            activeSchools: 0,
            totalCadets: 0,
            districtsCovered: 0
        };
    }
}

async function loadDistricts() {
    try {
        districts = await apiRequest('/api/districts');

        // Find all select elements that may represent district dropdowns.
        // Some pages use id="district", others use name="district" or name="districtId".
        let selects = Array.from(document.querySelectorAll('select[id="district"], select[name="district"], select[name="districtId"]'));

        if (selects.length === 0) {
            // Fallback to getElementById if no matching name-based selects found (legacy pages)
            const single = document.getElementById('district');
            if (single) {
                selects = [single];
            } else {
                console.debug('loadDistricts: no district <select> found in DOM; will skip population.');
                return;
            }
        }

        selects.forEach((districtSelect) => {
            try {
                // Determine placeholder text (if any)
                const defaultText = districtSelect.querySelector('option[value=""]')?.textContent || '-- Select District --';
                districtSelect.innerHTML = '';
                const placeholder = document.createElement('option');
                placeholder.value = '';
                placeholder.textContent = defaultText || '-- Select District --';
                districtSelect.appendChild(placeholder);

                // Add districts to dropdown
                districts.forEach(district => {
                    const option = document.createElement('option');
                    option.value = district.id;
                    option.textContent = district.name;
                    districtSelect.appendChild(option);
                });
            } catch (err) {
                console.warn('Failed to populate one district select:', err);
            }
        });

        // Also populate the export district filter if present
        const exportFilter = document.getElementById('exportDistrictFilter');
        if (exportFilter) {
            // clear existing options except the default
            const existing = exportFilter.querySelector('option[value=""]');
            exportFilter.innerHTML = '';
            const defaultOption = document.createElement('option');
            defaultOption.value = '';
            defaultOption.textContent = 'All Districts';
            exportFilter.appendChild(defaultOption);

            districts.forEach(d => {
                const opt = document.createElement('option');
                opt.value = d.id;
                opt.textContent = d.name;
                exportFilter.appendChild(opt);
            });
        }
    } catch (error) {
        console.error('Failed to load districts:', error);
        showNotification('Failed to load districts', 'error');
    }
}

// Export schools with optional filters
async function exportSchools(format = 'csv') {
    try {
        // Read filters
        const districtVal = document.getElementById('exportDistrictFilter')?.value || currentDistrictFilter || '';
        const passoutYearVal = document.getElementById('exportPassoutYear')?.value || '';

        // Try server-side export endpoint first (preferred)
        try {
            const params = new URLSearchParams();
            if (districtVal) params.set('districtId', districtVal);
            if (passoutYearVal) params.set('passoutYear', passoutYearVal);
            params.set('format', format);

            const res = await fetch(`${API_BASE_URL}/api/schools/export?${params.toString()}`, {
                method: 'GET'
            });

            if (res.ok) {
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                const now = new Date();
                a.download = `schools_export_${format}_${now.toISOString().slice(0, 19).replace(/[:T]/g, '_')}.${format === 'excel' ? 'xlsx' : format === 'pdf' ? 'pdf' : 'csv'}`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                URL.revokeObjectURL(url);
                showNotification(`Exported ${format.toUpperCase()} via server`, 'success');
                return;
            }
        } catch (err) {
            console.debug('Server-side export failed or not available, falling back to client export', err);
        }

        // We'll fetch all schools page by page (backend pagination present). Fetch until no more.
        let page = 0;
        const size = 100; // reasonable batch
        let all = [];
        while (true) {
            const res = await apiRequest(`/api/schools?page=${page}&size=${size}&sortBy=name&direction=asc`);
            const items = res.content || res;
            if (!items || items.length === 0) break;
            all = all.concat(items);
            // If backend returns pageable info, check totalElements
            if (res.totalElements && all.length >= res.totalElements) break;
            page++;
            if (items.length < size) break;
        }

        // Apply district filter (districtId is numeric)
        let filtered = all;
        if (districtVal) {
            const did = Number(districtVal);
            filtered = filtered.filter(s => Number(s.districtId) === did);
        }

        // Apply passout year filter: check any trainingSessions' passoutDate year matches
        if (passoutYearVal) {
            const year = String(passoutYearVal);
            filtered = filtered.filter(s => (s.trainingSessions || []).some(ts => {
                if (!ts.passoutDate) return false;
                const d = new Date(ts.passoutDate);
                if (isNaN(d)) return false;
                return String(d.getFullYear()) === year;
            }));
        }

        if (filtered.length === 0) {
            showNotification('No records match the selected filters', 'warning');
            return;
        }

        // Client-side export fallback
        if (format === 'csv' || format === 'excel') {
            // Build CSV (Excel can open CSV)
            const headers = ['id', 'name', 'district', 'municipality', 'wardNumber', 'areaName', 'officialEmail', 'phoneNumber', 'website', 'principalName', 'principalContact', 'teacherName', 'teacherContact', 'isActive', 'trainingSessionsCount', 'totalCadets', 'trainingSessions'];
            const rows = filtered.map(s => {
                const tsCount = (s.trainingSessions || []).length;
                const totalCadets = tsCount * 36; // same calc as UI
                const tsJson = JSON.stringify(s.trainingSessions || []);
                const districtName = getDistrictName(s.districtId);
                return [s.id, s.name, districtName, s.municipality, s.wardNumber, s.areaName, s.officialEmail, s.phoneNumber, s.website, s.principalName, s.principalContact, s.teacherName, s.teacherContact, s.isActive, tsCount, totalCadets, tsJson];
            });

            // Escape values and join
            const csvLines = [];
            csvLines.push(headers.join(','));
            rows.forEach(r => {
                const escaped = r.map(v => {
                    if (v === null || v === undefined) return '';
                    const s = String(v);
                    if (s.includes(',') || s.includes('\n') || s.includes('"')) {
                        return '"' + s.replace(/"/g, '""') + '"';
                    }
                    return s;
                });
                csvLines.push(escaped.join(','));
            });

            const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const now = new Date();
            const filename = `schools_export_${now.toISOString().slice(0, 19).replace(/[:T]/g, '_')}.${format === 'excel' ? 'csv' : 'csv'}`;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);

            showNotification(`Exported ${filtered.length} records as ${format.toUpperCase()}`, 'success');
            return;
        }

        if (format === 'pdf') {
            // Lazy load jsPDF if available
            if (window.jsPDF) {
                const doc = new window.jsPDF();
                let y = 10;
                doc.setFontSize(12);
                doc.text('Schools Export', 10, y);
                y += 8;
                filtered.forEach((s, idx) => {
                    const line = `${idx + 1}. ${s.name} - ${getDistrictName(s.districtId)} - ${s.phoneNumber || ''}`;
                    doc.text(line, 10, y);
                    y += 6;
                    if (y > 270) {
                        doc.addPage();
                        y = 10;
                    }
                });
                doc.save(`schools_export_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '_')}.pdf`);
                showNotification(`Exported ${filtered.length} records as PDF`, 'success');
                return;
            } else {
                showNotification('PDF export requires jsPDF. Add jsPDF to the page or use CSV/Excel export.', 'warning');
                return;
            }
        }
    } catch (err) {
        console.error('Export failed:', err);
        showNotification('Export failed. Check console for details.', 'error');
    }
}

// UI Functions
async function openSchoolForm(editMode = false, schoolId = null) {
    isEditMode = editMode;
    currentSchoolId = schoolId;
    const formTitle = document.getElementById('formTitle');

    if (formTitle) {
        formTitle.textContent = editMode ? 'Edit School' : 'Add New School';
    }

    // Ensure districts are loaded/populated before showing the form
    try {
        await loadDistricts();
    } catch (err) {
        console.warn('openSchoolForm: loadDistricts failed:', err);
    }

    if (editMode && schoolId) {
        await loadSchoolData(schoolId);
    } else {
        resetForm();
    }

    const schoolFormModal = document.getElementById('schoolFormModal');
    if (schoolFormModal) {
        schoolFormModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

function closeSchoolForm() {
    const schoolFormModal = document.getElementById('schoolFormModal');
    if (schoolFormModal) {
        schoolFormModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
    resetForm();
}

function resetForm() {
    const schoolForm = document.getElementById('schoolForm');
    if (schoolForm) {
        schoolForm.reset();
    }

    // Clear training sessions except the first one
    const sessionsContainer = document.getElementById('trainingSessionsContainer');
    if (sessionsContainer) {
        sessionsContainer.innerHTML = '';
        addTrainingSession();
    }

    // Clear error messages
    const errorMessages = document.querySelectorAll('.text-red-500');
    errorMessages.forEach(error => {
        error.classList.add('hidden');
    });

    // Remove error styles from inputs
    const formInputs = document.querySelectorAll('.border-red-500');
    formInputs.forEach(input => {
        input.classList.remove('border-red-500');
    });
}

async function loadSchoolData(schoolId) {
    try {
        const school = await getSchoolById(schoolId);
        if (school) {
            // Populate form fields
            document.getElementById('schoolName').value = school.name || '';
            const districtEl = getSchoolFormElement('district') || document.getElementById('district');
            if (districtEl) districtEl.value = school.districtId || '';
            document.getElementById('municipality').value = school.municipality || '';
            document.getElementById('wardNumber').value = school.wardNumber || '';
            document.getElementById('areaName').value = school.areaName || '';
            document.getElementById('officialEmail').value = school.officialEmail || '';
            document.getElementById('phoneNumber').value = school.phoneNumber || '';
            document.getElementById('website').value = school.website || '';
            document.getElementById('principalName').value = school.principalName || '';
            document.getElementById('principalContact').value = school.principalContact || '';
            document.getElementById('teacherName').value = school.teacherName || '';
            document.getElementById('teacherContact').value = school.teacherContact || '';
            document.getElementById('notes').value = school.notes || '';

            // Populate training sessions
            const sessionsContainer = document.getElementById('trainingSessionsContainer');
            sessionsContainer.innerHTML = '';

            if (school.trainingSessions && school.trainingSessions.length > 0) {
                school.trainingSessions.forEach((session) => {
                    addTrainingSession(
                        session.nccBatch,
                        // Format dates for input[type=date]
                        session.startDate ? formatDateForInput(session.startDate) : '',
                        session.passoutDate ? formatDateForInput(session.passoutDate) : '',
                        session.division
                    );
                });
            } else {
                addTrainingSession();
            }
        }
    } catch (error) {
        console.error('Failed to load school data:', error);
        showNotification('Failed to load school data', 'error');
    }
}

function formatDateForInput(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
}

async function handleFormSubmit(e) {
    e.preventDefault();
    console.debug('handleFormSubmit: invoked');

    // Clear previous errors
    clearValidationErrors();

    if (validateForm()) {
        const formData = gatherFormData();
        console.log('Form data to be submitted:', JSON.stringify(formData, null, 2));

        try {
            if (isEditMode && currentSchoolId) {
                await updateSchool(currentSchoolId, formData);
                showNotification('School updated successfully!', 'success');
            } else {
                await createSchool(formData);
                showNotification('School added successfully!', 'success');
            }

            closeSchoolForm();
            loadSchools();
            loadStats();
        } catch (error) {
            console.error('Failed to save school:', error);

            // Enhanced backend error handling
            if (error.details) {
                if (error.details.errors) {
                    // Handle Spring Validation errors
                    displayBackendValidationErrors(error.details.errors);
                } else if (error.details.message) {
                    // Handle custom error messages
                    showNotification(error.details.message, 'error');
                }
            } else {
                showNotification(error.message || 'Failed to save school. Please try again.', 'error');
            }
        }
    } else {
        showNotification('Please fix the validation errors before submitting.', 'error');
    }
}

function clearValidationErrors() {
    // Clear all error messages
    const errorMessages = document.querySelectorAll('.text-red-500');
    errorMessages.forEach(error => error.classList.add('hidden'));

    // Remove error styles from inputs
    const errorInputs = document.querySelectorAll('.border-red-500');
    errorInputs.forEach(input => input.classList.remove('border-red-500'));
}

// Helper to get an input inside the school form (avoids collisions with duplicate IDs elsewhere)
function getSchoolFormElement(field) {
    const form = document.getElementById('schoolForm');
    if (!form) {
        return document.getElementById(field);
    }

    // Special mappings
    if (field === 'district' || field === 'districtId') {
        // prefer select inside the form
        return form.querySelector('select#district') || form.querySelector('select[name="district"]') || document.getElementById('district');
    }

    // Default: try to find by id inside form first then fallback to global id
    return form.querySelector(`#${field}`) || document.getElementById(field);
}

function displayBackendValidationErrors(errors) {
    // Display backend validation errors
    for (const field in errors) {
        // backend uses 'districtId' while UI uses 'district' select
        const uiField = field === 'districtId' ? 'district' : field;
        const errorElement = document.getElementById(`${uiField}Error`);
        const inputElement = getSchoolFormElement(uiField) || document.getElementById(uiField);

        if (errorElement) {
            errorElement.textContent = errors[field];
            errorElement.classList.remove('hidden');
        }

        if (inputElement) {
            inputElement.classList.add('border-red-500');
        }
    }

    showNotification('Please fix the validation errors highlighted below.', 'error');
}

function gatherFormData() {
    const formData = {
        name: document.getElementById('schoolName').value,
        // ensure districtId is a number or null
        districtId: (() => {
            const districtEl = getSchoolFormElement('district') || document.getElementById('district');
            const val = districtEl ? districtEl.value : '';
            const parsed = parseInt(val);
            return Number.isFinite(parsed) && !isNaN(parsed) ? parsed : null;
        })(),
        municipality: document.getElementById('municipality').value,
        wardNumber: parseInt(document.getElementById('wardNumber').value) || 0,
        areaName: document.getElementById('areaName').value || null,
        officialEmail: document.getElementById('officialEmail').value || null,
        phoneNumber: document.getElementById('phoneNumber').value,
        website: document.getElementById('website').value || null,
        principalName: document.getElementById('principalName').value,
        principalContact: document.getElementById('principalContact').value,
        teacherName: document.getElementById('teacherName').value || null,
        teacherContact: document.getElementById('teacherContact').value || null,
        notes: document.getElementById('notes').value || null,
        isActive: true,
        trainingSessions: []
    };

    // Gather training sessions
    const sessionRows = document.querySelectorAll('.session-row');
    sessionRows.forEach((row) => {
        const nccBatch = row.querySelector('input[name="nccBatch[]"]').value;
        const startDate = row.querySelector('input[name="startDate[]"]').value;
        const passoutDate = row.querySelector('input[name="passoutDate[]"]').value;

        // Fix division selection - find checked radio button in this row
        const divisionRadios = row.querySelectorAll('input[type="radio"]');
        let division = null;
        for (const radio of divisionRadios) {
            if (radio.checked) {
                division = radio.value;
                break;
            }
        }

        if (nccBatch && startDate && division) {
            formData.trainingSessions.push({
                nccBatch: nccBatch,
                startDate: startDate,
                passoutDate: passoutDate || null,
                division: division
            });
        }
    });

    return formData;
}

function validateForm() {
    let isValid = true;

    // Required fields validation
    const requiredFields = [
        'schoolName', 'district', 'municipality', 'wardNumber',
        'phoneNumber', 'principalName', 'principalContact'
    ];

    requiredFields.forEach(field => {
        const element = getSchoolFormElement(field) || document.getElementById(field);
        const errorElement = document.getElementById(`${field}Error`);

        // Special handling for dropdown (district)
        if (field === 'district') {
            if (!element || !element.value || element.value === "") {
                if (errorElement) errorElement.classList.remove("hidden");
                if (element) element.classList.add("border-red-500");
                isValid = false;
            } else {
                if (errorElement) errorElement.classList.add("hidden");
                if (element) element.classList.remove("border-red-500");
            }
        }
        // For all other fields
        else if (!element || !element.value || element.value.trim() === "") {
            if (errorElement) errorElement.classList.remove("hidden");
            if (element) element.classList.add("border-red-500");
            isValid = false;
        } else {
            if (errorElement) errorElement.classList.add("hidden");
            if (element) element.classList.remove("border-red-500");
        }
    });

    // Validate training sessions
    const sessionRows = document.querySelectorAll('.session-row');
    sessionRows.forEach((row, index) => {
        const nccBatch = row.querySelector('input[name="nccBatch[]"]');
        const startDate = row.querySelector('input[name="startDate[]"]');
        const divisionRadios = row.querySelectorAll('input[name^="division"]');
        let divisionSelected = false;

        divisionRadios.forEach(radio => {
            if (radio.checked) divisionSelected = true;
        });

        if (!nccBatch.value.trim()) {
            nccBatch.classList.add('border-red-500');
            isValid = false;
        }

        if (!startDate.value) {
            startDate.classList.add('border-red-500');
            isValid = false;
        }

        if (!divisionSelected) {
            // Show error for division
            divisionRadios.forEach(radio => {
                radio.closest('label').classList.add('text-red-500');
            });
            isValid = false;
        } else {
            divisionRadios.forEach(radio => {
                radio.closest('label').classList.remove('text-red-500');
            });
        }
    });

    // Email validation
    const email = document.getElementById('officialEmail');
    const emailError = document.getElementById('officialEmailError');
    if (email.value && !isValidEmail(email.value)) {
        if (emailError) emailError.classList.remove('hidden');
        email.classList.add('border-red-500');
        isValid = false;
    } else if (emailError) {
        emailError.classList.add('hidden');
        email.classList.remove('border-red-500');
    }

    // Website validation
    const website = document.getElementById('website');
    const websiteError = document.getElementById('websiteError');
    if (website.value && !isValidUrl(website.value)) {
        if (websiteError) websiteError.classList.remove('hidden');
        website.classList.add('border-red-500');
        isValid = false;
    } else if (websiteError) {
        websiteError.classList.add('hidden');
        website.classList.remove('border-red-500');
    }

    return isValid;
}

function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function isValidUrl(url) {
    try {
        new URL(url);
        return true;
    } catch (_) {
        return false;
    }
}

function addTrainingSession(nccBatch = '', startDate = '', passoutDate = '', division = '') {
    const sessionsContainer = document.getElementById('trainingSessionsContainer');
    const sessionId = sessionCount++;
    const sessionRow = document.createElement('div');
    sessionRow.className = 'session-row bg-white p-4 rounded border';
    sessionRow.innerHTML = `
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1 required">NCC Batch</label>
                        <input type="text" name="nccBatch[]" class="w-full px-3 py-2 border rounded-md" placeholder="Enter NCC batch" value="${nccBatch}" required>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1 required">Start Date</label>
                        <input type="date" name="startDate[]" class="w-full px-3 py-2 border rounded-md" value="${startDate}" required>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Passout Date</label>
                        <input type="date" name="passoutDate[]" class="w-full px-3 py-2 border rounded-md" value="${passoutDate}">
                    </div>
                    <div class="flex items-center space-x-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1 required">Division</label>
                            <div class="flex space-x-4 mt-1">
                                <label class="flex items-center">
                                    <input type="radio" name="division-${sessionId}" value="junior" class="mr-2" ${division === 'junior' ? 'checked' : ''}>
                                    <span>Junior</span>
                                </label>
                                <label class="flex items-center">
                                    <input type="radio" name="division-${sessionId}" value="senior" class="mr-2" ${division === 'senior' ? 'checked' : ''}>
                                    <span>Senior</span>
                                </label>
                            </div>
                        </div>
                        <button type="button" class="removeSessionBtn text-red-600 hover:text-red-800">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
    sessionsContainer.appendChild(sessionRow);
}




async function loadSchools() {
    try {
        const schools = await getSchools(currentPage, schoolsPerPage, currentSearchQuery, currentDistrictFilter);
        renderSchools(schools);
    } catch (error) {
        console.error('Failed to load schools:', error);
    }
}

function renderSchools(schools) {
    const tableBody = document.getElementById('schoolsTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = '';

    if (schools.length === 0) {
        tableBody.innerHTML = `
                    <tr>
                        <td colspan="6" class="px-6 py-4 text-center text-gray-500">
                            No schools found. Click "Add School" to create one.
                        </td>
                    </tr>
                `;
        return;
    }

    schools.forEach(school => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-50';
        row.innerHTML = `
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="font-medium text-gray-900">${school.name}</div>
                        <div class="text-sm text-gray-500">${school.website || 'N/A'}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm text-gray-900">${getDistrictName(school.districtId)}</div>
                        <div class="text-sm text-gray-500">Ward ${school.wardNumber}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm text-gray-900">${school.principalName}</div>
                        <div class="text-sm text-gray-500">${school.principalContact}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        ${calculateTotalCadets(school.trainingSessions)}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${school.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                            ${school.isActive ? 'Active' : 'Inactive'}
                        </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button class="text-indigo-600 hover:text-indigo-900 mr-3 edit-btn" data-id="${school.id}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="text-indigo-600 hover:text-indigo-900 mr-3 view-btn" data-id="${school.id}">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="text-red-600 hover:text-red-900 delete-btn" data-id="${school.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                `;

        tableBody.appendChild(row);
    });

    updatePagination();
}

function getDistrictName(districtId) {
    const district = districts.find(d => d.id === districtId);
    return district ? district.name : 'Unknown';
}

function calculateTotalCadets(trainingSessions) {
    if (!trainingSessions || trainingSessions.length === 0) return 0;
    return trainingSessions.length * 36; // 36 cadets per session as per backend
}

function updatePagination() {
    const paginationContainer = document.getElementById('paginationContainer');
    if (!paginationContainer) return;

    const totalPages = Math.ceil(totalSchools / schoolsPerPage);

    if (totalPages <= 1) {
        paginationContainer.innerHTML = '';
        return;
    }

    let paginationHTML = `
                <div class="text-sm text-gray-700 mb-4 md:mb-0">
                    Showing <span class="font-medium">${((currentPage - 1) * schoolsPerPage) + 1}</span> to <span class="font-medium">${Math.min(currentPage * schoolsPerPage, totalSchools)}</span> of
                    <span class="font-medium">${totalSchools}</span> schools
                </div>
                <div class="flex items-center space-x-1">
            `;

    // Previous button
    paginationHTML += `
                <button class="px-3 py-1 rounded border text-sm text-gray-700 hover:bg-gray-50 ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}" 
                    ${currentPage === 1 ? 'disabled' : ''} onclick="changePage(${currentPage - 1})">
                    <i class="fas fa-chevron-left"></i>
                </button>
            `;

    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === currentPage) {
            paginationHTML += `<button class="px-3 py-1 rounded border text-sm bg-indigo-600 text-white">${i}</button>`;
        } else {
            paginationHTML += `<button class="px-3 py-1 rounded border text-sm text-gray-700 hover:bg-gray-50" onclick="changePage(${i})">${i}</button>`;
        }
    }

    // Next button
    paginationHTML += `
                <button class="px-3 py-1 rounded border text-sm text-gray-700 hover:bg-gray-50 ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}" 
                    ${currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${currentPage + 1})">
                    <i class="fas fa-chevron-right"></i>
                </button>
            `;

    paginationHTML += `</div>`;
    paginationContainer.innerHTML = paginationHTML;
}

function changePage(page) {
    currentPage = page;
    loadSchools();
}

async function loadStats() {
    try {
        const stats = await getStats();
        renderStats(stats);
    } catch (error) {
        console.error('Failed to load stats:', error);
    }
}

function renderStats(stats) {
    const statsContainer = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-4.gap-6.mb-8');
    if (!statsContainer) return;

    // Use backend camelCase properties and safe fallbacks
    const totalSchools = Number.isFinite(Number(stats.totalSchools)) ? stats.totalSchools : 0;
    const activeSchools = Number.isFinite(Number(stats.activeSchools)) ? stats.activeSchools : 0;
    const totalCadets = Number.isFinite(Number(stats.totalCadets)) ? stats.totalCadets : 0;
    const districtsCovered = Number.isFinite(Number(stats.districtsCovered)) ? stats.districtsCovered : 0;

    statsContainer.innerHTML = `
                <div class="stats-card bg-white p-6 rounded-lg shadow-sm border-l-4 border-indigo-500">
                    <div class="flex justify-between items-start">
                        <div>
                            <p class="text-gray-500 text-sm font-medium">Total Schools</p>
                            <h3 class="text-2xl font-bold mt-1 text-gray-800">${totalSchools}</h3>
                            <p class="text-green-500 text-xs mt-2 flex items-center"><i class="fas fa-arrow-up mr-1"></i> ${Math.floor(totalSchools * 0.88)} licensee</p>
                        </div>
                        <div class="bg-indigo-100 p-3 rounded-full">
                            <i class="fas fa-school text-indigo-600 text-xl"></i>
                        </div>
                    </div>
                </div>

                <div class="stats-card bg-white p-6 rounded-lg shadow-sm border-l-4 border-green-500">
                    <div class="flex justify-between items-start">
                        <div>
                            <p class="text-gray-500 text-sm font-medium">Active Schools</p>
                            <h3 class="text-2xl font-bold mt-1 text-gray-800">${activeSchools}</h3>
                            <p class="text-green-500 text-xs mt-2 flex items-center"><i class="fas fa-check-circle mr-1"></i> ${totalSchools > 0 ? Math.round((activeSchools / totalSchools) * 100) : 0}% active</p>
                        </div>
                        <div class="bg-green-100 p-3 rounded-full">
                            <i class="fas fa-check text-green-600 text-xl"></i>
                        </div>
                    </div>
                </div>

                <div class="stats-card bg-white p-6 rounded-lg shadow-sm border-l-4 border-amber-500">
                    <div class="flex justify-between items-start">
                        <div>
                            <p class="text-gray-500 text-sm font-medium">Total Cadets</p>
                            <h3 class="text-2xl font-bold mt-1 text-gray-800">${totalCadets}</h3>
                            <p class="text-green-500 text-xs mt-2 flex items-center"><i class="fas fa-arrow-up mr-1"></i> 9% increase</p>
                        </div>
                        <div class="bg-amber-100 p-3 rounded-full">
                            <i class="fas fa-users text-amber-600 text-xl"></i>
                        </div>
                    </div>
                </div>

                <div class="stats-card bg-white p-6 rounded-lg shadow-sm border-l-4 border-blue-500">
                    <div class="flex justify-between items-start">
                        <div>
                            <p class="text-gray-500 text-sm font-medium">Districts Covered</p>
                            <h3 class="text-2xl font-bold mt-1 text-gray-800">${districtsCovered}</h3>
                            <p class="text-blue-500 text-xs mt-2 flex items-center"><i class="fas fa-map-marker-alt mr-1"></i> 65% of legal</p>
                        </div>
                        <div class="bg-blue-100 p-3 rounded-full">
                            <i class="fas fa-map text-blue-600 text-xl"></i>
                        </div>
                    </div>
                </div>
            `;
}

// View School functionality
async function viewSchool(schoolId) {
    try {
        const school = await getSchoolById(schoolId);
        if (school) {
            populateViewModal(school);
            openViewSchoolModal();
        }
    } catch (error) {
        console.error('Failed to load school for viewing:', error);
        showNotification('Failed to load school details', 'error');
    }
}

function populateViewModal(school) {
    // Basic Information
    document.getElementById('view-schoolName').textContent = school.name || '-';
    document.getElementById('view-district').textContent = getDistrictName(school.districtId) || '-';
    document.getElementById('view-municipality').textContent = school.municipality || '-';
    document.getElementById('view-wardNumber').textContent = school.wardNumber || '-';
    document.getElementById('view-areaName').textContent = school.areaName || '-';

    const statusElement = document.getElementById('view-status');
    if (school.isActive) {
        statusElement.className = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800';
        statusElement.textContent = 'Active';
    } else {
        statusElement.className = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800';
        statusElement.textContent = 'Inactive';
    }

    // Contact Information
    document.getElementById('view-officialEmail').textContent = school.officialEmail || '-';
    document.getElementById('view-phoneNumber').textContent = school.phoneNumber || '-';
    document.getElementById('view-website').textContent = school.website || '-';
    document.getElementById('view-principalName').textContent = school.principalName || '-';
    document.getElementById('view-principalContact').textContent = school.principalContact || '-';
    document.getElementById('view-teacherName').textContent = school.teacherName || '-';
    document.getElementById('view-teacherContact').textContent = school.teacherContact || '-';

    // NCC Information
    const trainingSessionsContainer = document.getElementById('view-trainingSessions');
    trainingSessionsContainer.innerHTML = '';

    if (school.trainingSessions && school.trainingSessions.length > 0) {
        school.trainingSessions.forEach(session => {
            const sessionElement = document.createElement('div');
            sessionElement.className = 'bg-white p-4 rounded border mb-2';
            sessionElement.innerHTML = `
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">NCC Batch</label>
                                <p class="text-gray-900">${session.nccBatch || '-'}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                <p class="text-gray-900">${formatDate(session.startDate) || '-'}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Passout Date</label>
                                <p class="text-gray-900">${formatDate(session.passoutDate) || '-'}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Division</label>
                                <p class="text-gray-900">${session.division ? session.division.charAt(0).toUpperCase() + session.division.slice(1) : '-'}</p>
                            </div>
                        </div>
                    `;
            trainingSessionsContainer.appendChild(sessionElement);
        });
    } else {
        trainingSessionsContainer.innerHTML = '<p class="text-gray-500">No training sessions found</p>';
    }

    // Notes
    document.getElementById('view-notes').textContent = school.notes || '-';
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString();
}

function openViewSchoolModal() {
    const viewModal = document.getElementById('viewSchoolModal');
    if (viewModal) {
        viewModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';

        // Activate the first tab
        switchTab('basic');
    }
}

function closeViewSchoolModal() {
    const viewModal = document.getElementById('viewSchoolModal');
    if (viewModal) {
        viewModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
}

function switchTab(tabName) {
    // Deactivate all tabs
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(button => {
        button.classList.remove('active');
    });

    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => {
        content.classList.add('hidden');
    });

    // Activate selected tab
    const activeTabButton = document.querySelector(`.tab-button[data-tab="${tabName}"]`);
    if (activeTabButton) {
        activeTabButton.classList.add('active');
    }

    // Show selected tab content
    const activeTabContent = document.getElementById(`${tabName}InfoTab`);
    if (activeTabContent) {
        activeTabContent.classList.remove('hidden');
    }
}

// Delete School functionality
function confirmDeleteSchool(schoolId) {
    schoolToDelete = schoolId;
    const confirmationModal = document.getElementById('confirmationModal');
    if (confirmationModal) {
        confirmationModal.classList.remove('hidden');
    }
}

function closeConfirmationModal() {
    schoolToDelete = null;
    const confirmationModal = document.getElementById('confirmationModal');
    if (confirmationModal) {
        confirmationModal.classList.add('hidden');
    }
}

async function executeDeleteSchool() {
    if (schoolToDelete) {
        try {
            await deleteSchool(schoolToDelete);
            showNotification('School deleted successfully!', 'success');
            closeConfirmationModal();
            loadSchools();
            loadStats();
        } catch (error) {
            console.error('Failed to delete school:', error);
            showNotification('Failed to delete school. Please try again.', 'error');
        }
    }
}

function showNotification(message, type = 'info') {
    // Remove any existing notifications
    const existingNotification = document.getElementById('notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create notification element
    const notification = document.createElement('div');
    notification.id = 'notification';
    notification.className = `fixed top-4 right-4 z-50 px-4 py-3 rounded-md shadow-md text-white ${type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'}`;

    const messageSpan = document.createElement('span');
    messageSpan.id = 'notificationMessage';
    messageSpan.textContent = message;
    notification.appendChild(messageSpan);

    // Add to page
    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
}
// Debounced search for schools table
(function () {
    const input = document.getElementById('schoolSearchInput');
    const tableBody = document.getElementById('schoolsTableBody');

    if (!input || !tableBody) return;

    let timeout = null;

    function normalize(text) {
        return (text || '').toString().toLowerCase().trim();
    }

    function rowMatches(row, query) {
        if (!query) return true;
        const q = normalize(query);
        // Collect searchable fields from the row
        const cells = row.querySelectorAll('td, th');
        for (let i = 0; i < cells.length; i++) {
            if (normalize(cells[i].innerText).includes(q)) return true;
        }
        return false;
    }

    function showNoResults(show) {
        let el = document.getElementById('noResultsRow');
        if (show) {
            if (!el) {
                el = document.createElement('tr');
                el.id = 'noResultsRow';
                el.innerHTML = '<td class="px-6 py-4 text-sm text-gray-500" colspan="6">No matching schools found.</td>';
                tableBody.appendChild(el);
            }
        } else {
            if (el) el.remove();
        }
    }

    function filterRows() {
        const query = input.value;
        const rows = Array.from(tableBody.querySelectorAll('tr'))
            .filter(r => r.id !== 'noResultsRow');
        let anyVisible = false;
        rows.forEach(row => {
            if (rowMatches(row, query)) {
                row.style.display = '';
                anyVisible = true;
            } else {
                row.style.display = 'none';
            }
        });
        showNoResults(!anyVisible);
    }

    input.addEventListener('input', function () {
        clearTimeout(timeout);
        timeout = setTimeout(filterRows, 250);
    });

    // In case table is populated asynchronously later, observe changes
    const observer = new MutationObserver(() => filterRows());
    observer.observe(tableBody, { childList: true, subtree: false });
})();

// Make functions available globally for onclick attributes
window.changePage = changePage;
window.closeConfirmationModal = closeConfirmationModal;
window.executeDeleteSchool = executeDeleteSchool;
window.exportSchools = exportSchools;