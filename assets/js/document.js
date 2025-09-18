



// Set your API base URL here for easy reuse
const API_BASE_URL = 'http://localhost:8081/api';

// --- Official Letters CRUD API Integration ---
let officialLetters = [];

async function fetchOfficialLetters({ page = 0, size = 20, districtId = '', searchTerm = '' } = {}) {
    let url = `${API_BASE_URL}/official-letters?page=${page}&size=${size}`;
    if (districtId) url += `&districtId=${districtId}`;
    if (searchTerm) url += `&searchTerm=${encodeURIComponent(searchTerm)}`;
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('Failed to fetch official letters');
        const data = await res.json();
        officialLetters = data.content || [];
        renderOfficialLettersTable();
    } catch (err) {
        console.error('Error fetching official letters:', err);
        officialLetters = [];
        renderOfficialLettersTable();
    }

    async function fetchOfficialLetterById(id) {
        try {
            const res = await fetch(`${API_BASE_URL}/official-letters/${id}`);
            if (!res.ok) throw new Error('Failed to fetch official letter');
            return await res.json();
        } catch (err) {
            console.error('Error fetching official letter:', err);
            return null;
        }


        async function createOfficialLetter(formData) {
            try {
                const res = await fetch(`${API_BASE_URL}/official-letters`, {
                    method: 'POST',
                    body: formData
                });
                if (!res.ok) throw new Error('Failed to create official letter');
                return await res.json();
            } catch (err) {
                alert('Failed to create official letter.');
                throw err;
            }
        }

        async function updateOfficialLetter(id, formData) {
            try {
                const res = await fetch(`${API_BASE_URL}/official-letters/${id}`, {
                    method: 'PUT',
                    body: formData
                });
                if (!res.ok) throw new Error('Failed to update official letter');
                return await res.json();
            } catch (err) {
                alert('Failed to update official letter.');
                throw err;
            }
        }

        async function deleteOfficialLetter(id) {
            try {
                const res = await fetch(`${API_BASE_URL}/official-letters/${id}`, { method: 'DELETE' });
                if (!res.ok) throw new Error('Failed to delete official letter');
                return true;
            } catch (err) {
                alert('Failed to delete official letter.');
                throw err;
            }
        }

        async function downloadOfficialLetterAttachment(id) {
            try {
                const res = await fetch(`${API_BASE_URL}/official-letters/${id}/download`);
                if (!res.ok) throw new Error('Failed to download attachment');
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'attachment';
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
            } catch (err) {
                alert('Failed to download attachment.');
            }
        }

        function renderOfficialLettersTable() {
            const tbody = document.querySelector('#letter-list-view tbody');
            if (!tbody) return;
            tbody.innerHTML = '';
            if (officialLetters.length === 0) {
                tbody.innerHTML = `<tr><td colspan="7" class="text-center text-gray-500">No official letters found.</td></tr>`;
                return;
            }
            officialLetters.forEach(letter => {
                const row = document.createElement('tr');
                row.innerHTML = `
            <td>${letter.date || ''}</td>
            <td>${letter.district || ''}</td>
            <td>${letter.addressee || ''}</td>
            <td>${letter.subject || ''}</td>
            <td>${letter.chalaniNumber || ''}</td>
            <td>${letter.status || ''}</td>
            <td>
                <button class="view-letter" data-id="${letter.id}">View</button>
                <button class="edit-letter" data-id="${letter.id}">Edit</button>
                <button class="delete-letter" data-id="${letter.id}">Delete</button>
                <button class="download-letter" data-id="${letter.id}">Download</button>
            </td>
        `;
                tbody.appendChild(row);
            });
            document.querySelectorAll('.view-letter').forEach(btn => {
                btn.addEventListener('click', () => viewLetter(btn.dataset.id));
            });
            document.querySelectorAll('.edit-letter').forEach(btn => {
                btn.addEventListener('click', () => editLetter(btn.dataset.id));
            });
            document.querySelectorAll('.delete-letter').forEach(btn => {
                btn.addEventListener('click', () => showDeleteLetterModal(btn.dataset.id));
            });
            document.querySelectorAll('.download-letter').forEach(btn => {
                btn.addEventListener('click', () => downloadOfficialLetterAttachment(btn.dataset.id));
            });
        }

        async function handleLetterSubmit(e) {
            e.preventDefault();
            const form = e.target;
            const formData = new FormData(form);
            // Compose OfficialLetterDto as JSON string for the first part
            const dto = {
                date: form.querySelector('#letter-date').value,
                district: form.querySelector('#letter-district').value,
                addressee: form.querySelector('#letter-addressee').value,
                address: form.querySelector('#letter-address').value,
                subject: form.querySelector('#letter-subject').value,
                body: form.querySelector('#letter-body').value,
                chalaniNumber: form.querySelector('#letter-chalani').value,
                referenceNumber: form.querySelector('#letter-reference').value,
                status: form.querySelector('#letter-status') ? form.querySelector('#letter-status').value : ''
            };
            formData.set('officialLetterDto', new Blob([JSON.stringify(dto)], { type: 'application/json' }));
            // Remove individual fields (optional, backend should ignore extra fields)
            formData.delete('date');
            formData.delete('district');
            formData.delete('addressee');
            formData.delete('address');
            formData.delete('subject');
            formData.delete('body');
            formData.delete('chalaniNumber');
            formData.delete('referenceNumber');
            formData.delete('status');
            try {
                if (form.dataset.editId) {
                    await updateOfficialLetter(form.dataset.editId, formData);
                    alert('Official letter updated!');
                } else {
                    await createOfficialLetter(formData);
                    alert('Official letter created!');
                }
                form.removeAttribute('data-edit-id');
                toggleLetterView(false);
                fetchOfficialLetters();
            } catch { }
        }

        function showDeleteLetterModal(id) {
            if (!window.deleteLetterCallback) window.deleteLetterCallback = null;
            deleteModal.classList.add('active');
            window.deleteLetterCallback = async () => {
                try {
                    await deleteOfficialLetter(id);
                    fetchOfficialLetters();
                } catch { }
                hideDeleteModal();
            };
        }

        const origConfirmDeleteLetter = confirmDelete;
        confirmDelete = function () {
            if (typeof window.deleteLetterCallback === 'function') {
                window.deleteLetterCallback();
                window.deleteLetterCallback = null;
            } else if (typeof window.deleteMeetingCallback === 'function') {
                window.deleteMeetingCallback();
                window.deleteMeetingCallback = null;
            } else {
                origConfirmDeleteLetter();
            }
        };

        async function editLetter(id) {
            const data = await fetchOfficialLetterById(id);
            if (!data) return;
            const form = document.querySelector('#letter-form-view form');
            if (!form) return;
            form.querySelector('#letter-date').value = data.date || '';
            form.querySelector('#letter-district').value = data.district || '';
            form.querySelector('#letter-addressee').value = data.addressee || '';
            form.querySelector('#letter-address').value = data.address || '';
            form.querySelector('#letter-subject').value = data.subject || '';
            form.querySelector('#letter-body').value = data.body || '';
            form.querySelector('#letter-chalani').value = data.chalaniNumber || '';
            form.querySelector('#letter-reference').value = data.referenceNumber || '';
            if (form.querySelector('#letter-status')) form.querySelector('#letter-status').value = data.status || '';
            form.setAttribute('data-edit-id', id);
            toggleLetterView(true);
        }

        async function viewLetter(id) {
            await editLetter(id); // For now, reuse edit logic
        }

        document.addEventListener('DOMContentLoaded', function () {
            fetchOfficialLetters();
            const letterForm = document.querySelector('#letter-form-view form');
            if (letterForm) {
                letterForm.addEventListener('submit', handleLetterSubmit);
            }
        });
        // --- Meeting Minutes CRUD API Integration ---
        let meetingMinutes = [];

        async function fetchMeetingMinutes({ page = 0, size = 20, districtId = '', searchTerm = '' } = {}) {
            let url = `${API_BASE_URL}/meeting-minutes?page=${page}&size=${size}`;
            if (districtId) url += `&districtId=${districtId}`;
            if (searchTerm) url += `&searchTerm=${encodeURIComponent(searchTerm)}`;
            try {
                const res = await fetch(url);
                if (!res.ok) throw new Error('Failed to fetch meeting minutes');
                const data = await res.json();
                meetingMinutes = data.content || [];
                renderMeetingMinutesTable();
            } catch (err) {
                console.error('Error fetching meeting minutes:', err);
                meetingMinutes = [];
                renderMeetingMinutesTable();
            }
        }

        async function fetchMeetingMinuteById(id) {
            try {
                const res = await fetch(`${API_BASE_URL}/meeting-minutes/${id}`);
                if (!res.ok) throw new Error('Failed to fetch meeting minute');
                return await res.json();
            } catch (err) {
                console.error('Error fetching meeting minute:', err);
                return null;
            }
        }

        async function createMeetingMinute(dto) {
            try {
                const res = await fetch(`${API_BASE_URL}/meeting-minutes`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dto)
                });
                if (!res.ok) throw new Error('Failed to create meeting minute');
                return await res.json();
            } catch (err) {
                alert('Failed to create meeting minute.');
                throw err;
            }
        }

        async function updateMeetingMinute(id, dto) {
            try {
                const res = await fetch(`${API_BASE_URL}/meeting-minutes/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dto)
                });
                if (!res.ok) throw new Error('Failed to update meeting minute');
                return await res.json();
            } catch (err) {
                alert('Failed to update meeting minute.');
                throw err;
            }
        }

        async function deleteMeetingMinute(id) {
            try {
                const res = await fetch(`${API_BASE_URL}/meeting-minutes/${id}`, { method: 'DELETE' });
                if (!res.ok) throw new Error('Failed to delete meeting minute');
                return true;
            } catch (err) {
                alert('Failed to delete meeting minute.');
                throw err;
            }
        }

        // Render Meeting Minutes Table
        function renderMeetingMinutesTable() {
            const tbody = document.querySelector('#meeting-list-view tbody');
            if (!tbody) return;
            tbody.innerHTML = '';
            if (meetingMinutes.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" class="text-center text-gray-500">No meeting minutes found.</td></tr>`;
                return;
            }
            meetingMinutes.forEach(minute => {
                const row = document.createElement('tr');
                row.innerHTML = `
            <td>${minute.date || ''}</td>
            <td>${minute.district || ''}</td>
            <td>${minute.chairperson || ''}</td>
            <td>${minute.agenda ? minute.agenda.length : 0}</td>
            <td>${minute.status || ''}</td>
            <td>
                <button class="view-meeting" data-id="${minute.id}">View</button>
                <button class="edit-meeting" data-id="${minute.id}">Edit</button>
                <button class="delete-meeting" data-id="${minute.id}">Delete</button>
            </td>
        `;
                tbody.appendChild(row);
            });
            // Add event listeners
            document.querySelectorAll('.view-meeting').forEach(btn => {
                btn.addEventListener('click', () => viewMeeting(btn.dataset.id));
            });
            document.querySelectorAll('.edit-meeting').forEach(btn => {
                btn.addEventListener('click', () => editMeeting(btn.dataset.id));
            });
            document.querySelectorAll('.delete-meeting').forEach(btn => {
                btn.addEventListener('click', () => showDeleteMeetingModal(btn.dataset.id));
            });
        }

        // Meeting Minutes Form Handlers
        async function handleMeetingSubmit(e) {
            e.preventDefault();
            const form = e.target;
            // Collect form data (adjust field names as per your form)
            const dto = {
                date: form.querySelector('#meeting-date').value,
                district: form.querySelector('#meeting-district').value,
                chairperson: form.querySelector('#meeting-chairperson').value,
                agenda: Array.from(form.querySelectorAll('input[name="agenda[]"]')).map(i => i.value),
                attendees: Array.from(form.querySelectorAll('input[name="attendee[]"]')).map(i => i.value),
                discussions: form.querySelector('#meeting-discussions').value,
                status: form.querySelector('#meeting-status') ? form.querySelector('#meeting-status').value : ''
            };
            try {
                if (form.dataset.editId) {
                    await updateMeetingMinute(form.dataset.editId, dto);
                    alert('Meeting minute updated!');
                } else {
                    await createMeetingMinute(dto);
                    alert('Meeting minute created!');
                }
                form.removeAttribute('data-edit-id');
                toggleMeetingView(false);
                fetchMeetingMinutes();
            } catch { }
        }

        function showDeleteMeetingModal(id) {
            if (!window.deleteMeetingCallback) window.deleteMeetingCallback = null;
            // Reuse the same modal as reports, or create a new one for meetings
            deleteModal.classList.add('active');
            window.deleteMeetingCallback = async () => {
                try {
                    await deleteMeetingMinute(id);
                    fetchMeetingMinutes();
                } catch { }
                hideDeleteModal();
            };
        }

        // Patch modal confirm for meetings
        const origConfirmDelete = confirmDelete;
        confirmDelete = function () {
            if (typeof window.deleteMeetingCallback === 'function') {
                window.deleteMeetingCallback();
                window.deleteMeetingCallback = null;
            } else {
                origConfirmDelete();
            }
        };

        // Edit/view meeting
        async function editMeeting(id) {
            const data = await fetchMeetingMinuteById(id);
            if (!data) return;
            const form = document.querySelector('#meeting-form-view form');
            if (!form) return;
            form.querySelector('#meeting-date').value = data.date || '';
            form.querySelector('#meeting-district').value = data.district || '';
            form.querySelector('#meeting-chairperson').value = data.chairperson || '';
            // Populate agenda and attendees (clear and add)
            const agendaContainer = document.getElementById('agenda-container');
            agendaContainer.innerHTML = '';
            (data.agenda || ['']).forEach(item => {
                const input = document.createElement('input');
                input.type = 'text';
                input.name = 'agenda[]';
                input.value = item;
                agendaContainer.appendChild(input);
            });
            const attendeeContainer = document.getElementById('attendee-container');
            attendeeContainer.innerHTML = '';
            (data.attendees || ['']).forEach(item => {
                const input = document.createElement('input');
                input.type = 'text';
                input.name = 'attendee[]';
                input.value = item;
                attendeeContainer.appendChild(input);
            });
            form.querySelector('#meeting-discussions').value = data.discussions || '';
            if (form.querySelector('#meeting-status')) form.querySelector('#meeting-status').value = data.status || '';
            form.setAttribute('data-edit-id', id);
            toggleMeetingView(true);
        }

        // View meeting (read-only, can be improved to show a modal or details section)
        async function viewMeeting(id) {
            await editMeeting(id); // For now, reuse edit logic
        }

        // On DOMContentLoaded, fetch meeting minutes
        document.addEventListener('DOMContentLoaded', function () {
            fetchMeetingMinutes();
            // Attach meeting form submit
            const meetingForm = document.querySelector('#meeting-form-view form');
            if (meetingForm) {
                meetingForm.addEventListener('submit', handleMeetingSubmit);
            }
        });
        // Set your API base URL here for easy reuse
        const API_BASE_URL = 'http://localhost:8081/api';

        document.addEventListener('DOMContentLoaded', function () {
            populateDistrictDropdowns();
            /**
             * Populates all district dropdowns from the /api/districts endpoint
             */
            function populateDistrictDropdowns() {
                // IDs of all district dropdowns in the app
                const districtSelectIds = [
                    'reports-district-filter', // filter in reports list
                    'report-district',         // report form
                    'meeting-district',        // meeting minutes form
                    'letter-district'          // letter form
                ];

                fetch(`${API_BASE_URL}/districts`)
                    .then(res => res.json())
                    .then(data => {
                        if (!Array.isArray(data)) return;
                        districtSelectIds.forEach(id => {
                            const select = document.getElementById(id);
                            if (!select) return;
                            // Save current value if any
                            const currentValue = select.value;
                            // Determine if this is a filter or a form select
                            const isFilter = id === 'reports-district-filter';
                            // Build options
                            let options = '';
                            if (isFilter) {
                                options += '<option value="">All Districts</option>';
                            } else {
                                options += '<option value="">Select District</option>';
                            }
                            data.forEach(district => {
                                // Support both {id, name} and {name} only
                                const value = district.name ? district.name.toLowerCase() : '';
                                const label = district.name || '';
                                options += `<option value="${value}">${label}</option>`;
                            });
                            select.innerHTML = options;
                            // Restore previous value if possible
                            if (currentValue) select.value = currentValue;
                        });
                    })
                    .catch(err => {
                        console.error('Failed to load districts:', err);
                    });
            }
            // Tab navigation
            const tabs = document.querySelectorAll('.tab');
            const sections = document.querySelectorAll('.section');
            tabs.forEach(tab => {
                tab.addEventListener('click', function () {
                    const targetId = this.getAttribute('data-target');
                    tabs.forEach(t => t.classList.remove('active'));
                    sections.forEach(s => s.classList.remove('active'));
                    this.classList.add('active');
                    const targetSection = document.getElementById(targetId);
                    targetSection.classList.add('active');

                    // Always show the default list view and hide forms/details in the section
                    const views = targetSection.querySelectorAll('.view');
                    if (views.length) {
                        views.forEach(v => v.classList.remove('active'));
                        // Show the first .view (usually the list view) if it exists
                        if (views[0]) {
                            views[0].classList.add('active');
                        }
                    }

                    // Re-initialize charts if dashboard is shown
                    if (targetId === 'dashboard') {
                        setTimeout(initCharts, 100);
                    }
                });
            });

            // Event delegation for all action buttons (dashboard and modules)
            document.body.addEventListener('click', function (e) {

                // Reports
                if (e.target.closest('.view-report')) {
                    const id = e.target.closest('.view-report').getAttribute('data-id');
                    viewReport(id);
                }
                if (e.target.closest('.edit-report')) {
                    const id = e.target.closest('.edit-report').getAttribute('data-id');
                    editReport(id);
                }
                // Add more as needed for minutes/letters
            });

            // Initialize charts if dashboard is active on load
            if (document.getElementById('dashboard').classList.contains('active')) {
                setTimeout(initCharts, 100);
            }

            // Call all other app initializations (form setup, etc)
            if (typeof initApp === 'function') {
                initApp();
            }
        });


        // Chart.js initialization (only if canvas is visible)
        async function handleFormSubmit(e) {
            e.preventDefault();

            // Get form data
            const formData = new FormData(reportForm);

            // Get guests data
            const guestNames = formData.getAll('guest-name[]');
            const guestServices = formData.getAll('guest-service[]');
            const guestRanks = formData.getAll('guest-rank[]');

            const guests = guestNames.map((name, index) => ({
                name,
                service: guestServices[index],
                rank: guestRanks[index]
            }));

            // Get participants data
            const participantTypes = formData.getAll('participant-type[]');
            const participantCounts = formData.getAll('participant-count[]');

            const participants = participantTypes.map((type, index) => ({
                type,
                count: parseInt(participantCounts[index]) || 0
            }));

            const reportDto = {
                programName: document.getElementById('report-program-name').value,
                district: document.getElementById('report-district').value,
                startDate: document.getElementById('report-start-date').value,
                endDate: document.getElementById('report-end-date').value,
                address: document.getElementById('report-address').value,
                status: document.getElementById('report-status').value,
                guests,
                participants,
                introduction: document.getElementById('report-introduction').value,
                objectives: document.getElementById('report-objectives').value,
                execution: document.getElementById('report-execution').value,
                achievement: document.getElementById('report-achievement').value
            };

            try {
                if (currentReportId) {
                    // Update existing report in backend
                    await updateReport(currentReportId, reportDto);
                } else {
                    // Create new report in backend
                    await createReport(reportDto);
                }
                // Refetch reports from backend
                await fetchReports();
                alert(`Report ${currentReportId ? 'updated' : 'created'} successfully!`);
                showReportsList();
            } catch (err) {
                alert('Failed to save report.');
            }
        }
        console.error('Chart.js initialization failed:', err);
    }
}

// Reports state (fetched from API)
let reports = [];

// Fetch all reports from API (with optional filters/pagination)
async function fetchReports({ page = 0, size = 20, districtId = '', status = '', searchTerm = '' } = {}) {
    let url = `${API_BASE_URL}/v1/report?page=${page}&size=${size}`;
    if (districtId) url += `&districtId=${districtId}`;
    if (status) url += `&status=${status}`;
    if (searchTerm) url += `&searchTerm=${encodeURIComponent(searchTerm)}`;
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('Failed to fetch reports');
        const data = await res.json();
        reports = data.content || [];
        // Optionally: update pagination info from data.totalElements, data.totalPages
        renderReportsTable();
    } catch (err) {
        console.error('Error fetching reports:', err);
        reports = [];
        renderReportsTable();
    }
}

// Fetch single report by ID
async function fetchReportById(id) {
    try {
        const res = await fetch(`${API_BASE_URL}/v1/report/${id}`);
        if (!res.ok) throw new Error('Failed to fetch report');
        return await res.json();
    } catch (err) {
        console.error('Error fetching report:', err);
        return null;
    }
}

// Create a new report
async function createReport(reportDto) {
    try {
        const res = await fetch(`${API_BASE_URL}/v1/report`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reportDto)
        });
        if (!res.ok) throw new Error('Failed to create report');
        return await res.json();
    } catch (err) {
        alert('Failed to create report.');
        throw err;
    }
}

// Update report
async function updateReport(id, reportDto) {
    try {
        const res = await fetch(`${API_BASE_URL}/v1/report/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reportDto)
        });
        if (!res.ok) throw new Error('Failed to update report');
        return await res.json();
    } catch (err) {
        alert('Failed to update report.');
        throw err;
    }
}

// Delete report
async function deleteReport(id) {
    try {
        const res = await fetch(`${API_BASE_URL}/v1/report/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete report');
        return true;
    } catch (err) {
        alert('Failed to delete report.');
        throw err;
    }
}

// Upload report photos
async function uploadReportPhotos(id, files) {
    const formData = new FormData();
    for (const file of files) {
        formData.append('files', file);
    }
    try {
        const res = await fetch(`${API_BASE_URL}/v1/report/${id}/photos`, {
            method: 'POST',
            body: formData
        });
        if (!res.ok) throw new Error('Failed to upload photos');
        return true;
    } catch (err) {
        alert('Failed to upload photos.');
        throw err;
    }
}

document.addEventListener('DOMContentLoaded', function () {
    fetchReports();
    setupEventListeners();
    updatePagination();
});

async function handleFormSubmit(e) {
    e.preventDefault();

    e.preventDefault();

    // Get form data
    const formData = new FormData(reportForm);

    // Get guests data
    const guestNames = formData.getAll('guest-name[]');
    const guestServices = formData.getAll('guest-service[]');
    const guestRanks = formData.getAll('guest-rank[]');

    const guests = guestNames.map((name, index) => ({
        name,
        service: guestServices[index],
        rank: guestRanks[index]
    }));

    // Get participants data
    const participantTypes = formData.getAll('participant-type[]');
    const participantCounts = formData.getAll('participant-count[]');

    const participants = participantTypes.map((type, index) => ({
        type,
        count: parseInt(participantCounts[index]) || 0
    }));

    const reportDto = {
        programName: document.getElementById('report-program-name').value,
        district: document.getElementById('report-district').value,
        startDate: document.getElementById('report-start-date').value,
        endDate: document.getElementById('report-end-date').value,
        address: document.getElementById('report-address').value,
        status: document.getElementById('report-status').value,
        guests,
        participants,
        introduction: document.getElementById('report-introduction').value,
        objectives: document.getElementById('report-objectives').value,
        execution: document.getElementById('report-execution').value,
        achievement: document.getElementById('report-achievement').value
    };

    try {
        if (currentReportId) {
            // Update existing report
            await updateReport(currentReportId, reportDto);
        } else {
            // Create new report
            await createReport(reportDto);
        }
        // Refetch reports from backend
        await fetchReports();
        alert(`Report ${currentReportId ? 'updated' : 'created'} successfully!`);
        showReportsList();
    } catch (err) {
        alert('Failed to save report.');
    }
}

function showDeleteModal(id) {
    currentReportId = parseInt(id);
    deleteModal.classList.add('active');
    deleteCallback = async () => {
        try {
            await deleteReport(currentReportId);
            fetchReports();
        } catch (err) { }
        hideDeleteModal();
    };
}

function confirmDelete() {
    if (typeof deleteCallback === 'function') {
        deleteCallback();
    }
}

// DOM Elements
const reportsListView = document.getElementById('reports-list-view');
const reportsFormView = document.getElementById('reports-form-view');
const reportsViewView = document.getElementById('reports-view-view');
const newReportBtn = document.getElementById('new-report-btn');
const backToReportsListBtn = document.getElementById('back-to-reports-list');
const backFromViewBtn = document.getElementById('back-from-view');
const cancelReportBtn = document.getElementById('cancel-report');
const reportForm = document.getElementById('report-form');
const reportsTableBody = document.getElementById('reports-table-body');
const reportsSearchInput = document.getElementById('reports-search-input');
const reportsStatusFilter = document.getElementById('reports-status-filter');
const reportsDistrictFilter = document.getElementById('reports-district-filter');
const reportsFormTitle = document.getElementById('reports-form-title');
const reportIdField = document.getElementById('report-id');
const guestsContainer = document.getElementById('guests-container');
const participantsContainer = document.getElementById('participants-container');
const addGuestBtn = document.getElementById('add-guest');
const addParticipantBtn = document.getElementById('add-participant');
const totalParticipantsElement = document.getElementById('total-participants');
const editReportBtn = document.getElementById('edit-report');
// (Remove duplicate variable declarations for deleteModal, cancelDeleteBtn, confirmDeleteBtn)

// Pagination elements
const reportsPrevBtn = document.getElementById('reports-prev');
const reportsNextBtn = document.getElementById('reports-next');
const reportsPageBtns = document.querySelectorAll('.reports-page');
const reportsStartElement = document.getElementById('reports-start');
const reportsEndElement = document.getElementById('reports-end');
const reportsTotalElement = document.getElementById('reports-total');

// Current state
let currentReportId = null;
let deleteCallback = null;
let currentPage = 1;
const itemsPerPage = 5;

// Initialize the application
document.addEventListener('DOMContentLoaded', function () {
    renderReportsTable();
    setupEventListeners();
    updatePagination();
});

/**
 * Sets up all event listeners for the application
 */
function setupEventListeners() {
    // Navigation
    newReportBtn.addEventListener('click', showReportForm);
    backToReportsListBtn.addEventListener('click', showReportsList);
    backFromViewBtn.addEventListener('click', showReportsList);
    cancelReportBtn.addEventListener('click', showReportsList);

    // Form submission
    reportForm.addEventListener('submit', handleFormSubmit);

    // Search and filter
    reportsSearchInput.addEventListener('input', filterReports);
    reportsStatusFilter.addEventListener('change', filterReports);
    reportsDistrictFilter.addEventListener('change', filterReports);

    // Dynamic form elements
    addGuestBtn.addEventListener('click', addGuest);
    addParticipantBtn.addEventListener('click', addParticipant);
    guestsContainer.addEventListener('click', handleGuestActions);
    participantsContainer.addEventListener('click', handleParticipantActions);
    participantsContainer.addEventListener('input', updateTotalParticipants);

    // View actions
    editReportBtn.addEventListener('click', editCurrentReport);

    // Delete modal
    cancelDeleteBtn.addEventListener('click', hideDeleteModal);
    confirmDeleteBtn.addEventListener('click', confirmDelete);

    // Pagination
    reportsPrevBtn.addEventListener('click', goToPrevPage);
    reportsNextBtn.addEventListener('click', goToNextPage);
    reportsPageBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            goToPage(parseInt(this.getAttribute('data-page')));
        });
    });
}

/**
 * Renders the reports table with current data
 */
function renderReportsTable() {
    reportsTableBody.innerHTML = '';

    if (reports.length === 0) {
        reportsTableBody.innerHTML = `
                    <tr>
                        <td colspan="6" class="px-6 py-4 text-center text-gray-500">
                            No reports found. <button class="text-primary hover:underline" id="create-first-report">Create one now</button>
                        </td>
                    </tr>
                `;
        document.getElementById('create-first-report').addEventListener('click', showReportForm);
        return;
    }

    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, reports.length);
    const paginatedReports = reports.slice(startIndex, endIndex);

    paginatedReports.forEach(report => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-50';

        // Format status badge
        let statusClass = 'status-draft';
        let statusText = 'Draft';

        if (report.status === 'completed') {
            statusClass = 'status-completed';
            statusText = 'Completed';
        } else if (report.status === 'progress') {
            statusClass = 'status-progress';
            statusText = 'In Progress';
        }

        // Calculate total participants
        const totalParticipants = report.participants.reduce((sum, participant) => sum + participant.count, 0);

        // Format date range
        const startDate = formatDate(report.startDate);
        const endDate = formatDate(report.endDate);

        row.innerHTML = `
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm font-medium text-gray-900">${report.programName}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm text-gray-900">${report.district.charAt(0).toUpperCase() + report.district.slice(1)}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm text-gray-500">${startDate} - ${endDate}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${totalParticipants}</td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <span class="status-badge ${statusClass}">${statusText}</span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button class="text-primary hover:text-blue-900 mr-3 view-report" data-id="${report.id}">View</button>
                        <button class="text-secondary hover:text-green-900 mr-3 edit-report" data-id="${report.id}">Edit</button>
                        <button class="text-danger hover:text-red-900 delete-report" data-id="${report.id}">Delete</button>
                    </td>
                `;

        reportsTableBody.appendChild(row);
    });

    // Add event listeners to action buttons
    document.querySelectorAll('.view-report').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.getAttribute('data-id');
            viewReport(id);
        });
    });

    document.querySelectorAll('.edit-report').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.getAttribute('data-id');
            editReport(id);
        });
    });

    document.querySelectorAll('.delete-report').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.getAttribute('data-id');
            showDeleteModal(id);
        });
    });

    // Update pagination info
    updatePagination();
}

/**
 * Updates pagination information
 */
function updatePagination() {
    const totalReports = reports.length;
    const startIndex = (currentPage - 1) * itemsPerPage + 1;
    const endIndex = Math.min(startIndex + itemsPerPage - 1, totalReports);

    reportsStartElement.textContent = startIndex;
    reportsEndElement.textContent = endIndex;
    reportsTotalElement.textContent = totalReports;

    // Disable/enable pagination buttons
    reportsPrevBtn.disabled = currentPage === 1;
    reportsNextBtn.disabled = endIndex >= totalReports;

    // Update active page button
    reportsPageBtns.forEach(btn => {
        const pageNum = parseInt(btn.getAttribute('data-page'));
        if (pageNum === currentPage) {
            btn.classList.add('bg-blue-50', 'border-blue-500', 'text-blue-600', 'z-10');
        } else {
            btn.classList.remove('bg-blue-50', 'border-blue-500', 'text-blue-600', 'z-10');
        }
    });
}

/**
 * Goes to the previous page
 */
function goToPrevPage() {
    if (currentPage > 1) {
        currentPage--;
        renderReportsTable();
    }
}

/**
 * Goes to the next page
 */
function goToNextPage() {
    if (currentPage * itemsPerPage < reports.length) {
        currentPage++;
        renderReportsTable();
    }
}

/**
 * Goes to a specific page
 * @param {number} page - The page number to go to
 */
function goToPage(page) {
    if (page >= 1 && page <= Math.ceil(reports.length / itemsPerPage)) {
        currentPage = page;
        renderReportsTable();
    }
}

/**
 * Filters reports based on search input and filter selections
 */
function filterReports() {
    const searchTerm = reportsSearchInput.value.toLowerCase();
    const statusValue = reportsStatusFilter.value;
    const districtValue = reportsDistrictFilter.value;

    const filteredReports = reports.filter(report => {
        const matchesSearch = report.programName.toLowerCase().includes(searchTerm) ||
            report.introduction.toLowerCase().includes(searchTerm);
        const matchesStatus = statusValue === '' || report.status === statusValue;
        const matchesDistrict = districtValue === '' || report.district === districtValue;

        return matchesSearch && matchesStatus && matchesDistrict;
    });

    // Temporarily replace the global reports with filtered ones for rendering
    const originalReports = [...reports];
    reports = filteredReports;
    currentPage = 1;
    renderReportsTable();
    reports = originalReports;
}

/**
 * Shows the report form for creating a new report
 */
function showReportForm() {
    // Reset form
    reportForm.reset();
    reportIdField.value = '';
    currentReportId = null;
    reportsFormTitle.textContent = 'Create New Report';

    // Clear dynamic sections
    guestsContainer.innerHTML = '';
    participantsContainer.innerHTML = '';

    // Add one empty row to each section
    addGuest();
    addParticipant();

    // Update total participants
    updateTotalParticipants();

    // Switch views
    reportsListView.classList.remove('active');
    reportsFormView.classList.add('active');
}

/**
 * Shows the reports list view
 */
function showReportsList() {
    reportsFormView.classList.remove('active');
    reportsViewView.classList.remove('active');
    reportsListView.classList.add('active');
    currentReportId = null;

    // Reset filters if coming from view
    reportsSearchInput.value = '';
    reportsStatusFilter.value = '';
    reportsDistrictFilter.value = '';

    // Re-render table with all reports
    renderReportsTable();
}

/**
 * Views a specific report
 * @param {number} id - The ID of the report to view
 */
function viewReport(id) {
    const report = reports.find(r => r.id === parseInt(id));
    if (!report) return;

    // Update view with report data
    document.getElementById('view-report-title').textContent = report.programName;
    document.getElementById('view-program-name').textContent = report.programName;
    document.getElementById('view-report-date').textContent = `Created on ${formatDate(report.created)}`;
    document.getElementById('view-report-district').textContent = report.district.charAt(0).toUpperCase() + report.district.slice(1);

    // Update status badge
    const statusElement = document.getElementById('view-report-status');
    statusElement.textContent = report.status === 'completed' ? 'Completed' :
        report.status === 'progress' ? 'In Progress' : 'Draft';
    statusElement.className = 'status-badge ' +
        (report.status === 'completed' ? 'status-completed' :
            report.status === 'progress' ? 'status-progress' : 'status-draft');

    // Generate report details HTML
    const reportDetails = document.getElementById('report-details');
    reportDetails.innerHTML = '';

    // Basic info
    addDetailRow(reportDetails, 'Program name', report.programName);
    addDetailRow(reportDetails, 'Date range', `${formatDate(report.startDate)} - ${formatDate(report.endDate)}`);
    addDetailRow(reportDetails, 'Address', report.address);

    // Total participants
    const totalParticipants = report.participants.reduce((sum, participant) => sum + participant.count, 0);
    addDetailRow(reportDetails, 'Total participants', totalParticipants.toString());

    // Guests
    const guestsHtml = report.guests.map(guest => `
                <li class="pl-3 pr-4 py-3 flex items-center justify-between text-sm">
                    <div class="w-0 flex-1 flex items-center">
                        <span class="ml-2 flex-1 w-0 truncate">${guest.name} (${getServiceName(guest.service)}${guest.rank ? `, ${guest.rank}` : ''})</span>
                    </div>
                </li>
            `).join('');

    addDetailRow(reportDetails, 'Guests', `
                <ul class="border border-gray-200 rounded-md divide-y divide-gray-200">
                    ${guestsHtml}
                </ul>
            `);

    // Participants breakdown
    const participantsHtml = report.participants.map(participant => `
                <li class="pl-3 pr-4 py-3 flex items-center justify-between text-sm">
                    <div class="w-0 flex-1 flex items-center">
                        <span class="ml-2 flex-1 w-0 truncate">${getParticipantTypeName(participant.type)}</span>
                    </div>
                    <div class="ml-4 flex-shrink-0">
                        <span class="font-medium text-secondary">${participant.count}</span>
                    </div>
                </li>
            `).join('');

    addDetailRow(reportDetails, 'Participant breakdown', `
                <ul class="border border-gray-200 rounded-md divide-y divide-gray-200">
                    ${participantsHtml}
                </ul>
            `);

    // Text sections
    addDetailRow(reportDetails, 'Introduction', report.introduction);
    addDetailRow(reportDetails, 'Objectives', `<ul class="list-disc list-inside space-y-1">${report.objectives.split('\n').map(obj => `<li>${obj}</li>`).join('')}</ul>`);
    addDetailRow(reportDetails, 'Execution', report.execution);
    addDetailRow(reportDetails, 'Achievements', report.achievement);

    // Set current report ID
    currentReportId = report.id;

    // Switch to view
    reportsListView.classList.remove('active');
    reportsViewView.classList.add('active');
}

/**
 * Adds a detail row to the report view
 * @param {HTMLElement} container - The container to add the row to
 * @param {string} label - The label for the detail
 * @param {string} value - The value for the detail
 */
function addDetailRow(container, label, value) {
    const row = document.createElement('div');
    row.className = 'py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6';
    row.innerHTML = `
                <dt class="text-sm font-medium text-gray-500">${label}</dt>
                <dd class="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">${value}</dd>
            `;
    container.appendChild(row);
}

/**
 * Gets the display name for a service code
 * @param {string} service - The service code
 * @returns {string} The display name
 */
function getServiceName(service) {
    const services = {
        'army': 'Nepal Army',
        'nccaa': 'NCCAA',
        'police': 'Nepal Police',
        'apf': 'APF',
        'scout': 'Scout',
        'red-cross': 'Red Cross',
        'local-gov': 'Local Government',
        'other': 'Other'
    };
    return services[service] || service;
}

/**
 * Gets the display name for a participant type code
 * @param {string} type - The participant type code
 * @returns {string} The display name
 */
function getParticipantTypeName(type) {
    const types = {
        'cadets': 'NCCAA Cadets',
        'students': 'Students',
        'civilians': 'Civilians',
        'reporters': 'Reporters',
        'trainers': 'Trainers',
        'volunteers': 'Volunteers',
        'officials': 'Officials',
        'other': 'Other'
    };
    return types[type] || type;
}

/**
 * Edits the current report being viewed
 */
function editCurrentReport() {
    if (currentReportId) {
        editReport(currentReportId);
    }
}

/**
 * Edits a specific report
 * @param {number} id - The ID of the report to edit
 */
function editReport(id) {
    const report = reports.find(r => r.id === parseInt(id));
    if (!report) return;

    // Fill form with report data
    document.getElementById('report-district').value = report.district;
    document.getElementById('report-program-name').value = report.programName;
    document.getElementById('report-start-date').value = report.startDate;
    document.getElementById('report-end-date').value = report.endDate;
    document.getElementById('report-address').value = report.address;
    document.getElementById('report-status').value = report.status;
    document.getElementById('report-introduction').value = report.introduction;
    document.getElementById('report-objectives').value = report.objectives;
    document.getElementById('report-execution').value = report.execution;
    document.getElementById('report-achievement').value = report.achievement;

    // Fill guests
    guestsContainer.innerHTML = '';
    if (report.guests && report.guests.length > 0) {
        report.guests.forEach(guest => {
            addGuest(guest);
        });
    } else {
        addGuest();
    }

    // Fill participants
    participantsContainer.innerHTML = '';
    if (report.participants && report.participants.length > 0) {
        report.participants.forEach(participant => {
            addParticipant(participant);
        });
    } else {
        addParticipant();
    }

    // Update total participants
    updateTotalParticipants();

    // Set current report ID and form title
    currentReportId = report.id;
    reportIdField.value = report.id;
    reportsFormTitle.textContent = `Editing: ${report.programName}`;

    // Switch to form view
    reportsViewView.classList.remove('active');
    reportsFormView.classList.add('active');
}

/**
 * Adds a new guest entry to the form
 * @param {Object} guest - Optional guest data to prefill
 */
function addGuest(guest = null) {
    const newEntry = document.createElement('div');
    newEntry.className = 'guest-entry grid grid-cols-1 md:grid-cols-12 gap-4 mb-4';
    newEntry.innerHTML = `
                <div class="md:col-span-4">
                    <input type="text" name="guest-name[]" value="${guest ? guest.name : ''}" required
                        class="block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        placeholder="Guest Name">
                </div>
                <div class="md:col-span-3">
                    <select name="guest-service[]" required
                        class="block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                        <option value="">Select Service</option>
                        <option value="army" ${guest && guest.service === 'army' ? 'selected' : ''}>Nepal Army</option>
                        <option value="nccaa" ${guest && guest.service === 'nccaa' ? 'selected' : ''}>NCCAA</option>
                        <option value="police" ${guest && guest.service === 'police' ? 'selected' : ''}>Nepal Police</option>
                        <option value="apf" ${guest && guest.service === 'apf' ? 'selected' : ''}>APF</option>
                        <option value="scout" ${guest && guest.service === 'scout' ? 'selected' : ''}>Scout</option>
                        <option value="red-cross" ${guest && guest.service === 'red-cross' ? 'selected' : ''}>Red Cross</option>
                        <option value="local-gov" ${guest && guest.service === 'local-gov' ? 'selected' : ''}>Local Government</option>
                        <option value="other" ${guest && guest.service === 'other' ? 'selected' : ''}>Other</option>
                    </select>
                </div>
                <div class="md:col-span-3">
                    <input type="text" name="guest-rank[]" value="${guest ? guest.rank || '' : ''}"
                        class="block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        placeholder="Rank/Position">
                </div>
                <div class="md:col-span-2 flex justify-end">
                    <button type="button" class="text-red-600 hover:text-red-800 remove-guest">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
    guestsContainer.appendChild(newEntry);
}

/**
 * Adds a new participant entry to the form
 * @param {Object} participant - Optional participant data to prefill
 */
function addParticipant(participant = null) {
    const newEntry = document.createElement('div');
    newEntry.className = 'participant-entry grid grid-cols-1 md:grid-cols-12 gap-4 mb-4';
    newEntry.innerHTML = `
                <div class="md:col-span-5">
                    <select name="participant-type[]" required
                        class="block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                        <option value="">Select Participant Type</option>
                        <option value="cadets" ${participant && participant.type === 'cadets' ? 'selected' : ''}>NCCAA Cadets</option>
                        <option value="students" ${participant && participant.type === 'students' ? 'selected' : ''}>Students</option>
                        <option value="civilians" ${participant && participant.type === 'civilians' ? 'selected' : ''}>Civilians</option>
                        <option value="reporters" ${participant && participant.type === 'reporters' ? 'selected' : ''}>Reporters</option>
                        <option value="trainers" ${participant && participant.type === 'trainers' ? 'selected' : ''}>Trainers</option>
                        <option value="volunteers" ${participant && participant.type === 'volunteers' ? 'selected' : ''}>Volunteers</option>
                        <option value="officials" ${participant && participant.type === 'officials' ? 'selected' : ''}>Officials</option>
                        <option value="other" ${participant && participant.type === 'other' ? 'selected' : ''}>Other</option>
                    </select>
                </div>
                <div class="md:col-span-5">
                    <input type="number" name="participant-count[]" min="0" value="${participant ? participant.count : ''}" required
                        class="block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        placeholder="Number of participants">
                </div>
                <div class="md:col-span-2 flex justify-end">
                    <button type="button" class="text-red-600 hover:text-red-800 remove-participant">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
    participantsContainer.appendChild(newEntry);
}

/**
 * Handles actions on guest entries (removal)
 * @param {Event} e - The click event
 */
function handleGuestActions(e) {
    if (e.target.closest('.remove-guest')) {
        const entry = e.target.closest('.guest-entry');
        if (guestsContainer.querySelectorAll('.guest-entry').length > 1) {
            entry.remove();
        } else {
            alert('You must have at least one guest.');
        }
    }
}

/**
 * Handles actions on participant entries (removal)
 * @param {Event} e - The click event
 */
function handleParticipantActions(e) {
    if (e.target.closest('.remove-participant')) {
        const entry = e.target.closest('.participant-entry');
        if (participantsContainer.querySelectorAll('.participant-entry').length > 1) {
            entry.remove();
            updateTotalParticipants();
        } else {
            alert('You must have at least one participant type.');
        }
    }
}

/**
 * Updates the total participants count
 */
function updateTotalParticipants() {
    let total = 0;
    const countInputs = participantsContainer.querySelectorAll('input[name="participant-count[]"]');

    countInputs.forEach(input => {
        total += parseInt(input.value) || 0;
    });

    totalParticipantsElement.textContent = total;
}

/**
 * Handles form submission for creating or updating a report
 * @param {Event} e - The form submission event
 */
function handleFormSubmit(e) {
    e.preventDefault();

    // Get form data
    const formData = new FormData(reportForm);

    // Get guests data
    const guestNames = formData.getAll('guest-name[]');
    const guestServices = formData.getAll('guest-service[]');
    const guestRanks = formData.getAll('guest-rank[]');

    const guests = guestNames.map((name, index) => ({
        name,
        service: guestServices[index],
        rank: guestRanks[index]
    }));

    // Get participants data
    const participantTypes = formData.getAll('participant-type[]');
    const participantCounts = formData.getAll('participant-count[]');

    const participants = participantTypes.map((type, index) => ({
        type,
        count: parseInt(participantCounts[index]) || 0
    }));

    const reportData = {
        id: currentReportId || Date.now(), // Use existing ID or generate new one
        programName: document.getElementById('report-program-name').value,
        district: document.getElementById('report-district').value,
        startDate: document.getElementById('report-start-date').value,
        endDate: document.getElementById('report-end-date').value,
        address: document.getElementById('report-address').value,
        status: document.getElementById('report-status').value,
        guests,
        participants,
        introduction: document.getElementById('report-introduction').value,
        objectives: document.getElementById('report-objectives').value,
        execution: document.getElementById('report-execution').value,
        achievement: document.getElementById('report-achievement').value,
        created: currentReportId ? reports.find(r => r.id === currentReportId).created : new Date().toISOString().split('T')[0],
        createdBy: 'Admin User'
    };

    // Add or update report
    if (currentReportId) {
        // Update existing report
        const index = reports.findIndex(r => r.id === currentReportId);
        if (index !== -1) {
            reports[index] = reportData;
        }
    } else {
        // Add new report
        reports.push(reportData);
    }

    // Show success message
    alert(`Report ${currentReportId ? 'updated' : 'created'} successfully!`);

    // Return to list view
    showReportsList();
}

/**
 * Shows the delete confirmation modal
 * @param {number} id - The ID of the report to delete
 */
function showDeleteModal(id) {
    currentReportId = parseInt(id);
    deleteModal.classList.add('active');

    // Set up delete callback
    deleteCallback = () => {
        const index = reports.findIndex(r => r.id === currentReportId);
        if (index !== -1) {
            reports.splice(index, 1);
            renderReportsTable();
        }
        hideDeleteModal();
    };
}

/**
 * Hides the delete confirmation modal
 */
function hideDeleteModal() {
    deleteModal.classList.remove('active');
    currentReportId = null;
    deleteCallback = null;
}

/**
 * Confirms and executes the deletion
 */


/**
 * Formats a date string to a more readable format
 * @param {string} dateString - The date string to format
 * @returns {string} Formatted date string
 */
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// DOM Elements
// Support both .tab (used in test.html) and .tab-button (legacy)
const tabButtons = document.querySelectorAll('.tab, .tab-button');
// Support both .section (used in test.html) and .document-section (legacy)
const documentSections = document.querySelectorAll('.section, .document-section');
const meetingListView = document.getElementById('meeting-list-view');
const meetingFormView = document.getElementById('meeting-form-view');
const letterListView = document.getElementById('letter-list-view');
const letterFormView = document.getElementById('letter-form-view');
const newMeetingBtn = document.getElementById('new-meeting-btn');
const newLetterBtn = document.getElementById('new-letter-btn');
const backToMeetingList = document.getElementById('back-to-meeting-list');
const backToLetterList = document.getElementById('back-to-letter-list');
const cancelMeeting = document.getElementById('cancel-meeting');
const cancelLetter = document.getElementById('cancel-letter');
const deleteModal = document.getElementById('delete-modal');
const cancelDelete = document.getElementById('cancel-delete');

// (Remove duplicate variable declarations for searchInput, districtFilter)
const applyFilters = document.getElementById('apply-filters');
const cancelDeleteBtn = document.getElementById('cancel-delete');
const searchInput = document.getElementById('search-input') || document.getElementById('reports-search-input');

// Tab Switching Functionality
/**
 * Switches between document sections (Meeting Minutes and Official Letters)
 * @param {string} targetSectionId - The ID of the section to display
*/
function switchTab(targetSectionId) {
    // Update tab buttons
    tabButtons.forEach(button => {
        if (button.dataset.target === targetSectionId) {
            button.classList.add('active');
        } else {
            button.classList.remove('active');
        }
    });

    // Update document sections
    documentSections.forEach(section => {
        if (section.id === targetSectionId) {
            section.classList.add('active');
        } else {
            section.classList.remove('active');
        }
    });
}

// Event Listeners for Tab Buttons
tabButtons.forEach(button => {
    button.addEventListener('click', function () {
        // Prefer data-target, fallback to href/hash if needed
        let target = button.dataset.target;
        if (!target && button.getAttribute('href')) {
            target = button.getAttribute('href').replace('#', '');
        }
        if (target) switchTab(target);
    });
});

// Toggle between list and form views for Meeting Minutes
/**
 * Toggles between list and form views for Meeting Minutes
 * @param {boolean} showForm - Whether to show the form (true) or list (false)
*/
function toggleMeetingView(showForm) {
    if (showForm) {
        meetingListView.classList.add('hidden');
        meetingFormView.classList.remove('hidden');
    } else {
        meetingFormView.classList.add('hidden');
        meetingListView.classList.remove('hidden');
    }
}

// Toggle between list and form views for Official Letters
/**
 * Toggles between list and form views for Official Letters
 * @param {boolean} showForm - Whether to show the form (true) or list (false)
*/
function toggleLetterView(showForm) {
    if (showForm) {
        letterListView.classList.add('hidden');
        letterFormView.classList.remove('hidden');
    } else {
        letterFormView.classList.add('hidden');
        letterListView.classList.remove('hidden');
    }
}

// Event Listeners for View Toggles
newMeetingBtn.addEventListener('click', () => toggleMeetingView(true));
backToMeetingList.addEventListener('click', () => toggleMeetingView(false));
cancelMeeting.addEventListener('click', () => toggleMeetingView(false));

newLetterBtn.addEventListener('click', () => toggleLetterView(true));
backToLetterList.addEventListener('click', () => toggleLetterView(false));
cancelLetter.addEventListener('click', () => toggleLetterView(false));


// Attach listeners to the modal buttons (only once)
// Attach listeners to the modal buttons (only once)
const confirmDeleteBtn = document.getElementById('confirm-delete');
if (cancelDelete) cancelDelete.addEventListener('click', hideDeleteModal);
if (confirmDeleteBtn) confirmDeleteBtn.addEventListener('click', confirmDelete);

// Search and Filter Functionality
/**
 * Applies search and filter criteria to the current view
 */
function applySearchAndFilter() {
    const searchTerm = searchInput.value.toLowerCase();
    const districtValue = districtFilter.value.toLowerCase();

    // Determine which section is active
    const activeSection = document.querySelector('.document-section.active');

    if (activeSection.id === 'meeting-minutes') {
        filterTable('meeting', searchTerm, districtValue);
    } else if (activeSection.id === 'official-letters') {
        filterTable('letter', searchTerm, districtValue);
    }
}

/**
 * Filters table rows based on search term and district
 * @param {string} type - The type of table to filter ('meeting' or 'letter')
* @param {string} searchTerm - The search term to filter by
* @param {string} districtValue - The district value to filter by
*/
function filterTable(type, searchTerm, districtValue) {
    const table = document.querySelector(`#${type}-list-view table`);
    const rows = table.querySelectorAll('tbody tr');

    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        let textContent = '';

        // Combine text from all cells (except the actions cell)
        for (let i = 0; i < cells.length - 1; i++) {
            textContent += cells[i].textContent.toLowerCase() + ' ';
        }

        const districtCell = type === 'meeting' ? cells[2] : cells[2];
        const rowDistrict = districtCell.textContent.toLowerCase();

        const matchesSearch = textContent.includes(searchTerm);
        const matchesDistrict = districtValue === '' || rowDistrict === districtValue;

        if (matchesSearch && matchesDistrict) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Event Listeners for Search and Filter
if (applyFilters) applyFilters.addEventListener('click', applySearchAndFilter);
if (searchInput) {
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            applySearchAndFilter();
        }
    });
}

// Dynamic Form Elements (Add/Remove Attendees, Agenda Items, Action Items)
/**
 * Initializes dynamic form functionality for adding/removing items
 */
function initDynamicForms() {

    // Add attendee
    const attendeeContainer = document.querySelector('#attendee-container');
    const attendeeAddBtn = attendeeContainer ? attendeeContainer.nextElementSibling : null;
    if (attendeeAddBtn) {
        attendeeAddBtn.addEventListener('click', () => {
            const container = document.getElementById('attendee-container');
            if (!container || !container.firstElementChild) return;
            const newItem = container.firstElementChild.cloneNode(true);
            newItem.querySelectorAll('input').forEach(input => input.value = '');
            newItem.querySelector('button').addEventListener('click', () => newItem.remove());
            container.appendChild(newItem);
        });
    }

    // Add agenda item
    const agendaContainer = document.querySelector('#agenda-container');
    const agendaAddBtn = agendaContainer ? agendaContainer.nextElementSibling : null;
    if (agendaAddBtn) {
        agendaAddBtn.addEventListener('click', () => {
            const container = document.getElementById('agenda-container');
            if (!container || !container.firstElementChild) return;
            const newItem = container.firstElementChild.cloneNode(true);
            newItem.querySelectorAll('input').forEach(input => input.value = '');
            newItem.querySelector('button').addEventListener('click', () => newItem.remove());
            container.appendChild(newItem);
        });
    }

    // Add action item
    const actionContainer = document.querySelector('#action-item-container');
    const actionAddBtn = actionContainer ? actionContainer.nextElementSibling : null;
    if (actionAddBtn) {
        actionAddBtn.addEventListener('click', () => {
            const container = document.getElementById('action-item-container');
            if (!container || !container.firstElementChild) return;
            const newItem = container.firstElementChild.cloneNode(true);
            newItem.querySelectorAll('input').forEach(input => input.value = '');
            newItem.querySelector('button').addEventListener('click', () => newItem.remove());
            container.appendChild(newItem);
        });
    }

    // Initialize delete buttons for existing items
    document.querySelectorAll('#attendee-container button, #agenda-container button, #action-item-container button').forEach(button => {
        button.addEventListener('click', function () {
            this.closest('.grid').remove();
        });
    });
}

// Form Submission Handling
/**
 * Handles meeting form submission
 * @param {Event} e - The form submission event
*/
function handleMeetingSubmit(e) {
    e.preventDefault();
    const form = e.target;
    // Collect form data (adjust field names as per your form)
    const dto = {
        date: form.querySelector('#meeting-date').value,
        district: form.querySelector('#meeting-district').value,
        chairperson: form.querySelector('#meeting-chairperson').value,
        agenda: Array.from(form.querySelectorAll('input[name="agenda[]"]')).map(i => i.value),
        attendees: Array.from(form.querySelectorAll('input[name="attendee[]"]')).map(i => i.value),
        discussions: form.querySelector('#meeting-discussions').value,
        status: form.querySelector('#meeting-status') ? form.querySelector('#meeting-status').value : ''
    };
    try {
        let promise;
        if (form.dataset.editId) {
            promise = updateMeetingMinute(form.dataset.editId, dto);
        } else {
            promise = createMeetingMinute(dto);
        }
        promise.then(() => {
            form.removeAttribute('data-edit-id');
            fetchMeetingMinutes();
            alert('Meeting minutes saved successfully!');
            toggleMeetingView(false);
        }).catch(() => {
            alert('Failed to save meeting minutes.');
        });
    } catch {
        alert('Failed to save meeting minutes.');
    }
}

/**
 * Handles letter form submission
 * @param {Event} e - The form submission event
*/
function handleLetterSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    // Compose OfficialLetterDto as JSON string for the first part
    const dto = {
        date: form.querySelector('#letter-date').value,
        district: form.querySelector('#letter-district').value,
        addressee: form.querySelector('#letter-addressee').value,
        address: form.querySelector('#letter-address').value,
        subject: form.querySelector('#letter-subject').value,
        body: form.querySelector('#letter-body').value,
        chalaniNumber: form.querySelector('#letter-chalani').value,
        referenceNumber: form.querySelector('#letter-reference').value,
        status: form.querySelector('#letter-status') ? form.querySelector('#letter-status').value : ''
    };
    formData.set('officialLetterDto', new Blob([JSON.stringify(dto)], { type: 'application/json' }));
    // Remove individual fields (optional, backend should ignore extra fields)
    formData.delete('date');
    formData.delete('district');
    formData.delete('addressee');
    formData.delete('address');
    formData.delete('subject');
    formData.delete('body');
    formData.delete('chalaniNumber');
    formData.delete('referenceNumber');
    formData.delete('status');
    try {
        let promise;
        if (form.dataset.editId) {
            promise = updateOfficialLetter(form.dataset.editId, formData);
        } else {
            promise = createOfficialLetter(formData);
        }
        promise.then(() => {
            form.removeAttribute('data-edit-id');
            fetchOfficialLetters();
            alert('Official letter saved successfully!');
            toggleLetterView(false);
        }).catch(() => {
            alert('Failed to save official letter.');
        });
    } catch {
        alert('Failed to save official letter.');
    }
}

// Add event listeners for form submissions
const meetingFormEl = document.querySelector('#meeting-form-view form');
if (meetingFormEl) meetingFormEl.addEventListener('submit', handleMeetingSubmit);
const letterFormEl = document.querySelector('#letter-form-view form');
if (letterFormEl) letterFormEl.addEventListener('submit', handleLetterSubmit);

// View Item Functionality
/**
 * Views a meeting item (in a real application, this would fetch and display the data)
 * @param {string} id - The ID of the meeting to view
*/
function viewMeeting(id) {
    // In a real application, this would fetch the meeting data and populate the form
    console.log(`Viewing meeting with ID: ${id}`);

    // For demonstration, just switch to the form view
    toggleMeetingView(true);

    // Show a message
    alert(`Would normally load meeting data for ID: ${id}`);
}

/**
 * Views a letter item (in a real application, this would fetch and display the data)
 * @param {string} id - The ID of the letter to view
*/
function viewLetter(id) {
    // In a real application, this would fetch the letter data and populate the form
    console.log(`Viewing letter with ID: ${id}`);

    // For demonstration, just switch to the form view
    toggleLetterView(true);

    // Show a message
    alert(`Would normally load letter data for ID: ${id}`);
}

// Add event listeners for view buttons
document.querySelectorAll('.view-meeting').forEach(button => {
    button.addEventListener('click', () => viewMeeting(button.dataset.id));
});

document.querySelectorAll('.view-letter').forEach(button => {
    button.addEventListener('click', () => viewLetter(button.dataset.id));
});

// Initialize the application
/**
 * Initializes the application by setting up event listeners and default state
 */
function initApp() {
    // Initialize dynamic form functionality
    initDynamicForms();

    // Set today's date as default for date fields
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('meeting-date').value = today;
    document.getElementById('letter-date').value = today;

    // Set default time to current time
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    document.getElementById('meeting-time').value = `${hours}:${minutes}`;
}





