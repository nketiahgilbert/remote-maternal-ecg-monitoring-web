// Function to initialize default admin user if not exists
function initializeUsers() {
    let users = JSON.parse(localStorage.getItem('users')) || {};

    // Ensure the 'admin' user is always correctly set up with specific email and phone
    if (!users['admin']) {
        users['admin'] = {
            password: 'admin123',
            role: 'admin',
            mfaEnabled: true,
            email: 'nketiahgilbert43@gmail.com', // Specific email for admin
            phone: '0550978866' // Specific phone for admin
        };
    } else {
        // If 'admin' user already exists, ensure its email and phone are correct
        users['admin'].email = 'nketiahgilbert43@gmail.com';
        users['admin'].phone = '0550978866';
    }

    // Ensure all other existing users (if any) have a dummy email and phone
    for (const username in users) {
        if (!users[username].email) {
            users[username].email = `${username}@example.com`;
        }
        if (!users[username].phone) {
            users[username].phone = `055${Math.floor(10000000 + Math.random() * 90000000)}`; // Generate a dummy phone number
        }
    }
    localStorage.setItem('users', JSON.stringify(users));
}

document.addEventListener('DOMContentLoaded', () => {
    initializeUsers(); // Ensure admin user and contact details exist on load

    // --- Authentication State Management ---
    const loggedInUser = localStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser');
    const isAuthenticated = !!loggedInUser;
    const currentPagePath = window.location.pathname.split('/').pop(); // Get current page filename

    // Redirect if not authenticated (check both storage types)
    // IMPORTANT: This check must run on ALL pages that require authentication, except index.html
    if (!isAuthenticated && currentPagePath !== 'index.html') {
        window.location.href = 'index.html';
        return; // Stop further execution for non-login pages if not authenticated
    }

    // --- Logout button listener (common across all protected pages) ---
    const logoutButton = document.getElementById('logoutButton');
    if (logoutButton) {
        logoutButton.addEventListener('click', (e) => {
            e.preventDefault();
            // Clear all authentication states
            localStorage.removeItem('loggedInUser');
            sessionStorage.removeItem('loggedInUser');
            // Remove old flags if they still exist for any reason
            localStorage.removeItem('isAuthenticated');
            sessionStorage.removeItem('isAuthenticated');
            window.location.href = 'index.html'; // Redirect to login page
        });
    }


    // --- Login Page Logic (index.html) ---
    if (currentPagePath === 'index.html') {
        const loginForm = document.getElementById('loginForm');
        const mfaModal = document.getElementById('mfaModal');
        const mfaCodeInput = document.getElementById('mfaCode');
        const verifyMfaButton = document.getElementById('verifyMfaButton');
        const mfaMessage = document.getElementById('mfaMessage');
        const biometricModal = document.getElementById('biometricModal');
        const biometricModalTitle = document.getElementById('biometricModalTitle');
        const biometricModalText = document.getElementById('biometricModalText');
        const biometricIcon = document.getElementById('biometricIcon');
        const biometricScanner = document.querySelector('.biometric-scanner');
        const biometricMessage = document.getElementById('biometricMessage');
        const cancelBiometricButton = document.getElementById('cancelBiometric');
        const fingerprintLoginButton = document.getElementById('fingerprintLogin');
        const faceLoginButton = document.getElementById('faceLogin');

        // Forgot Password Elements
        const forgotPasswordLink = document.getElementById('forgotPasswordLink');
        const forgotPasswordRequestModal = document.getElementById('forgotPasswordRequestModal');
        const resetMethodRadios = document.querySelectorAll('input[name="resetMethod"]');
        const forgotUsernameGroup = document.getElementById('forgotUsernameGroup');
        const forgotUsernameInput = document.getElementById('forgotUsername');
        const forgotPhoneGroup = document.getElementById('forgotPhoneGroup');
        const forgotPhoneInput = document.getElementById('forgotPhone');
        const sendResetLinkButton = document.getElementById('sendResetLinkButton');
        const forgotPasswordMessage = document.getElementById('forgotPasswordMessage');
        const cancelForgotPasswordRequest = document.getElementById('cancelForgotPasswordRequest');

        const resetPasswordModal = document.getElementById('resetPasswordModal');
        const resetModalInstruction = document.getElementById('resetModalInstruction');
        const resetCodeGroup = document.getElementById('resetCodeGroup');
        const resetCodeInput = document.getElementById('resetCode');
        const newPasswordResetInput = document.getElementById('newPasswordReset');
        const confirmNewPasswordResetInput = document.getElementById('confirmNewPasswordReset');
        const submitResetPasswordButton = document.getElementById('submitResetPasswordButton');
        const resetPasswordMessage = document.getElementById('resetPasswordMessage');
        const cancelResetPassword = document.getElementById('cancelResetPassword');

        // Variables for password reset flow
        let userForPasswordReset = null;
        const SIMULATED_EMAIL_RESET_TOKEN = 'your-unique-email-token-123'; // Hardcoded for demo
        const SIMULATED_SMS_RESET_CODE = '543210'; // Hardcoded 6-digit code for demo

        // If already logged in, redirect to admin page
        if (isAuthenticated) {
            window.location.href = 'admin.html';
            return;
        }

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const rememberMe = document.getElementById('rememberMe').checked;
            const loginMessage = document.getElementById('loginMessage');

            let users = JSON.parse(localStorage.getItem('users')) || {};
            let currentUserData = users[username];

            if (currentUserData && currentUserData.password === password) {
                if (currentUserData.mfaEnabled) {
                    console.log(`Simulating MFA code sent to ${username}. (Demo Code: 123456)`);
                    localStorage.setItem('pendingMfaUser', username);
                    localStorage.setItem('rememberMeStatus', rememberMe);
                    mfaModal.classList.remove('hidden');
                    mfaCodeInput.value = '';
                    mfaMessage.textContent = '';
                } else {
                    completeLogin(username, rememberMe);
                }
            } else {
                loginMessage.textContent = 'Invalid username or password.';
                loginMessage.style.color = '#dc3545';
            }
        });

        if (verifyMfaButton) {
            verifyMfaButton.addEventListener('click', () => {
                const enteredCode = mfaCodeInput.value;
                const pendingUser = localStorage.getItem('pendingMfaUser');
                const rememberMeStatus = localStorage.getItem('rememberMeStatus') === 'true';

                if (enteredCode === '123456') {
                    mfaModal.classList.add('hidden');
                    localStorage.removeItem('pendingMfaUser');
                    localStorage.removeItem('rememberMeStatus');
                    completeLogin(pendingUser, rememberMeStatus);
                } else {
                    mfaMessage.textContent = 'Invalid MFA code. Please try again.';
                    mfaMessage.style.color = '#dc3545';
                }
            });
        }

        if (fingerprintLoginButton) {
            fingerprintLoginButton.addEventListener('click', () => showBiometricModal('Fingerprint ID', 'fas fa-fingerprint', 'Please place your finger on the sensor.'));
        }
        if (faceLoginButton) {
            faceLoginButton.addEventListener('click', () => showBiometricModal('Face ID', 'fas fa-face-id', 'Please look directly at the camera.'));
        }

        if (cancelBiometricButton) {
            cancelBiometricButton.addEventListener('click', () => {
                biometricModal.classList.add('hidden');
                biometricScanner.classList.remove('active');
                biometricMessage.textContent = '';
            });
        }

        function showBiometricModal(title, iconClass, text) {
            biometricModalTitle.textContent = title;
            biometricModalText.textContent = text;
            biometricIcon.className = '';
            biometricIcon.classList.add(iconClass, 'biometric-icon-large');
            biometricModal.classList.remove('hidden');
            biometricScanner.classList.add('active');

            biometricMessage.textContent = 'Scanning...';
            biometricMessage.style.color = '#007bff';

            setTimeout(() => {
                const scanSuccess = Math.random() > 0.3;
                if (scanSuccess) {
                    biometricMessage.textContent = 'Biometric scan successful!';
                    biometricMessage.style.color = '#28a745';
                    setTimeout(() => {
                        biometricModal.classList.add('hidden');
                        biometricScanner.classList.remove('active');
                        completeLogin('admin', true);
                    }, 1000);
                } else {
                    biometricMessage.textContent = 'Biometric scan failed. Please try again.';
                    biometricMessage.style.color = '#dc3545';
                    biometricScanner.classList.remove('active');
                }
            }, 3000);
        }

        if (forgotPasswordLink) {
            forgotPasswordLink.addEventListener('click', (e) => {
                e.preventDefault();
                forgotPasswordRequestModal.classList.remove('hidden');
                forgotUsernameInput.value = '';
                forgotPhoneInput.value = '';
                forgotPasswordMessage.textContent = '';
                forgotUsernameGroup.classList.remove('hidden');
                forgotPhoneGroup.classList.add('hidden');
                document.querySelector('input[name="resetMethod"][value="email"]').checked = true;
            });
        }

        resetMethodRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                if (radio.value === 'email') {
                    forgotUsernameGroup.classList.remove('hidden');
                    forgotPhoneGroup.classList.add('hidden');
                    forgotPhoneInput.removeAttribute('required');
                    forgotUsernameInput.setAttribute('required', 'true');
                } else {
                    forgotUsernameGroup.classList.add('hidden');
                    forgotPhoneGroup.classList.remove('hidden');
                    forgotUsernameInput.removeAttribute('required');
                    forgotPhoneInput.setAttribute('required', 'true');
                }
                forgotPasswordMessage.textContent = '';
            });
        });


        if (sendResetLinkButton) {
            sendResetLinkButton.addEventListener('click', () => {
                const selectedMethod = document.querySelector('input[name="resetMethod"]:checked').value;
                let users = JSON.parse(localStorage.getItem('users')) || {};
                let userFound = false;
                let userContact = '';
                let targetUser = null;

                if (selectedMethod === 'email') {
                    const username = forgotUsernameInput.value.trim();
                    if (username) {
                        targetUser = users[username];
                        if (targetUser && targetUser.email) {
                            userForPasswordReset = username;
                            userContact = targetUser.email;
                            userFound = true;
                            forgotPasswordMessage.innerHTML = `
                                <p style="color: #28a745; font-weight: bold;">
                                    A password reset link has been simulated to: <br>
                                    <span style="font-size: 1.1em; color: #0056b3;">${userContact}</span>
                                </p>
                                <p style="margin-top: 10px; font-size: 0.9em;">
                                    (This is a simulation. Imagine clicking the link to proceed.)
                                </p>
                            `;
                            console.log(`SIMULATED: Reset link for ${username} sent to ${userContact}.`);
                        }
                    }
                } else {
                    const phone = forgotPhoneInput.value.trim();
                    for (const usernameKey in users) {
                        if (users[usernameKey].phone === phone) {
                            targetUser = users[usernameKey];
                            userForPasswordReset = usernameKey;
                            userContact = targetUser.phone;
                            userFound = true;
                            forgotPasswordMessage.innerHTML = `
                                <p style="color: #28a745; font-weight: bold;">
                                    A 6-digit reset code has been simulated to your phone: <br>
                                    <span style="font-size: 1.1em; color: #0056b3;">${userContact}</span>
                                </p>
                                <p style="margin-top: 10px; font-size: 0.9em;">
                                    (This is a simulation. The code is: <strong style="color: #dc3545;">${SIMULATED_SMS_RESET_CODE}</strong>)
                                </p>
                            `;
                            console.log(`SIMULATED: Reset code for ${usernameKey} sent to ${userContact}. Code: ${SIMULATED_SMS_RESET_CODE}`);
                            break;
                        }
                    }
                }

                if (userFound) {
                    forgotPasswordMessage.style.color = '#28a745';
                    setTimeout(() => {
                        forgotPasswordRequestModal.classList.add('hidden');
                        resetPasswordModal.classList.remove('hidden');
                        resetCodeInput.value = '';
                        newPasswordResetInput.value = '';
                        confirmNewPasswordResetInput.value = '';
                        resetPasswordMessage.textContent = '';

                        if (selectedMethod === 'email') {
                            resetModalInstruction.textContent = 'Imagine clicking the link in your email. Now, enter your new password.';
                            resetCodeGroup.classList.add('hidden');
                            resetCodeInput.removeAttribute('required');
                        } else {
                            resetModalInstruction.textContent = 'Enter the 6-digit code from SMS and your new password.';
                            resetCodeGroup.classList.remove('hidden');
                            resetCodeInput.setAttribute('required', 'true');
                        }
                    }, 5000);
                } else {
                    forgotPasswordMessage.textContent = 'User not found or contact information missing.';
                    forgotPasswordMessage.style.color = '#dc3545';
                }
            });
        }

        if (cancelForgotPasswordRequest) {
            cancelForgotPasswordRequest.addEventListener('click', () => {
                forgotPasswordRequestModal.classList.add('hidden');
                forgotUsernameInput.value = '';
                forgotPhoneInput.value = '';
                forgotPasswordMessage.textContent = '';
            });
        }

        if (submitResetPasswordButton) {
            submitResetPasswordButton.addEventListener('click', () => {
                const enteredCode = resetCodeInput.value.trim();
                const newPassword = newPasswordResetInput.value;
                const confirmNewPassword = confirmNewPasswordResetInput.value;

                let users = JSON.parse(localStorage.getItem('users')) || {};

                const isCodeRequired = !resetCodeGroup.classList.contains('hidden');
                const isCodeValid = !isCodeRequired || (enteredCode === SIMULATED_SMS_RESET_CODE);

                if (isCodeValid && userForPasswordReset && users[userForPasswordReset]) {
                    if (newPassword && newPassword === confirmNewPassword && newPassword.length >= 6) {
                        users[userForPasswordReset].password = newPassword;
                        localStorage.setItem('users', JSON.stringify(users));
                        resetPasswordMessage.textContent = 'Password reset successfully! You can now log in with your new password.';
                        resetPasswordMessage.style.color = '#28a745';
                        userForPasswordReset = null;
                        setTimeout(() => {
                            resetPasswordModal.classList.add('hidden');
                        }, 2000);
                    } else if (newPassword !== confirmNewPassword) {
                        resetPasswordMessage.textContent = 'New passwords do not match.';
                        resetPasswordMessage.style.color = '#dc3545';
                    } else if (newPassword.length < 6) {
                        resetPasswordMessage.textContent = 'New password must be at least 6 characters long.';
                        resetPasswordMessage.style.color = '#dc3545';
                    }
                    else {
                        resetPasswordMessage.textContent = 'Please enter a valid new password.';
                        resetPasswordMessage.style.color = '#dc3545';
                    }
                } else {
                    resetPasswordMessage.textContent = 'Invalid reset code or user. Please try again.';
                    resetPasswordMessage.style.color = '#dc3545';
                }
            });
        }

        if (cancelResetPassword) {
            cancelResetPassword.addEventListener('click', () => {
                resetPasswordModal.classList.add('hidden');
                resetCodeInput.value = '';
                newPasswordResetInput.value = '';
                confirmNewPasswordResetInput.value = '';
                resetPasswordMessage.textContent = '';
                userForPasswordReset = null;
            });
        }
    }

    function completeLogin(username, rememberMe) {
        if (rememberMe) {
            localStorage.setItem('loggedInUser', username);
            localStorage.setItem('isAuthenticated', 'true');
        } else {
            sessionStorage.setItem('loggedInUser', username);
            sessionStorage.setItem('isAuthenticated', 'true');
        }
        window.location.href = 'admin.html';
    }


    // --- Admin Dashboard Logic (admin.html) ---
    if (currentPagePath === 'admin.html') {
        const changePasswordForm = document.getElementById('changePasswordForm');
        const passwordChangeMessage = document.getElementById('passwordChangeMessage');

        if (changePasswordForm) {
            changePasswordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const oldPassword = document.getElementById('oldPassword').value;
                const newPassword = document.getElementById('newPassword').value;
                const confirmNewPassword = document.getElementById('confirmNewPassword').value;

                let users = JSON.parse(localStorage.getItem('users'));
                const currentUser = localStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser');

                if (users[currentUser].password === oldPassword) {
                    if (newPassword === confirmNewPassword && newPassword !== '' && newPassword.length >= 6) {
                        users[currentUser].password = newPassword;
                        localStorage.setItem('users', JSON.stringify(users));
                        passwordChangeMessage.textContent = 'Password changed successfully!';
                        passwordChangeMessage.style.color = '#28a745';
                        changePasswordForm.reset();
                    } else if (newPassword !== confirmNewPassword) {
                        passwordChangeMessage.textContent = 'New passwords do not match.';
                        passwordChangeMessage.style.color = '#dc3545';
                    } else if (newPassword.length < 6) {
                        passwordChangeMessage.textContent = 'New password must be at least 6 characters long.';
                        passwordChangeMessage.style.color = '#dc3545';
                    } else {
                        passwordChangeMessage.textContent = 'Please enter a valid new password.';
                        passwordChangeMessage.style.color = '#dc3545';
                    }
                } else {
                    passwordChangeMessage.textContent = 'Incorrect old password.';
                    passwordChangeMessage.style.color = '#dc3545';
                }
            });
        }

        const notificationList = document.getElementById('notificationList');
        if (notificationList) {
            let notifications = JSON.parse(localStorage.getItem('notifications')) || [];
            renderNotifications(notifications, notificationList);

            setInterval(() => {
                const newRecordingNotif = `<i class="fas fa-heartbeat"></i> New ECG recording from Patient ID: P${Math.floor(Math.random() * 1000) + 1} on ${new Date().toLocaleDateString()}!`;
                const newMessageNotif = `<i class="fas fa-comment-alt"></i> New message from ${Math.random() > 0.5 ? 'Nurse' : 'Patient'} ${String.fromCharCode(65 + Math.floor(Math.random() * 5))}.`;

                const newNotification = Math.random() > 0.5 ? newRecordingNotif : newMessageNotif;

                notifications.unshift(newNotification);
                notifications = notifications.slice(0, 10);
                localStorage.setItem('notifications', JSON.stringify(notifications));
                renderNotifications(notifications, notificationList);
            }, 15000);
        }

        function renderNotifications(notifications, container) {
            container.innerHTML = '';
            if (notifications.length === 0) {
                container.innerHTML = '<li><i class="fas fa-info-circle"></i> No new notifications.</li>';
                return;
            }
            notifications.slice(0, 5).forEach(note => {
                const li = document.createElement('li');
                li.innerHTML = note;
                container.appendChild(li);
            });
        }
    }


    // --- Recordings Page Logic (dashboard.html) ---
    if (currentPagePath === 'dashboard.html') {
        const recordingsListDiv = document.getElementById('recordingsList');
        if (recordingsListDiv) {
            let recordings = JSON.parse(localStorage.getItem('ecgRecordings')) || [];

            if (recordings.length === 0) {
                recordings = [
                    { id: 'P001', date: '2025-07-22', time: '10:30', status: 'Manual Entry', data: getSimulatedECGData('P001') },
                    { id: 'P002', date: '2025-07-21', time: '09:00', status: 'Reviewed', data: getSimulatedECGData('P002') },
                    { id: 'P003', date: '2025-07-20', time: '11:45', status: 'Device Upload', data: getSimulatedECGData('P003') }
                ];
                localStorage.setItem('ecgRecordings', JSON.stringify(recordings));
            }
            renderRecordings(recordings, recordingsListDiv);
        }

        function renderRecordings(recordings, container) {
            container.innerHTML = '';
            if (recordings.length === 0) {
                container.innerHTML = '<p style="text-align: center; color: #666;">No ECG recordings found. Add a new one!</p>';
                return;
            }
            recordings.forEach(rec => {
                const div = document.createElement('div');
                div.className = 'recording-item';
                div.innerHTML = `
                    <h4>Patient ID: ${rec.id}</h4>
                    <p>Date: ${rec.date}</p>
                    <p>Time: ${rec.time}</p>
                    <p>Status: <span class="status-${rec.status.toLowerCase().replace(/\s/g, '-')}">${rec.status}</span></p>
                    <button class="secondary-button" data-patient-id="${rec.id}">View Details</button>
                `;
                container.appendChild(div);
            });

            container.querySelectorAll('.recording-item button').forEach(button => {
                button.addEventListener('click', (e) => {
                    const patientId = e.target.dataset.patientId;
                    window.viewRecordingDetails(patientId);
                });
            });
        }

        window.viewRecordingDetails = (patientId) => {
            localStorage.setItem('selectedPatientForAnalysis', patientId);
            window.location.href = 'analyze.html';
        };
    }


    // --- Analysis Page Logic (analyze.html) ---
    if (currentPagePath === 'analyze.html') {
        const loadECGDataButton = document.getElementById('loadECGData');
        const patientSelect = document.getElementById('patientSelect');
        const maternalEcgChartCanvas = document.getElementById('maternalEcgChart');
        const fetalEcgChartCanvas = document.getElementById('fetalEcgChart');
        const maternalHRDisplay = document.getElementById('maternalHR');
        const fetalHRDisplay = document.getElementById('fetalHR');
        const interpretationText = document.getElementById('interpretationText');

        let maternalChart;
        let fetalChart;

        if (patientSelect) {
            let recordings = JSON.parse(localStorage.getItem('ecgRecordings')) || [];
            recordings.sort((a, b) => {
                const dateA = new Date(`${a.date}T${a.time}`);
                const dateB = new Date(`${b.date}T${b.time}`);
                return dateB - dateA;
            });

            recordings.forEach(rec => {
                const option = document.createElement('option');
                option.value = rec.id;
                option.textContent = `Patient ${rec.id} (${rec.date} ${rec.time})`;
                patientSelect.appendChild(option);
            });

            const preSelectedPatient = localStorage.getItem('selectedPatientForAnalysis');
            if (preSelectedPatient) {
                patientSelect.value = preSelectedPatient;
                localStorage.removeItem('selectedPatientForAnalysis');
                loadPatientECGData(preSelectedPatient);
            } else if (recordings.length > 0) {
                patientSelect.value = recordings[0].id;
                loadPatientECGData(recordings[0].id);
            } else {
                interpretationText.textContent = 'No data available. Add recordings first.';
                if (maternalEcgChartCanvas) {
                    const ctx = maternalEcgChartCanvas.getContext('2d');
                    ctx.clearRect(0, 0, maternalEcgChartCanvas.width, maternalEcgChartCanvas.height);
                }
                if (fetalEcgChartCanvas) {
                    const ctx = fetalEcgChartCanvas.getContext('2d');
                    ctx.clearRect(0, 0, fetalEcgChartCanvas.width, fetalEcgChartCanvas.height);
                }
                maternalHRDisplay.textContent = '--';
                fetalHRDisplay.textContent = '--';
            }
        }


        if (loadECGDataButton) {
            loadECGDataButton.addEventListener('click', () => {
                const selectedPatient = patientSelect.value;
                loadPatientECGData(selectedPatient);
            });
        }

        function loadPatientECGData(patientId) {
            let recordings = JSON.parse(localStorage.getItem('ecgRecordings')) || [];
            const recording = recordings.find(rec => rec.id === patientId);

            if (recording && recording.data) {
                const data = recording.data;
                if (maternalChart) maternalChart.destroy();
                if (fetalChart) fetalChart.destroy();

                maternalHRDisplay.textContent = data.maternalHR;
                fetalHRDisplay.textContent = data.fetalHR;
                interpretationText.textContent = data.interpretation;

                maternalChart = new Chart(maternalEcgChartCanvas, {
                    type: 'line',
                    data: {
                        labels: Array.from({ length: data.maternalECG.length }, (_, i) => i * 10),
                        datasets: [{
                            label: 'Maternal ECG',
                            data: data.maternalECG,
                            borderColor: 'rgb(75, 192, 192)',
                            tension: 0.1,
                            fill: false
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            x: {
                                title: { display: true, text: 'Time (ms)' },
                                grid: { display: false }
                            },
                            y: {
                                title: { display: true, text: 'Amplitude (mV)' }
                            }
                        },
                        plugins: { legend: { display: true } },
                        elements: { point: { radius: 0 } },
                        layout: { padding: { left: 0, right: 0, top: 0, bottom: 0 } }
                    }
                });

                fetalChart = new Chart(fetalEcgChartCanvas, {
                    type: 'line',
                    data: {
                        labels: Array.from({ length: data.fetalECG.length }, (_, i) => i * 10),
                        datasets: [{
                            label: 'Fetal ECG',
                            data: data.fetalECG,
                            borderColor: 'rgb(255, 99, 132)',
                            tension: 0.1,
                            fill: false
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            x: {
                                title: { display: true, text: 'Time (ms)' },
                                grid: { display: false }
                            },
                            y: {
                                title: { display: true, text: 'Amplitude (mV)' }
                            }
                        },
                        plugins: { legend: { display: true } },
                        elements: { point: { radius: 0 } },
                        layout: { padding: { left: 0, right: 0, top: 0, bottom: 0 } }
                    }
                });

            } else {
                interpretationText.textContent = 'No data available for selected patient.';
                if (maternalChart) maternalChart.destroy();
                if (fetalChart) fetalChart.destroy();
                maternalHRDisplay.textContent = '--';
                fetalHRDisplay.textContent = '--';
            }
        }
    }


    function getSimulatedECGData(patientId) {
        const seed = patientId.charCodeAt(patientId.length - 1) || Math.random() * 100;

        function generateData(points = 500, amplitude, isFetal = false, irregularity = 0) {
            const data = [];
            for (let i = 0; i < points; i++) {
                let ecgValue = amplitude * Math.sin(i * 0.1 + seed * 0.1) + (Math.random() - 0.5) * 0.05;

                const cycleLength = isFetal ? 10 : 25;
                if (i % cycleLength === 0) {
                    ecgValue += 0.8 * amplitude;
                } else if (i % cycleLength === 1) {
                    ecgValue -= 0.5 * amplitude;
                } else if (i % cycleLength === 2) {
                    ecgValue += 0.3 * amplitude;
                }

                if (Math.random() < irregularity) {
                    ecgValue += (Math.random() - 0.5) * 0.5 * amplitude;
                }
                data.push(ecgValue);
            }
            return data;
        }

        switch (patientId) {
            case 'P001':
                return {
                    maternalECG: generateData(500, 0.5),
                    maternalHR: 75,
                    fetalECG: generateData(500, 0.3, true),
                    fetalHR: 140,
                    interpretation: "Patient P001: Maternal and fetal heart rates are within normal ranges. ECG morphology appears regular. No immediate concerns identified. Recommend continued monitoring."
                };
            case 'P002':
                return {
                    maternalECG: generateData(500, 0.6),
                    maternalHR: 80,
                    fetalECG: generateData(500, 0.2, true, 0.1),
                    fetalHR: 120,
                    interpretation: "Patient P002: Maternal heart rate is normal. Fetal heart rate is slightly lower than expected. Minor irregularities noted in fetal ECG, possibly due to movement artifact. Recommend closer observation and repeat recording."
                };
            case 'P003':
                return {
                    maternalECG: generateData(500, 0.45),
                    maternalHR: 70,
                    fetalECG: generateData(500, 0.25, true),
                    fetalHR: 135,
                    interpretation: "Patient P003: All parameters within normal limits. Consistent readings. Routine follow-up recommended."
                };
            default:
                const randomMaternalHR = Math.floor(Math.random() * (100 - 60 + 1)) + 60;
                const randomFetalHR = Math.floor(Math.random() * (160 - 120 + 1)) + 120;
                return {
                    maternalECG: generateData(500, 0.5 + (randomMaternalHR - 80) * 0.002),
                    maternalHR: randomMaternalHR,
                    fetalECG: generateData(500, 0.3 + (randomFetalHR - 140) * 0.001, true, Math.random() * 0.05),
                    fetalHR: randomFetalHR,
                    interpretation: `Patient ${patientId}: Simulated device data. Maternal HR: ${randomMaternalHR} BPM, Fetal HR: ${randomFetalHR} BPM. Readings appear within acceptable ranges. Initial automated analysis suggests no critical anomalies.`
                };
        }
    }


    // --- Add Recording Page Logic (add-recording.html) ---
    if (currentPagePath === 'add-recording.html') {
        const addRecordingForm = document.getElementById('addRecordingForm');
        const simulateDeviceUploadButton = document.getElementById('simulateDeviceUploadButton');
        const simulateUploadMessage = document.getElementById('simulateUploadMessage');

        if (addRecordingForm) {
            addRecordingForm.addEventListener('submit', (e) => {
                e.preventDefault();

                const patientId = document.getElementById('patientId').value.toUpperCase();
                const recordingDate = document.getElementById('recordingDate').value;
                const recordingTime = document.getElementById('recordingTime').value;
                const maternalHR = parseInt(document.getElementById('maternalHeartRate').value);
                const fetalHR = parseInt(document.getElementById('fetalHeartRate').value);
                const interpretation = document.getElementById('interpretation').value;
                const addRecordingMessage = document.getElementById('addRecordingMessage');

                const simulatedECGData = getSimulatedECGData(patientId);
                simulatedECGData.maternalHR = maternalHR;
                simulatedECGData.fetalHR = fetalHR;
                if (interpretation) {
                    simulatedECGData.interpretation = interpretation;
                }

                const newRecording = {
                    id: patientId,
                    date: recordingDate,
                    time: recordingTime,
                    status: 'Manual Entry',
                    data: simulatedECGData
                };

                saveRecording(newRecording, addRecordingMessage, addRecordingForm);
            });
        }

        if (simulateDeviceUploadButton) {
            simulateDeviceUploadButton.addEventListener('click', () => {
                const newPatientId = 'DEV' + Math.floor(Math.random() * 90000) + 10000;
                const now = new Date();
                const recordingDate = now.toISOString().slice(0, 10);
                const recordingTime = now.toTimeString().slice(0, 5);

                const simulatedECGData = getSimulatedECGData(newPatientId);

                const newRecording = {
                    id: newPatientId,
                    date: recordingDate,
                    time: recordingTime,
                    status: 'Device Upload',
                    data: simulatedECGData
                };

                simulateUploadMessage.textContent = 'Simulating device data upload...';
                simulateUploadMessage.style.color = '#007bff';

                setTimeout(() => {
                    saveRecording(newRecording, simulateUploadMessage);
                    simulateUploadMessage.textContent = `Simulated data uploaded for Patient ID: ${newPatientId}!`;
                    simulateUploadMessage.style.color = '#28a745';
                }, 1500);
            });
        }

        function saveRecording(newRecording, messageElement, formToReset = null) {
            let recordings = JSON.parse(localStorage.getItem('ecgRecordings')) || [];

            const existingRecordingIndex = recordings.findIndex(rec => rec.id === newRecording.id);
            if (existingRecordingIndex !== -1) {
                recordings[existingRecordingIndex] = newRecording;
                messageElement.textContent = `Recording for Patient ID: ${newRecording.id} updated!`;
            } else {
                recordings.unshift(newRecording);
                messageElement.textContent = `New recording for Patient ID: ${newRecording.id} added!`;

                let notifications = JSON.parse(localStorage.getItem('notifications')) || [];
                notifications.unshift(`<i class="fas fa-plus-circle"></i> NEW ECG RECORDING: Patient ID ${newRecording.id}, ${newRecording.date} at ${newRecording.time} (${newRecording.status})`);
                notifications = notifications.slice(0, 10);
                localStorage.setItem('notifications', JSON.stringify(notifications));
            }

            localStorage.setItem('ecgRecordings', JSON.stringify(recordings));

            messageElement.style.color = '#28a745';
            if (formToReset) {
                formToReset.reset();
            }
        }
    }


    // --- Contact Hub Logic (contact.html) ---
    if (currentPagePath === 'contact.html') {
        const contactPatientForm = document.getElementById('contactPatientForm');
        const patientMessageStatus = document.getElementById('patientMessageStatus');
        const contactNurseForm = document.getElementById('contactNurseForm');
        const nurseMessageStatus = document.getElementById('nurseMessageStatus');

        if (contactPatientForm) {
            contactPatientForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const patientId = document.getElementById('patientIdContact').value;
                const message = document.getElementById('patientMessage').value;
                console.log(`Simulating message to patient ${patientId}: "${message}"`);

                let messages = JSON.parse(localStorage.getItem('messages')) || [];
                messages.push({
                    type: 'patient',
                    to: patientId,
                    from: localStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser'),
                    message: message,
                    timestamp: new Date().toLocaleString()
                });
                localStorage.setItem('messages', JSON.stringify(messages));

                let notifications = JSON.parse(localStorage.getItem('notifications')) || [];
                notifications.unshift(`<i class="fas fa-comment-alt"></i> New outgoing message to Patient ID: ${patientId}.`);
                notifications = notifications.slice(0, 10);
                localStorage.setItem('notifications', JSON.stringify(notifications));


                patientMessageStatus.textContent = `Message sent to Patient ID: ${patientId}!`;
                patientMessageStatus.style.color = '#28a745';
                contactPatientForm.reset();
            });
        }

        if (contactNurseForm) {
            contactNurseForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const nurse = document.getElementById('nurseSelectContact').value;
                const message = document.getElementById('nurseMessage').value;
                console.log(`Simulating message to nurse ${nurse}: "${message}"`);

                let messages = JSON.parse(localStorage.getItem('messages')) || [];
                messages.push({
                    type: 'nurse',
                    to: nurse,
                    from: localStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser'),
                    message: message,
                    timestamp: new Date().toLocaleString()
                });
                localStorage.setItem('messages', JSON.stringify(messages));

                let notifications = JSON.parse(localStorage.getItem('notifications')) || [];
                notifications.unshift(`<i class="fas fa-comment-alt"></i> New outgoing message to Nurse: ${nurse}.`);
                notifications = notifications.slice(0, 10);
                localStorage.setItem('notifications', JSON.stringify(notifications));

                nurseMessageStatus.textContent = `Message sent to ${nurse}!`;
                nurseMessageStatus.style.color = '#28a745';
                contactNurseForm.reset();
            });
        }
    }
});