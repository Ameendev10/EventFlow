// EventFlow - Professional Event Management App
// Pure JavaScript - No Frameworks

class EventManager {
    constructor() {
        this.events = this.loadEvents();
        this.currentView = 'dashboard';
        this.currentDate = new Date();
        this.editingEventId = null;
        
        this.init();
    }

    init() {
        this.cacheDOM();
        this.bindEvents();
        this.render();
        this.initCharts();
    }

    cacheDOM() {
        // Views
        this.views = {
            dashboard: document.getElementById('dashboardView'),
            events: document.getElementById('eventsView'),
            calendar: document.getElementById('calendarView'),
            attendees: document.getElementById('attendeesView'),
            analytics: document.getElementById('analyticsView')
        };

        // Navigation
        this.navItems = document.querySelectorAll('.nav-item');
        this.sidebar = document.getElementById('sidebar');
        this.sidebarToggle = document.getElementById('sidebarToggle');
        this.menuToggle = document.getElementById('menuToggle');

        // Modals
        this.eventModal = document.getElementById('eventModal');
        this.detailsModal = document.getElementById('detailsModal');
        this.eventForm = document.getElementById('eventForm');

        // Stats elements
        this.totalEventsEl = document.getElementById('totalEvents');
        this.totalAttendeesEl = document.getElementById('totalAttendees');
        this.upcomingEventsEl = document.getElementById('upcomingEvents');
        this.avgAttendanceEl = document.getElementById('avgAttendance');
        this.eventCountEl = document.getElementById('eventCount');

        // Other elements
        this.eventsGrid = document.getElementById('eventsGrid');
        this.calendarGrid = document.getElementById('calendarGrid');
        this.calendarMonth = document.getElementById('calendarMonth');
        this.recentEventsTable = document.getElementById('recentEventsTable');
        this.attendeesList = document.getElementById('attendeesList');
        this.toastContainer = document.getElementById('toastContainer');
    }

    bindEvents() {
        // Navigation
        this.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const view = item.dataset.view;
                this.switchView(view);
            });
        });

        // Sidebar toggle
        this.sidebarToggle?.addEventListener('click', () => {
            this.sidebar.classList.toggle('collapsed');
        });

        this.menuToggle?.addEventListener('click', () => {
            this.sidebar.classList.toggle('open');
        });

        // Create event buttons
        document.getElementById('createEventBtn')?.addEventListener('click', () => this.openModal());
        document.getElementById('createEventBtn2')?.addEventListener('click', () => this.openModal());

        // Modal close
        document.getElementById('modalClose')?.addEventListener('click', () => this.closeModal());
        document.getElementById('cancelBtn')?.addEventListener('click', () => this.closeModal());
        document.getElementById('detailsModalClose')?.addEventListener('click', () => this.closeDetailsModal());

        // Form submit
        this.eventForm?.addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Calendar navigation
        document.getElementById('prevMonth')?.addEventListener('click', () => this.changeMonth(-1));
        document.getElementById('nextMonth')?.addEventListener('click', () => this.changeMonth(1));

        // Search and filters
        document.getElementById('eventSearch')?.addEventListener('input', (e) => this.filterEvents(e.target.value));
        document.getElementById('categoryFilter')?.addEventListener('change', () => this.renderEvents());
        document.getElementById('statusFilter')?.addEventListener('change', () => this.renderEvents());
        document.getElementById('globalSearch')?.addEventListener('input', (e) => this.handleGlobalSearch(e.target.value));

        // Close modals on overlay click
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', () => {
                this.closeModal();
                this.closeDetailsModal();
            });
        });
    }

    // Data Management
    loadEvents() {
        const stored = localStorage.getItem('eventflow_events');
        if (stored) {
            return JSON.parse(stored);
        }
        
        // Sample data
        return [
            {
                id: '1',
                name: 'Tech Conference 2024',
                date: '2024-04-15',
                time: '09:00',
                category: 'conference',
                location: 'Convention Center, New York',
                description: 'Annual technology conference featuring keynotes and workshops.',
                capacity: 500,
                price: 299,
                attendees: 342,
                status: 'upcoming'
            },
            {
                id: '2',
                name: 'Product Design Workshop',
                date: '2024-03-20',
                time: '14:00',
                category: 'workshop',
                location: 'Design Studio, San Francisco',
                description: 'Hands-on workshop for product designers.',
                capacity: 50,
                price: 149,
                attendees: 45,
                status: 'upcoming'
            },
            {
                id: '3',
                name: 'Startup Networking Meetup',
                date: '2024-03-10',
                time: '18:00',
                category: 'meetup',
                location: 'WeWork, London',
                description: 'Monthly networking event for startup founders.',
                capacity: 100,
                price: 0,
                attendees: 87,
                status: 'completed'
            },
            {
                id: '4',
                name: 'JavaScript Webinar',
                date: '2024-03-25',
                time: '10:00',
                category: 'webinar',
                location: 'Online',
                description: 'Learn modern JavaScript patterns and best practices.',
                capacity: 1000,
                price: 0,
                attendees: 654,
                status: 'upcoming'
            },
            {
                id: '5',
                name: 'Company Holiday Party',
                date: '2024-12-20',
                time: '19:00',
                category: 'party',
                location: 'Grand Ballroom, Hotel Plaza',
                description: 'Annual holiday celebration for all employees.',
                capacity: 300,
                price: 0,
                attendees: 0,
                status: 'upcoming'
            }
        ];
    }

    saveEvents() {
        try {
            localStorage.setItem('eventflow_events', JSON.stringify(this.events));
        } catch (error) {
            console.warn('Unable to save events', error);
        }
    }

    // View Management
    switchView(viewName) {
        this.currentView = viewName;
        
        // Update nav items
        this.navItems.forEach(item => {
            item.classList.toggle('active', item.dataset.view === viewName);
        });

        // Show/hide views
        Object.keys(this.views).forEach(key => {
            this.views[key].classList.toggle('active', key === viewName);
        });

        // Close sidebar on mobile
        this.sidebar.classList.remove('open');

        // Render view-specific content
        if (viewName === 'dashboard') this.renderDashboard();
        if (viewName === 'events') this.renderEvents();
        if (viewName === 'calendar') this.renderCalendar();
        if (viewName === 'attendees') this.renderAttendees();
        if (viewName === 'analytics') this.renderAnalytics();
    }

    render() {
        this.renderDashboard();
        this.updateStats();
    }

    // Dashboard
    renderDashboard() {
        this.updateStats();
        this.renderRecentEvents();
        this.updateCharts();
    }

    updateStats() {
        const totalEvents = this.events.length;
        const totalAttendees = this.events.reduce((sum, e) => sum + (e.attendees || 0), 0);
        const upcomingEvents = this.events.filter(e => e.status === 'upcoming').length;
        const avgAttendance = totalEvents > 0 ? Math.round(totalAttendees / totalEvents) : 0;

        this.totalEventsEl.textContent = totalEvents;
        this.totalAttendeesEl.textContent = totalAttendees.toLocaleString();
        this.upcomingEventsEl.textContent = upcomingEvents;
        this.avgAttendanceEl.textContent = avgAttendance + '%';
        this.eventCountEl.textContent = totalEvents;
    }

    renderRecentEvents() {
        const tbody = this.recentEventsTable?.querySelector('tbody');
        if (!tbody) return;

        const recentEvents = [...this.events]
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5);

        tbody.innerHTML = recentEvents.map(event => `
            <tr>
                <td>
                    <div class="event-cell">
                        <div class="event-icon">${this.getCategoryIcon(event.category)}</div>
                        <div class="event-info">
                            <h4>${event.name}</h4>
                            <span>${event.location}</span>
                        </div>
                    </div>
                </td>
                <td>${this.formatDate(event.date)}</td>
                <td>${this.capitalize(event.category)}</td>
                <td>${event.attendees || 0}</td>
                <td><span class="status-badge ${event.status}">${this.capitalize(event.status)}</span></td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon-sm" onclick="app.viewEvent('${event.id}')">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                            </svg>
                        </button>
                        <button class="btn-icon-sm" onclick="app.editEvent('${event.id}')">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <path d="M12 2l2 2-8 8H4v-2l8-8z" stroke="currentColor" stroke-width="2"/>
                            </svg>
                        </button>
                        <button class="btn-icon-sm delete" onclick="app.deleteEvent('${event.id}')">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <path d="M3 4h10M5 4v8a2 2 0 002 2h2a2 2 0 002-2V4M7 4V2h2v2" stroke="currentColor" stroke-width="2"/>
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    // Events View
    renderEvents() {
        const categoryFilter = document.getElementById('categoryFilter')?.value;
        const statusFilter = document.getElementById('statusFilter')?.value;

        let filtered = [...this.events];

        if (categoryFilter) {
            filtered = filtered.filter(e => e.category === categoryFilter);
        }

        if (statusFilter) {
            filtered = filtered.filter(e => e.status === statusFilter);
        }

        const emptyState = document.getElementById('eventsEmptyState');
        
        if (filtered.length === 0) {
            this.eventsGrid.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';

        this.eventsGrid.innerHTML = filtered.map(event => {
            const date = new Date(event.date);
            const month = date.toLocaleString('default', { month: 'short' });
            const day = date.getDate();

            return `
                <div class="event-card" onclick="app.viewEvent('${event.id}')">
                    <div class="event-card-header">
                        <div class="event-date-box">
                            <span class="month">${month}</span>
                            <span class="day">${day}</span>
                        </div>
                        <div class="event-card-title">
                            <h3>${event.name}</h3>
                            <span class="category">${this.capitalize(event.category)}</span>
                        </div>
                    </div>
                    <div class="event-card-body">
                        <div class="event-meta">
                            <div class="event-meta-item">
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="2"/>
                                    <path d="M8 4v4l3 3" stroke="currentColor" stroke-width="2"/>
                                </svg>
                                ${event.time}
                            </div>
                            <div class="event-meta-item">
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <path d="M8 14s4-4 4-7a4 4 0 00-8 0c0 3 4 7 4 7z" stroke="currentColor" stroke-width="2"/>
                                    <circle cx="8" cy="7" r="1.5" stroke="currentColor" stroke-width="2"/>
                                </svg>
                                ${event.location}
                            </div>
                        </div>
                        <div class="event-card-footer">
                            <div class="attendee-count">
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <path d="M8 8a3 3 0 100-6 3 3 0 000 6z" stroke="currentColor" stroke-width="2"/>
                                    <path d="M2 14s2-4 6-4 6 4 6 4" stroke="currentColor" stroke-width="2"/>
                                </svg>
                                ${event.attendees || 0} attendees
                            </div>
                            <div class="event-actions" onclick="event.stopPropagation()">
                                <button class="btn-icon-sm" onclick="app.editEvent('${event.id}')">
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                        <path d="M12 2l2 2-8 8H4v-2l8-8z" stroke="currentColor" stroke-width="2"/>
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    filterEvents(query) {
        if (!query) {
            this.renderEvents();
            return;
        }

        const lowerQuery = query.toLowerCase();
        const filtered = this.events.filter(e => 
            e.name.toLowerCase().includes(lowerQuery) ||
            e.location.toLowerCase().includes(lowerQuery) ||
            e.category.toLowerCase().includes(lowerQuery)
        );

        this.eventsGrid.innerHTML = filtered.map(event => {
            const date = new Date(event.date);
            const month = date.toLocaleString('default', { month: 'short' });
            const day = date.getDate();

            return `
                <div class="event-card" onclick="app.viewEvent('${event.id}')">
                    <div class="event-card-header">
                        <div class="event-date-box">
                            <span class="month">${month}</span>
                            <span class="day">${day}</span>
                        </div>
                        <div class="event-card-title">
                            <h3>${event.name}</h3>
                            <span class="category">${this.capitalize(event.category)}</span>
                        </div>
                    </div>
                    <div class="event-card-body">
                        <div class="event-meta">
                            <div class="event-meta-item">
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="2"/>
                                    <path d="M8 4v4l3 3" stroke="currentColor" stroke-width="2"/>
                                </svg>
                                ${event.time}
                            </div>
                            <div class="event-meta-item">
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <path d="M8 14s4-4 4-7a4 4 0 00-8 0c0 3 4 7 4 7z" stroke="currentColor" stroke-width="2"/>
                                    <circle cx="8" cy="7" r="1.5" stroke="currentColor" stroke-width="2"/>
                                </svg>
                                ${event.location}
                            </div>
                        </div>
                        <div class="event-card-footer">
                            <div class="attendee-count">
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <path d="M8 8a3 3 0 100-6 3 3 0 000 6z" stroke="currentColor" stroke-width="2"/>
                                    <path d="M2 14s2-4 6-4 6 4 6 4" stroke="currentColor" stroke-width="2"/>
                                </svg>
                                ${event.attendees || 0} attendees
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    handleGlobalSearch(query) {
        if (query.length > 2) {
            this.switchView('events');
            document.getElementById('eventSearch').value = query;
            this.filterEvents(query);
        }
    }

    // Calendar View
    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        this.calendarMonth.textContent = this.currentDate.toLocaleString('default', { 
            month: 'long', 
            year: 'numeric' 
        });

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();

        let html = `
            <div class="calendar-weekday">Sun</div>
            <div class="calendar-weekday">Mon</div>
            <div class="calendar-weekday">Tue</div>
            <div class="calendar-weekday">Wed</div>
            <div class="calendar-weekday">Thu</div>
            <div class="calendar-weekday">Fri</div>
            <div class="calendar-weekday">Sat</div>
        `;

        // Previous month days
        for (let i = firstDay - 1; i >= 0; i--) {
            html += `<div class="calendar-day other-month"><span class="calendar-day-number">${daysInPrevMonth - i}</span></div>`;
        }

        // Current month days
        const today = new Date();
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayEvents = this.events.filter(e => e.date === dateStr);
            const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;

            html += `
                <div class="calendar-day ${isToday ? 'today' : ''}">
                    <span class="calendar-day-number">${day}</span>
                    <div class="calendar-events">
                        ${dayEvents.slice(0, 3).map(e => `
                            <div class="calendar-event" style="background: ${this.getCategoryColor(e.category)}; color: #fff;">
                                ${e.name.substring(0, 15)}${e.name.length > 15 ? '...' : ''}
                            </div>
                        `).join('')}
                        ${dayEvents.length > 3 ? `<div class="calendar-event" style="background: var(--text-muted); color: #fff;">+${dayEvents.length - 3} more</div>` : ''}
                    </div>
                </div>
            `;
        }

        // Next month days
        const remainingCells = 42 - (firstDay + daysInMonth);
        for (let day = 1; day <= remainingCells; day++) {
            html += `<div class="calendar-day other-month"><span class="calendar-day-number">${day}</span></div>`;
        }

        this.calendarGrid.innerHTML = html;
    }

    changeMonth(delta) {
        this.currentDate.setMonth(this.currentDate.getMonth() + delta);
        this.renderCalendar();
    }

    // Attendees View
    renderAttendees() {
        // Generate mock attendees from events
        const attendees = [];
        const statuses = ['confirmed', 'pending', 'declined'];
        const firstNames = ['John', 'Jane', 'Mike', 'Sarah', 'David', 'Emma', 'Chris', 'Lisa', 'Tom', 'Anna'];
        const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];

        this.events.forEach(event => {
            const count = event.attendees || 0;
            for (let i = 0; i < Math.min(count, 10); i++) {
                const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
                const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
                attendees.push({
                    name: `${firstName} ${lastName}`,
                    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@email.com`,
                    event: event.name,
                    status: statuses[Math.floor(Math.random() * statuses.length)]
                });
            }
        });

        // Update stats
        const confirmed = attendees.filter(a => a.status === 'confirmed').length;
        const pending = attendees.filter(a => a.status === 'pending').length;
        const declined = attendees.filter(a => a.status === 'declined').length;

        document.getElementById('totalAttendees2').textContent = attendees.length;
        document.getElementById('confirmedCount').textContent = confirmed;
        document.getElementById('pendingCount').textContent = pending;
        document.getElementById('declinedCount').textContent = declined;

        // Render list
        this.attendeesList.innerHTML = attendees.map(attendee => `
            <div class="attendee-item">
                <div class="attendee-avatar">${attendee.name.split(' ').map(n => n[0]).join('')}</div>
                <div class="attendee-info">
                    <h4>${attendee.name}</h4>
                    <span>${attendee.event}</span>
                </div>
                <span class="attendee-status ${attendee.status}">${this.capitalize(attendee.status)}</span>
            </div>
        `).join('');
    }

    // Analytics View
    renderAnalytics() {
        this.renderAttendanceChart();
        this.renderCategoryPieChart();
        this.renderRSVPChart();
        this.renderTopEvents();
    }

    renderTopEvents() {
        const topEvents = [...this.events]
            .sort((a, b) => (b.attendees || 0) - (a.attendees || 0))
            .slice(0, 5);

        document.getElementById('topEventsList').innerHTML = topEvents.map((event, index) => `
            <div class="top-event-item">
                <div class="top-event-rank">${index + 1}</div>
                <div class="top-event-info">
                    <h4>${event.name}</h4>
                    <span>${this.capitalize(event.category)}</span>
                </div>
                <span class="top-event-attendees">${event.attendees || 0} attendees</span>
            </div>
        `).join('');
    }

    // Modal Management
    openModal(eventId = null) {
        this.editingEventId = eventId;
        const modalTitle = document.getElementById('modalTitle');
        
        if (eventId) {
            const event = this.events.find(e => e.id === eventId);
            if (event) {
                modalTitle.textContent = 'Edit Event';
                document.getElementById('eventId').value = event.id;
                document.getElementById('eventName').value = event.name;
                document.getElementById('eventDate').value = event.date;
                document.getElementById('eventTime').value = event.time;
                document.getElementById('eventCategory').value = event.category;
                document.getElementById('eventLocation').value = event.location;
                document.getElementById('eventDescription').value = event.description || '';
                document.getElementById('eventCapacity').value = event.capacity || '';
                document.getElementById('eventPrice').value = event.price || '';
            }
        } else {
            modalTitle.textContent = 'Create New Event';
            this.eventForm.reset();
            document.getElementById('eventId').value = '';
        }

        this.eventModal.classList.add('active');
    }

    closeModal() {
        this.eventModal.classList.remove('active');
        this.editingEventId = null;
        this.eventForm.reset();
    }

    viewEvent(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        const content = document.getElementById('eventDetailsContent');
        content.innerHTML = `
            <div class="event-detail-header">
                <div class="event-detail-icon">${this.getCategoryIcon(event.category)}</div>
                <div>
                    <h2>${event.name}</h2>
                    <span class="status-badge ${event.status}">${this.capitalize(event.status)}</span>
                </div>
            </div>
            <div class="event-detail-info">
                <div class="detail-row">
                    <span class="detail-label">Date & Time</span>
                    <span class="detail-value">${this.formatDate(event.date)} at ${event.time}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Category</span>
                    <span class="detail-value">${this.capitalize(event.category)}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Location</span>
                    <span class="detail-value">${event.location}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Capacity</span>
                    <span class="detail-value">${event.attendees || 0} / ${event.capacity || 'Unlimited'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Price</span>
                    <span class="detail-value">${event.price ? '$' + event.price : 'Free'}</span>
                </div>
            </div>
            ${event.description ? `
                <div class="event-detail-description">
                    <h4>Description</h4>
                    <p>${event.description}</p>
                </div>
            ` : ''}
            <div class="modal-footer">
                <button class="btn-secondary" onclick="app.closeDetailsModal()">Close</button>
                <button class="btn-primary" onclick="app.editEvent('${event.id}'); app.closeDetailsModal();">Edit Event</button>
            </div>
        `;

        this.detailsModal.classList.add('active');
    }

    closeDetailsModal() {
        this.detailsModal.classList.remove('active');
    }

    // Form Handling
    handleFormSubmit(e) {
        e.preventDefault();

        const formData = {
            id: this.editingEventId || Date.now().toString(),
            name: document.getElementById('eventName').value,
            date: document.getElementById('eventDate').value,
            time: document.getElementById('eventTime').value,
            category: document.getElementById('eventCategory').value,
            location: document.getElementById('eventLocation').value,
            description: document.getElementById('eventDescription').value,
            capacity: parseInt(document.getElementById('eventCapacity').value) || null,
            price: parseFloat(document.getElementById('eventPrice').value) || 0,
            attendees: 0,
            status: this.getEventStatus(document.getElementById('eventDate').value)
        };

        if (this.editingEventId) {
            const index = this.events.findIndex(e => e.id === this.editingEventId);
            if (index !== -1) {
                formData.attendees = this.events[index].attendees;
                this.events[index] = formData;
                this.showToast('Event updated successfully!', 'success');
            }
        } else {
            this.events.push(formData);
            this.showToast('Event created successfully!', 'success');
        }

        this.saveEvents();
        this.closeModal();
        this.render();
    }

    editEvent(eventId) {
        this.openModal(eventId);
    }

    deleteEvent(eventId) {
        if (confirm('Are you sure you want to delete this event?')) {
            this.events = this.events.filter(e => e.id !== eventId);
            this.saveEvents();
            this.render();
            this.showToast('Event deleted successfully!', 'success');
        }
    }

    // Charts
    initCharts() {
        this.activityChart = document.getElementById('activityChart');
        this.categoryChart = document.getElementById('categoryChart');
        this.attendanceChart = document.getElementById('attendanceChart');
        this.categoryPieChart = document.getElementById('categoryPieChart');
        this.rsvpChart = document.getElementById('rsvpChart');
    }

    updateCharts() {
        this.renderActivityChart();
        this.renderCategoryChart();
    }

    renderActivityChart() {
        const canvas = this.activityChart;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const width = rect.width;
        const height = rect.height;
        const padding = 40;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Sample data
        const data = [30, 45, 35, 50, 40, 60, 55];
        const maxValue = Math.max(...data);
        const barWidth = (width - padding * 2) / data.length * 0.6;
        const gap = (width - padding * 2) / data.length * 0.4;

        // Draw bars
        data.forEach((value, i) => {
            const barHeight = (value / maxValue) * (height - padding * 2);
            const x = padding + i * (barWidth + gap) + gap / 2;
            const y = height - padding - barHeight;

            // Gradient
            const gradient = ctx.createLinearGradient(0, y, 0, height - padding);
            gradient.addColorStop(0, '#6366f1');
            gradient.addColorStop(1, 'rgba(99, 102, 241, 0.2)');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth, barHeight);

            // Bar top
            ctx.fillStyle = '#818cf8';
            ctx.fillRect(x, y, barWidth, 3);
        });

        // Draw labels
        ctx.fillStyle = '#71717a';
        ctx.font = '12px Inter';
        ctx.textAlign = 'center';
        
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        days.forEach((day, i) => {
            const x = padding + i * (barWidth + gap) + gap / 2 + barWidth / 2;
            ctx.fillText(day, x, height - 15);
        });
    }

    renderCategoryChart() {
        const canvas = this.categoryChart;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const radius = Math.min(centerX, centerY) - 20;

        // Category counts
        const categories = {};
        this.events.forEach(e => {
            categories[e.category] = (categories[e.category] || 0) + 1;
        });

        const total = Object.values(categories).reduce((a, b) => a + b, 0);
        const colors = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

        let currentAngle = -Math.PI / 2;

        Object.entries(categories).forEach(([category, count], i) => {
            const sliceAngle = (count / total) * 2 * Math.PI;

            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = colors[i % colors.length];
            ctx.fill();

            currentAngle += sliceAngle;
        });

        // Center hole
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.5, 0, 2 * Math.PI);
        ctx.fillStyle = '#1e1e36';
        ctx.fill();
    }

    renderAttendanceChart() {
        const canvas = this.attendanceChart;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const width = rect.width;
        const height = rect.height;
        const padding = 40;

        ctx.clearRect(0, 0, width, height);

        // Line data
        const data = [25, 40, 30, 50, 45, 65, 60, 70, 55, 80, 75, 85];
        const maxValue = Math.max(...data);

        ctx.beginPath();
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 3;

        data.forEach((value, i) => {
            const x = padding + (i / (data.length - 1)) * (width - padding * 2);
            const y = height - padding - (value / maxValue) * (height - padding * 2);

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();

        // Fill area
        ctx.lineTo(width - padding, height - padding);
        ctx.lineTo(padding, height - padding);
        ctx.closePath();

        const gradient = ctx.createLinearGradient(0, padding, 0, height - padding);
        gradient.addColorStop(0, 'rgba(99, 102, 241, 0.3)');
        gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');
        ctx.fillStyle = gradient;
        ctx.fill();
    }

    renderCategoryPieChart() {
        const canvas = this.categoryPieChart;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const radius = Math.min(centerX, centerY) - 30;

        const categories = {};
        this.events.forEach(e => {
            categories[e.category] = (categories[e.category] || 0) + 1;
        });

        const total = Object.values(categories).reduce((a, b) => a + b, 0) || 1;
        const colors = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

        let currentAngle = -Math.PI / 2;

        Object.entries(categories).forEach(([category, count], i) => {
            const sliceAngle = (count / total) * 2 * Math.PI;

            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = colors[i % colors.length];
            ctx.fill();

            currentAngle += sliceAngle;
        });
    }

    renderRSVPChart() {
        const canvas = this.rsvpChart;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const width = rect.width;
        const height = rect.height;
        const padding = 30;

        ctx.clearRect(0, 0, width, height);

        const data = [
            { label: 'Confirmed', value: 65, color: '#10b981' },
            { label: 'Pending', value: 25, color: '#f59e0b' },
            { label: 'Declined', value: 10, color: '#ef4444' }
        ];

        const barHeight = (height - padding * 2) / data.length * 0.6;
        const gap = (height - padding * 2) / data.length * 0.4;
        const maxValue = 100;

        data.forEach((item, i) => {
            const barWidth = (item.value / maxValue) * (width - padding * 2 - 80);
            const x = padding + 80;
            const y = padding + i * (barHeight + gap);

            // Label
            ctx.fillStyle = '#a1a1aa';
            ctx.font = '12px Inter';
            ctx.textAlign = 'right';
            ctx.fillText(item.label, x - 10, y + barHeight / 2 + 4);

            // Bar
            ctx.fillStyle = item.color;
            ctx.fillRect(x, y, barWidth, barHeight);

            // Value
            ctx.fillStyle = '#fff';
            ctx.textAlign = 'left';
            ctx.fillText(item.value + '%', x + barWidth + 10, y + barHeight / 2 + 4);
        });
    }

    // Utilities
    getEventStatus(dateStr) {
        const eventDate = new Date(dateStr);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (eventDate < today) return 'completed';
        if (eventDate.getTime() === today.getTime()) return 'ongoing';
        return 'upcoming';
    }

    getCategoryIcon(category) {
        const icons = {
            conference: '🎯',
            workshop: '🔧',
            meetup: '👥',
            party: '🎉',
            webinar: '💻'
        };
        return icons[category] || '📅';
    }

    getCategoryColor(category) {
        const colors = {
            conference: '#6366f1',
            workshop: '#8b5cf6',
            meetup: '#10b981',
            party: '#f59e0b',
            webinar: '#3b82f6'
        };
        return colors[category] || '#6366f1';
    }

    formatDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });
    }

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    // Toast notifications
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
        
        toast.innerHTML = `
            <span class="toast-icon">${icon}</span>
            <div class="toast-content">
                <div class="toast-title">${type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Info'}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
        `;

        this.toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(20px)';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
}

// Initialize app
const app = new EventManager();

// Handle window resize for charts
window.addEventListener('resize', () => {
    app.updateCharts();
    if (app.currentView === 'analytics') {
        app.renderAnalytics();
    }
});
