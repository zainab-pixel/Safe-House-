       const AUTH_EMAIL = "user@home.com";
        const AUTH_PASSWORD = "secret123";

        const $ = (sel, root = document) => root.querySelector(sel);
        const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

        const storage = {
            get(key, fallback) {
                try {
                    const v = localStorage.getItem(key);
                    return v ? JSON.parse(v) : fallback;
                }
                catch {
                    return fallback;
                }
            },
            set(key, value) {
                try { localStorage.setItem(key, JSON.stringify(value)); } catch { }
            },
            del(key) {
                try { localStorage.removeItem(key); } catch { }
            }
        };

        function toast(msg, type = "info", timeout = 3000) {
            const wrap = $("#toasts");
            const t = document.createElement("div");
            t.className = `toast ${type}`;
            t.innerHTML = `${type === "success" ? "✅" : type === "danger" ? "⚠️" : type === "emergency" ? "🚨" : "ℹ️"} <span>${msg}</span>`;
            wrap.appendChild(t);
            const rm = () => { t.remove(); };
            setTimeout(rm, timeout);
            t.addEventListener("click", rm);
        }

        /* =========================
           User Management Data
           ========================= */
        const DEFAULT_USERS = [
            {
                id: 1,
                name: "John Doe",
                email: "user@home.com",
                role: "Admin",
                created: "2024-01-15 10:30:00",
                lastLogin: new Date().toISOString(),
                status: "Active",
                permissions: ["view-devices", "control-devices", "view-history", "manage-scenes", "manage-users", "system-settings"],
                passwordChanged: true,
                online: true,
                password: "secret123" // Store the actual password
            },
            {
                id: 2,
                name: "Hamid Zamrour",
                email: "hamidzamrourl8@gmail.com",
                role: "Regular User",
                created: "2024-02-20 14:15:00",
                lastLogin: "2024-03-19 09:30:00",
                status: "Active",
                permissions: ["view-devices", "control-devices", "view-history", "manage-scenes"],
                passwordChanged: true,
                online: true,
                password: "password123"
            },
            {
                id: 3,
                name: "Sarah Johnson",
                email: "sarah.j@example.com",
                role: "Viewer Only",
                created: "2024-03-01 11:20:00",
                lastLogin: "2024-03-18 16:45:00",
                status: "Active",
                permissions: ["view-devices", "view-history"],
                passwordChanged: true,
                online: false,
                password: "password123"
            },
            {
                id: 4,
                name: "Michael Chen",
                email: "michael.c@example.com",
                role: "Regular User",
                created: "2024-03-10 08:45:00",
                lastLogin: "2024-03-20 10:15:00",
                status: "Active",
                permissions: ["view-devices", "control-devices"],
                passwordChanged: false,
                online: true,
                password: "password123"
            }
        ];

        let users = storage.get("smartHomeUsers", DEFAULT_USERS);
        let currentUser = users.find(u => u.email === AUTH_EMAIL) || users[0];

        /* =========================
           Modal Management Functions
           ========================= */
        function openModal(modalId) {
            const modal = $(`#${modalId}`);
            modal.classList.add("open");
            modal.style.display = "flex";
        }

        function closeModal(modalId) {
            const modal = $(`#${modalId}`);
            modal.classList.remove("open");
            setTimeout(() => { modal.style.display = "none"; }, 300);
        }

        function closeAllModals() {
            $$('.modal-overlay').forEach(modal => {
                modal.classList.remove("open");
                setTimeout(() => { modal.style.display = "none"; }, 300);
            });
        }

        /* =========================
           Theme Management
           ========================= */
        const THEME_KEY = "smartHomeTheme";
        const DEFAULT_COLOR_THEME = 'green';
        document.documentElement.setAttribute('data-color-theme', DEFAULT_COLOR_THEME);

        function applyTheme(init = false, newTheme = null) {
            let theme = newTheme || storage.get(THEME_KEY, "light");
            let finalTheme = theme;

            if (theme === "auto") {
                finalTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            }

            document.documentElement.setAttribute("data-theme", finalTheme);

            $$(".theme-btn").forEach(btn => {
                btn.setAttribute("aria-pressed", btn.dataset.themeVal === theme ? "true" : "false");
            });

            if (newTheme) {
                storage.set(THEME_KEY, newTheme);
            }
        }

        /* =========================
           Authentication
           ========================= */
        const authWrapper = $("#auth-wrapper");
        const authForm = $("#auth-form");
        const authError = $("#auth-error");
        const rememberBox = $("#remember-box");
        const rememberInput = $("#remember-input");
        const appRoot = $("#app");
        const welcomeTitle = $("#welcome-title");
        const phoneUsername = $("#phone-username");
        const firstLoginBadge = $("#first-login-badge");

        function updateUserDisplay() {
            welcomeTitle.textContent = `Welcome Back, ${currentUser.name}!`;
            phoneUsername.textContent = `SafeHouse • ${currentUser.name}`;
            
            if (!currentUser.passwordChanged) {
                firstLoginBadge.style.display = "inline-flex";
                setTimeout(() => {
                    openModal("first-login-modal");
                }, 500);
            } else {
                firstLoginBadge.style.display = "none";
            }
            
            // Update user info in modal
            $("#user-full-name").textContent = currentUser.name;
            $("#user-email").textContent = currentUser.email;
            $("#user-role").textContent = currentUser.role;
            $("#user-status").textContent = currentUser.status;
            $("#user-created").textContent = currentUser.created;
            $("#user-last-login").textContent = new Date(currentUser.lastLogin).toLocaleString();
        }

        function showApp() {
                authWrapper.style.display = "none";
                app.style.display = "block";

                initFloorPlan(); // 🔥 AJOUT CRUCIAL
}

        
        function showLogin() { 
            authWrapper.style.display = "block"; 
            appRoot.style.display = "none"; 
        }

        rememberBox.addEventListener("click", () => {
            rememberInput.checked = !rememberInput.checked;
            rememberBox.textContent = rememberInput.checked ? "✔" : "";
        });

        $("#toggle-pwd").addEventListener("click", () => {
            const pwd = $("#auth-password");
            const isPwd = pwd.type === "password";
            pwd.type = isPwd ? "text" : "password";
        });

        /* =========================
           FORGOT PASSWORD - CORRIGÉ
           ========================= */
        $("#forgot-link").addEventListener("click", () => {
            closeAllModals();
            openModal("forgot-password-modal");
            $("#forgot-password-email").value = $("#auth-email").value || "";
        });

        $("#forgot-password-close-btn").addEventListener("click", () => {
            closeModal("forgot-password-modal");
        });

        $("#forgot-password-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const errorElem = $("#forgot-password-error");
            errorElem.style.display = "none";

            const email = $("#forgot-password-email").value.trim();
            
            if (!email || !email.includes("@")) {
                errorElem.textContent = "Please enter a valid email address.";
                errorElem.style.display = "block";
                return;
            }

            // Find user by email
            const user = users.find(u => u.email === email);
            
            if (!user) {
                errorElem.textContent = "No account found with this email address.";
                errorElem.style.display = "block";
                return;
            }

            // Show the password for the user (in real app, you would send an email)
            alert(`Password for ${user.name} (${user.email}):\n\n${user.password}\n\nIn a real application, this password would be sent to the user's email address.`);
            
            // Reset form and close modal
            $("#forgot-password-form").reset();
            closeModal("forgot-password-modal");
            
            toast(`Password recovery email sent to ${email}`, "info", 5000);
        });

        // First login password change
        $("#first-login-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const errorElem = $("#first-login-error");
            errorElem.style.display = "none";

            const currentPass = $("#first-current-password").value.trim();
            const newPass = $("#first-new-password").value.trim();
            const confirmPass = $("#first-confirm-password").value.trim();

            if (currentPass !== currentUser.password) {
                errorElem.textContent = "Current password is incorrect.";
                errorElem.style.display = "block";
                return;
            }

            if (newPass.length < 8) {
                errorElem.textContent = "New password must be at least 8 characters long.";
                errorElem.style.display = "block";
                return;
            }

            if (newPass !== confirmPass) {
                errorElem.textContent = "Passwords do not match.";
                errorElem.style.display = "block";
                return;
            }

            // Update user's password
            currentUser.password = newPass;
            currentUser.passwordChanged = true;
            
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            if (userIndex !== -1) {
                users[userIndex].password = newPass;
                users[userIndex].passwordChanged = true;
                storage.set("smartHomeUsers", users);
            }

            closeModal("first-login-modal");
            firstLoginBadge.style.display = "none";
            toast("Password changed successfully!", "success", 3000);
        });

        // Authentication logic
        const isLogged = storage.get("smartHomeLogged", false) === true;
        if (isLogged) showApp(); else showLogin();

        authForm.addEventListener("submit", (e) => {
            e.preventDefault();
            authError.style.display = "none";
            const email = $("#auth-email").value.trim();
            const pwdInput = $("#auth-password");
            const pwd = pwdInput.value.trim();
            
            // Find user by email
            const user = users.find(u => u.email === email);
            
            if (user && pwd === user.password) {
                currentUser = user;
                if (rememberInput.checked) storage.set("smartHomeLogged", true);
                
                // Update last login time
                currentUser.lastLogin = new Date().toISOString();
                currentUser.online = true;
                const userIndex = users.findIndex(u => u.id === currentUser.id);
                if (userIndex !== -1) {
                    users[userIndex].lastLogin = currentUser.lastLogin;
                    users[userIndex].online = true;
                    storage.set("smartHomeUsers", users);
                }
                
                showApp();
                toast("Login successful!", "success");
                pwdInput.value = "";
            } else {
                authError.style.display = "block";
                pwdInput.value = "";
                pwdInput.focus();
            }
        });

        /* =========================
           User Info Modal
           ========================= */
        $("#user-btn").addEventListener("click", () => {
            openModal("user-info-modal");
            toast("Displaying User Profile...", "info");
        });

        $("#user-info-close-btn").addEventListener("click", () => {
            closeModal("user-info-modal");
        });

        // Create New User functionality
        $("#create-user-btn").addEventListener("click", () => {
            closeModal("user-info-modal");
            setTimeout(() => {
                openModal("create-user-modal");
                // Reset form
                $("#create-user-form").reset();
                $$('.permission-checkbox').forEach(checkbox => {
                    checkbox.classList.remove('checked');
                });
            }, 300);
        });

        $("#create-user-close-btn").addEventListener("click", () => {
            closeModal("create-user-modal");
        });

        // Manage Users functionality
        $("#manage-users-btn").addEventListener("click", () => {
            openModal("manage-users-modal");
            renderUsersList();
            toast("Opening user management...", "info");
        });

        $("#manage-users-close-btn").addEventListener("click", () => {
            closeModal("manage-users-modal");
        });

        // Add User button in manage users modal
        $("#add-user-btn").addEventListener("click", () => {
            closeModal("manage-users-modal");
            setTimeout(() => {
                openModal("create-user-modal");
                // Reset form
                $("#create-user-form").reset();
                $$('.permission-checkbox').forEach(checkbox => {
                    checkbox.classList.remove('checked');
                });
            }, 300);
        });

        /* =========================
           Users List Rendering
           ========================= */
        function renderUsersList() {
            const usersList = $("#users-list");
            usersList.innerHTML = "";
            
            users.forEach(user => {
                const userCard = document.createElement("div");
                userCard.className = "user-card";
                userCard.dataset.userId = user.id;
                
                const isCurrentUser = user.id === currentUser.id;
                
                // Format last login
                let lastLoginText = "Never logged in";
                if (user.lastLogin) {
                    const lastLoginDate = new Date(user.lastLogin);
                    lastLoginText = lastLoginDate.toLocaleDateString() + " " + lastLoginDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                }
                
                userCard.innerHTML = `
                    <div class="user-card-info">
                        <div class="user-card-name">${user.name}</div>
                        <div class="user-card-email">${user.email}</div>
                        <div class="user-card-details">
                            <span class="user-card-badge ${user.role}">
                                ${user.role === 'admin' ? '👑 Admin' : user.role === 'regular' ? '👤 Regular User' : '👁️ Viewer Only'}
                            </span>
                            <span class="user-card-badge ${user.online ? 'online' : 'offline'}">
                                ${user.online ? '● Online' : '○ Offline'}
                            </span>
                            <span class="user-card-badge">
                                📅 Created: ${new Date(user.created).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                    <div class="user-card-actions">
                        <button class="btn edit" data-action="edit" data-user-id="${user.id}" ${isCurrentUser ? 'disabled title="Cannot edit your own account from here"' : ''}>
                            ✏️ Edit
                        </button>
                        <button class="btn delete" data-action="delete" data-user-id="${user.id}" ${isCurrentUser ? 'disabled title="Cannot delete your own account"' : ''}>
                            🗑️ Delete
                        </button>
                    </div>
                `;
                
                usersList.appendChild(userCard);
            });
            
            // Add event listeners for edit and delete buttons
            $$('[data-action="edit"]', usersList).forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const userId = parseInt(e.target.dataset.userId);
                    openEditUserModal(userId);
                });
            });
            
            $$('[data-action="delete"]', usersList).forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const userId = parseInt(e.target.dataset.userId);
                    deleteUser(userId);
                });
            });
        }

        function openEditUserModal(userId) {
            const user = users.find(u => u.id === userId);
            if (!user) return;
            
            $("#edit-user-id").value = user.id;
            $("#edit-user-name").value = user.name;
            $("#edit-user-email").value = user.email;
            $("#edit-user-role").value = user.role;
            
            // Reset checkboxes
            $$('.permission-checkbox').forEach(checkbox => {
                checkbox.classList.remove('checked');
            });
            
            // Set permissions checkboxes
            user.permissions.forEach(permission => {
                const checkbox = $(`.permission-checkbox[data-permission="${permission}"]`);
                if (checkbox) {
                    checkbox.classList.add('checked');
                }
            });
            
            // Disable permissions for admin role
            if (user.role === 'admin') {
                $$('.permission-checkbox').forEach(checkbox => {
                    checkbox.style.opacity = '0.5';
                    checkbox.style.cursor = 'not-allowed';
                });
            } else {
                $$('.permission-checkbox').forEach(checkbox => {
                    checkbox.style.opacity = '1';
                    checkbox.style.cursor = 'pointer';
                });
            }
            
            closeModal("manage-users-modal");
            setTimeout(() => {
                openModal("edit-user-modal");
            }, 300);
        }

        $("#edit-user-close-btn").addEventListener("click", () => {
            closeModal("edit-user-modal");
            setTimeout(() => {
                openModal("manage-users-modal");
            }, 300);
        });

        // Edit user form submission
        $("#edit-user-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const errorElem = $("#edit-user-error");
            errorElem.style.display = "none";

            const userId = parseInt($("#edit-user-id").value);
            const name = $("#edit-user-name").value.trim();
            const email = $("#edit-user-email").value.trim();
            const role = $("#edit-user-role").value;

            if (!name || !email) {
                errorElem.textContent = "Name and email are required.";
                errorElem.style.display = "block";
                return;
            }

            if (!email.includes("@")) {
                errorElem.textContent = "Please enter a valid email address.";
                errorElem.style.display = "block";
                return;
            }

            // Check if email already exists for another user
            const existingUser = users.find(u => u.email === email && u.id !== userId);
            if (existingUser) {
                errorElem.textContent = "A user with this email already exists.";
                errorElem.style.display = "block";
                return;
            }

            // Get selected permissions
            const permissions = [];
            $$('.permission-checkbox').forEach(checkbox => {
                if (checkbox.classList.contains('checked')) {
                    permissions.push(checkbox.dataset.permission);
                }
            });

            // Update user
            const userIndex = users.findIndex(u => u.id === userId);
            if (userIndex !== -1) {
                users[userIndex].name = name;
                users[userIndex].email = email;
                users[userIndex].role = role;
                users[userIndex].permissions = role === 'admin' ? 
                    ["view-devices", "control-devices", "view-history", "manage-scenes", "manage-users", "system-settings"] : 
                    permissions;
                
                storage.set("smartHomeUsers", users);
                
                // If editing current user, update display
                if (userId === currentUser.id) {
                    currentUser = users[userIndex];
                    updateUserDisplay();
                }
            }

            closeModal("edit-user-modal");
            setTimeout(() => {
                openModal("manage-users-modal");
                renderUsersList();
            }, 300);
            toast(`User ${name} updated successfully!`, "success", 3000);
        });

        // Reset password button
        $("#reset-password-btn").addEventListener("click", () => {
            const userId = parseInt($("#edit-user-id").value);
            const user = users.find(u => u.id === userId);
            
            if (user) {
                const newPassword = prompt(`Reset password for ${user.name}\n\nEnter new password (min. 8 characters):`, "newpassword123");
                if (newPassword && newPassword.length >= 8) {
                    user.password = newPassword;
                    user.passwordChanged = false;
                    storage.set("smartHomeUsers", users);
                    toast(`Password reset for ${user.name}. They will need to change it on next login.`, "success", 4000);
                } else if (newPassword !== null) {
                    toast("Password must be at least 8 characters long.", "danger", 3000);
                }
            }
        });

        // Role change handler for permissions
        $("#edit-user-role").addEventListener("change", function() {
            if (this.value === 'admin') {
                $$('.permission-checkbox').forEach(checkbox => {
                    checkbox.classList.add('checked');
                    checkbox.style.opacity = '0.5';
                    checkbox.style.cursor = 'not-allowed';
                });
            } else {
                $$('.permission-checkbox').forEach(checkbox => {
                    checkbox.style.opacity = '1';
                    checkbox.style.cursor = 'pointer';
                });
            }
        });

        function deleteUser(userId) {
            const user = users.find(u => u.id === userId);
            if (!user) return;
            
            if (userId === currentUser.id) {
                toast("You cannot delete your own account.", "danger", 3000);
                return;
            }
            
            if (confirm(`Are you sure you want to delete user "${user.name}" (${user.email})?`)) {
                users = users.filter(u => u.id !== userId);
                storage.set("smartHomeUsers", users);
                renderUsersList();
                toast(`User ${user.name} deleted successfully.`, "success", 3000);
            }
        }

        /* =========================
           CREATE USER FORM - CORRIGÉ
           ========================= */
        $("#create-user-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const errorElem = $("#create-user-error");
            errorElem.style.display = "none";

            const name = $("#new-user-name").value.trim();
            const email = $("#new-user-email").value.trim();
            const password = $("#new-user-password").value.trim();
            const role = $("#new-user-role").value;

            if (!name || !email || !password) {
                errorElem.textContent = "All fields are required.";
                errorElem.style.display = "block";
                return;
            }

            if (password.length < 8) {
                errorElem.textContent = "Password must be at least 8 characters long.";
                errorElem.style.display = "block";
                return;
            }

            if (!email.includes("@")) {
                errorElem.textContent = "Please enter a valid email address.";
                errorElem.style.display = "block";
                return;
            }

            // Check if email already exists
            if (users.some(u => u.email === email)) {
                errorElem.textContent = "A user with this email already exists.";
                errorElem.style.display = "block";
                return;
            }

            // Get selected permissions
            const permissions = [];
            $$('.permission-checkbox').forEach(checkbox => {
                if (checkbox.classList.contains('checked')) {
                    permissions.push(checkbox.dataset.permission);
                }
            });

            // Create new user with the provided password
            const newUser = {
                id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
                name: name,
                email: email,
                role: role,
                created: new Date().toLocaleString(),
                lastLogin: null,
                status: "Active",
                permissions: role === "admin" ? 
                    ["view-devices", "control-devices", "view-history", "manage-scenes", "manage-users", "system-settings"] : 
                    permissions,
                passwordChanged: false,
                online: false,
                password: password // Store the actual password
            };

            users.push(newUser);
            storage.set("smartHomeUsers", users);

            // Reset form
            $("#create-user-form").reset();
            $$('.permission-checkbox').forEach(checkbox => {
                checkbox.classList.remove('checked');
            });

            // Show success and return to appropriate modal
            const fromManageUsers = $(".modal-overlay.open").id === "create-user-modal";
            
            closeModal("create-user-modal");
            
            if (fromManageUsers) {
                setTimeout(() => {
                    openModal("manage-users-modal");
                    renderUsersList();
                }, 300);
            } else {
                setTimeout(() => {
                    openModal("user-info-modal");
                }, 300);
            }
            
            toast(`User ${name} created successfully with the provided password!`, "success", 4000);
        });

        // Permission checkboxes
        $$('.permission-checkbox').forEach(checkbox => {
            checkbox.addEventListener('click', () => {
                // Don't allow changing permissions for admin role in edit mode
                if (checkbox.closest('#edit-user-form') && $("#edit-user-role").value === 'admin') {
                    return;
                }
                checkbox.classList.toggle('checked');
            });
        });

        // Role change handler for create form
        $("#new-user-role").addEventListener("change", function() {
            if (this.value === 'admin') {
                $$('.permission-checkbox').forEach(checkbox => {
                    checkbox.classList.add('checked');
                });
            }
        });

        /* =========================
           SOS Emergency Modal
           ========================= */
        $("#sos-btn").addEventListener("click", () => {
            openModal("sos-modal");
        });

        $("#sos-close-btn").addEventListener("click", () => {
            closeModal("sos-modal");
        });

        $("#call-ambulance-btn").addEventListener("click", () => {
            closeModal("sos-modal");
            toast("🚑 Ambulance called! Emergency services are on their way. Stay calm and follow instructions.", "emergency", 10000);
            
            // Simulate emergency call
            setTimeout(() => {
                const emergencyMsg = "EMERGENCY ALERT: Ambulance dispatched to your location. Estimated arrival: 8 minutes. Please ensure someone is available to guide emergency personnel.";
                toast(emergencyMsg, "emergency", 15000);
            }, 2000);
        });

        $("#call-civil-protection-btn").addEventListener("click", () => {
            closeModal("sos-modal");
            toast("🚒 Civil Protection called! Fire and rescue services are on their way. Evacuate if necessary.", "emergency", 10000);
            
            // Simulate emergency call
            setTimeout(() => {
                const emergencyMsg = "EMERGENCY ALERT: Civil Protection dispatched to your location. Estimated arrival: 6 minutes. Evacuate the area if there is immediate danger.";
                toast(emergencyMsg, "emergency", 15000);
            }, 2000);
        });

        /* =========================
           Settings Modal
           ========================= */
        const settingsModalOverlay = $("#settings-modal-overlay");
        const settingsBtn = $("#settings-btn");
        const modalCloseBtn = $("#modal-close-btn");
        const passwordForm = $("#change-password-form");
        const passwordError = $("#password-error");

        function openSettingsModal() {
            openModal("settings-modal-overlay");
            toast("Opening Settings...", "info");
        }

        function closeSettingsModal() {
            closeModal("settings-modal-overlay");
            passwordError.style.display = "none";
        }

        // Load initial theme
        applyTheme(true);

        settingsBtn?.addEventListener("click", openSettingsModal);
        modalCloseBtn?.addEventListener("click", closeSettingsModal);
        
        settingsModalOverlay?.addEventListener("click", (e) => {
            if (e.target === settingsModalOverlay) {
                closeSettingsModal();
            }
        });

        $$(".theme-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const newTheme = btn.dataset.themeVal;
                applyTheme(false, newTheme);
                toast(`Theme set to ${newTheme.charAt(0).toUpperCase() + newTheme.slice(1)}`, "info", 1500);
            });
        });

        // Change Password Logic
        passwordForm?.addEventListener("submit", (e) => {
            e.preventDefault();
            passwordError.style.display = "none";

            const newPwd = $("#new-password").value.trim();
            const confirmPwd = $("#confirm-password").value.trim();

            if (newPwd.length < 6) {
                passwordError.textContent = "Password must be at least 6 characters long.";
                passwordError.style.display = "block";
                toast("Password change failed.", "danger", 3000);
            } else if (newPwd !== confirmPwd) {
                passwordError.textContent = "Passwords do not match.";
                passwordError.style.display = "block";
                toast("Password change failed.", "danger", 3000);
            } else {
                // Update current user's password
                currentUser.password = newPwd;
                currentUser.passwordChanged = true;
                
                const userIndex = users.findIndex(u => u.id === currentUser.id);
                if (userIndex !== -1) {
                    users[userIndex].password = newPwd;
                    users[userIndex].passwordChanged = true;
                    storage.set("smartHomeUsers", users);
                }
                
                $("#new-password").value = "";
                $("#confirm-password").value = "";
                toast("Password successfully updated!", "success", 4000);
            }
        });

        /* =========================
           Logout
           ========================= */
        $("#logout-btn").addEventListener("click", () => {
            // Mark current user as offline
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            if (userIndex !== -1) {
                users[userIndex].online = false;
                storage.set("smartHomeUsers", users);
            }
            
            storage.del("smartHomeLogged");
            toast("Logged out.", "info");
            showLogin();
            closeAllModals();
        });

        /* =========================
           Views & Persistent States
           ========================= */
        const state = storage.get("smartHomeState", {});

        function getState(id, fallback) {
            return (id in state) ? state[id] : fallback;
        }
        function setState(id, value) {
            state[id] = value;
            storage.set("smartHomeState", state);
        }

        const views = {
            lights: [
                { id: "living-light", label: "Living Room Lights", sub: "Intensity 80 %", type: "toggle", defaultOn: true },
                { id: "kitchen-light", label: "Kitchen Lights", sub: "Intensity 60 %", type: "toggle", defaultOn: true },
                { id: "garden-light", label: "Outdoor Lighting", sub: "Sunset Schedule", type: "toggle", defaultOn: false },
            ],
            climate: [
                { id: "temp", label: "Main Thermostat", sub: "Current setting: {{value}} °C", type: "slider", min: 16, max: 28, value: 21 },
                { id: "eco-mode", label: "Eco Mode", sub: "Automatic night reduction", type: "toggle", defaultOn: true },
            ],
            gas: [
                { id: "co-sensor", label: "Carbon Monoxide (CO) Sensor", sub: "Status: Normal", type: "toggle", defaultOn: true },
                { id: "methane-sensor", label: "Methane Sensor (Kitchen)", sub: "Status: Normal", type: "toggle", defaultOn: true },
                { id: "gas-auto-shutoff", label: "Automatic Gas Shutoff", sub: "Activates on high level", type: "toggle", defaultOn: true },
            ],
            garage: [
                { id: "garage-door", label: "Home Door", sub: "Tap to open/close", type: "toggle", defaultOn: false },
            ],
            movement: [
                { id: "motion-living", label: "Living Room Motion Sensor", sub: "Active, sensitivity high", type: "toggle", defaultOn: true },
                { id: "motion-outdoor", label: "Outdoor Area Sensor", sub: "Alerts on large movement", type: "toggle", defaultOn: true },
                { id: "door-vibration", label: "Door Vibration Sensor", sub: "Off when home", type: "toggle", defaultOn: false },
                { id: "sensitivity", label: "System Sensitivity", sub: "Set to {{value}}", type: "slider", min: 1, max: 10, value: 7 },
            ],
        };

        const phoneList = $("#phone-list");
        const phoneSearch = $("#phone-search");
        let currentView = "lights";
        const scheduledTimers = [];
        let energyMeterInterval = null;

        function createCard(item) {
            const card = document.createElement("div");
            card.className = "phone-card";
            card.tabIndex = 0;

            const main = document.createElement("div");
            main.className = "phone-card-main";

            const valueForSub = (item.type === "slider") ? getState(item.id, item.value) : null;
            const subText = item.sub ? item.sub.replace("{{value}}", valueForSub ?? "") : "";

            const label = document.createElement("div");
            label.className = "phone-card-label";
            label.textContent = item.label;

            const sub = document.createElement("div");
            sub.className = "phone-card-sub";
            sub.innerHTML = subText;

            main.appendChild(label);
            main.appendChild(sub);

            const right = document.createElement("div");

            if (item.type === "toggle") {
                const initial = getState(item.id, item.defaultOn === true);
                const toggle = document.createElement("button");
                toggle.type = "button";
                toggle.className = "toggle";
                toggle.setAttribute("data-on", String(initial));
                toggle.setAttribute("role", "switch");
                toggle.setAttribute("aria-checked", String(initial));
                toggle.setAttribute("aria-label", item.label);
                toggle.innerHTML = `<span class="toggle-circle"></span>`;
                const setToggle = (on) => {
                    toggle.setAttribute("data-on", String(on));
                    toggle.setAttribute("aria-checked", String(on));
                    setState(item.id, on);
                };
                toggle.addEventListener("click", () => setToggle(!(toggle.getAttribute("data-on") === "true")));
                toggle.addEventListener("keydown", (e) => {
                    if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle.click(); }
                });
                right.appendChild(toggle);
            }

            if (item.type === "slider") {
                const slider = document.createElement("input");
                slider.type = "range";
                slider.className = "slider";
                slider.min = item.min;
                slider.max = item.max;
                slider.value = getState(item.id, item.value);
                slider.setAttribute("aria-label", item.label);
                slider.addEventListener("input", () => {
                    sub.innerHTML = item.sub.replace("{{value}}", slider.value);
                });
                slider.addEventListener("change", () => {
                    setState(item.id, Number(slider.value));
                    toast(`${item.label}: ${slider.value}`, "info", 1500);
                });
                right.style.minWidth = "90px";
                right.appendChild(slider);
                sub.innerHTML = item.sub.replace("{{value}}", slider.value);
            }

            if (item.type === "button") {
                const btn = document.createElement("button");
                btn.type = "button"; btn.className = "inline-btn";
                btn.textContent = item.buttonLabel;
                btn.addEventListener("click", () => triggerScenario(item.label));
                right.appendChild(btn);

                const plan = document.createElement("button");
                plan.type = "button"; plan.className = "link-btn";
                plan.textContent = "⏱ Schedule";
                plan.addEventListener("click", () => scheduleScenario(item.label));
                right.appendChild(plan);
            }

            if (item.type === "meter") {
                const meter = document.createElement("div");
                meter.className = "meter";
                const bar = document.createElement("div");
                bar.className = "meter-bar";
                meter.appendChild(bar);
                right.style.minWidth = "130px";
                right.appendChild(meter);

                const setVal = (v) => {
                    const val = Math.max(0, Math.min(100, v));
                    bar.style.width = val + "%";
                    sub.textContent = `Load: ${val.toFixed(0)}%`;
                    setState(item.id, val);
                };
                setVal(getState(item.id, item.value));

                if (energyMeterInterval) clearInterval(energyMeterInterval);
                let dir = 1;
                energyMeterInterval = setInterval(() => {
                    let cur = getState(item.id, item.value);
                    cur += dir * (Math.random() * 2);
                    if (cur > 85) dir = -1;
                    if (cur < 15) dir = 1;
                    setVal(cur);
                }, 2500);
            }

            card.appendChild(main);
            card.appendChild(right);

            card.dataset.search = (item.label + " " + (sub.textContent || sub.innerText)).toLowerCase();
            return card;
        }

        function renderView(viewKey) {
            currentView = viewKey;
            if (energyMeterInterval) {
                clearInterval(energyMeterInterval);
                energyMeterInterval = null;
            }

            const items = views[viewKey] || [];
            phoneList.innerHTML = "";
            items.forEach(item => phoneList.appendChild(createCard(item)));
            applySearchFilter();
        }

        function applySearchFilter() {
            const q = phoneSearch.value.trim().toLowerCase();
            $$(".phone-card", phoneList).forEach(card => {
                card.style.display = q && !card.dataset.search.includes(q) ? "none" : "";
            });
        }

        phoneSearch.addEventListener("input", applySearchFilter);

        function triggerScenario(label) {
            if (label.includes("Good Night")) {
                setState("living-light", false);
                setState("kitchen-light", false);
                setState("co-sensor", true);
                toast("“Good Night” Scene executed: lights off, gas detection active.", "success", 4000);
            } else if (label.includes("Vacation")) {
                setState("notification", true);
                setState("co-sensor", true);
                toast("“Vacation” Scene: presence simulation and enhanced security.", "success", 4000);
            } else {
                toast(`"${label}" Scene triggered ✅`, "success");
            }
            renderView(currentView);
        }

        function scheduleScenario(label) {
            const minutes = prompt("In how many minutes should this scene be executed?", "2");
            if (!minutes) return;
            const m = Number(minutes);
            if (Number.isNaN(m) || m <= 0) {
                toast("Invalid value.", "danger");
                return;
            }
            const when = new Date(Date.now() + m * 60 * 1000);
            toast(`"${label}" scheduled for ${when.toLocaleTimeString()}`, "info", 5000);
            const t = setTimeout(() => {
                triggerScenario(label);
                const idx = scheduledTimers.findIndex(x => x.t === t);
                if (idx >= 0) scheduledTimers.splice(idx, 1);
            }, m * 60 * 1000);
            scheduledTimers.push({ label, when, t });
        }

        /* Bubble navigation */
        renderView("lights");

        $$(".bubble-card").forEach(btn => {
            btn.addEventListener("click", () => {
                const target = btn.getAttribute("data-target");
                renderView(target);
                $$(".bubble-card").forEach(b => b.setAttribute("aria-pressed", "false"));
                btn.setAttribute("aria-pressed", "true");
            });
            btn.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    btn.click();
                }
            });
        });

        /* Keyboard shortcut: Ctrl/Cmd + K -> focus search */
        window.addEventListener("keydown", (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                phoneSearch.focus();
            }
        });

        /* Click on card = toggle if available */
        document.addEventListener("click", (e) => {
            const card = e.target.closest(".phone-card");
            if (!card) return;
            const toggle = card.querySelector(".toggle");
            if (toggle && (e.target === card || e.target.closest(".phone-card-main"))) {
                toggle.click();
            }
        });

        // Initialize user data
        if (isLogged) {
            updateUserDisplay();
        }
        
    function initFloorPlan() {
  initLights();
  initDoors();
}
