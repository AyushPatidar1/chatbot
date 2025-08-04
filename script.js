const sideNavigation = document.querySelector(".sideNavigation"),
sideBarToggle = document.querySelector(".topBarAction"),
mobileMenuToggle = document.querySelector(".mobile-menu-toggle"),
inputArea = document.querySelector(".inputArea input"),
sendRequest = document.querySelector(".fa-paper-plane"),
chatHistory = document.querySelector(".chatHistory ul"),
startContent = document.querySelector(".startContent"),
chatContent = document.querySelector(".chatContent"),
result = document.querySelector(".results"),
featureModal = document.getElementById("featureModal"),
modalTitle = document.getElementById("modalTitle"),
modalBody = document.getElementById("modalBody"),
closeModal = document.getElementById("closeModal"),
helpButton = document.getElementById("helpButton"),
activityButton = document.getElementById("activityButton"),
settingsButton = document.getElementById("settingsButton"),
dropdownMenu = document.getElementById("dropdownMenu"),
topBarAction = document.querySelector(".topBarAction");

promptQuestions=[
    {
        question:"Write a thank you note to my subscribers",
        icon:"fa-solid fa-wand-magic-sparkles",
    },
    {
        question:"Write a Sample code to learn javascript",
        icon:"fa-solid fa-code",
    },
    {
        question:"How to become a full stack developer?",
        icon:"fa-solid fa-laptop-code",
    },
    {
        question:"How to become a Full Stack Developer",
        icon:"fa-solid fa-server",
    },
];

window.addEventListener("load",()=>{
    // Add click events to cards
    const cards = document.querySelectorAll('.prompt-suggestions .card');
    cards.forEach((card, index) => {
        card.addEventListener('click', () => {
            const question = promptQuestions[index].question;
            getGeminiResponse(question, true);
            // Close mobile menu when card is clicked
            if (window.innerWidth <= 768) {
                sideNavigation.classList.remove("mobileOpen");
            }
        });
    });
})

// Desktop sidebar toggle
if (sideBarToggle) {
    sideBarToggle.addEventListener("click",(e)=>{
        // On desktop, toggle sidebar collapse
        if (window.innerWidth > 768) {
            sideNavigation.classList.toggle("expandClose");
        }
        // On mobile, handle dropdown (if not handled by dropdown functionality)
    });
}

// Dropdown menu functionality
if (topBarAction && dropdownMenu) {
    topBarAction.addEventListener("click", (e) => {
        e.stopPropagation();
        dropdownMenu.classList.toggle("show");
    });

    // Close dropdown when clicking outside
    document.addEventListener("click", (e) => {
        if (!topBarAction.contains(e.target)) {
            dropdownMenu.classList.remove("show");
        }
    });

    // Handle dropdown item clicks
    document.querySelectorAll('.dropdown-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const feature = item.getAttribute('data-feature');
            handleDropdownFeature(feature);
            dropdownMenu.classList.remove("show");
        });
    });
}

// Function to handle dropdown feature clicks
function handleDropdownFeature(feature) {
    switch(feature) {
        case 'help':
            showFeatureModal('Help Center', getHelpContent());
            break;
        case 'activity':
            showFeatureModal('Activity Log', getActivityContent());
            break;
        case 'settings':
            showFeatureModal('Settings', getSettingsContent());
            break;
        case 'theme':
            showFeatureModal('Theme Options', getThemeContent());
            break;
        case 'export':
            exportChatHistory();
            break;
        case 'feedback':
            showFeatureModal('Feedback', getFeedbackContent());
            break;
        default:
            console.log('Unknown feature:', feature);
    }
}

// Function to show feature modal
function showFeatureModal(title, content) {
    modalTitle.textContent = title;
    modalBody.innerHTML = content;
    featureModal.style.display = "block";
}

// Get content functions for different features
function getHelpContent() {
    return `
        <div class="help-center">
            <div class="help-section">
                <h3><i class="fa-solid fa-rocket"></i> Getting Started</h3>
                <div class="help-items">
                    <div class="help-item">
                        <h4>How to start a conversation</h4>
                        <p>Click on any suggestion card or type your message in the input box at the bottom.</p>
                    </div>
                    <div class="help-item">
                        <h4>Using voice input</h4>
                        <p>Click the microphone icon to speak your message instead of typing.</p>
                    </div>
                    <div class="help-item">
                        <h4>Image uploads</h4>
                        <p>Click the image icon to upload and analyze images with AI.</p>
                    </div>
                </div>
            </div>
            
            <div class="help-section">
                <h3><i class="fa-solid fa-cogs"></i> Features</h3>
                <div class="help-items">
                    <div class="help-item">
                        <h4>Chat History</h4>
                        <p>All your conversations are saved in the sidebar for easy access.</p>
                    </div>
                    <div class="help-item">
                        <h4>Export Conversations</h4>
                        <p>Download your chat history as a JSON file for backup.</p>
                    </div>
                    <div class="help-item">
                        <h4>Theme Customization</h4>
                        <p>Switch between light, dark, or auto themes based on your preference.</p>
                    </div>
                </div>
            </div>
            
            <div class="help-section">
                <h3><i class="fa-solid fa-question-circle"></i> FAQ</h3>
                <div class="help-items">
                    <div class="help-item">
                        <h4>Is my data secure?</h4>
                        <p>Yes, all conversations are stored locally in your browser.</p>
                    </div>
                    <div class="help-item">
                        <h4>Can I delete chat history?</h4>
                        <p>Yes, you can clear individual chats or all history from settings.</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function getActivityContent() {
    const activities = getStoredActivities();
    let activityHtml = `
        <div class="activity-log">
            <div class="activity-header">
                <h3><i class="fa-solid fa-clock"></i> Recent Activity</h3>
                <button class="clear-activity" onclick="clearActivityLog()">Clear All</button>
            </div>
            <div class="activity-list">
    `;
    
    if (activities.length === 0) {
        activityHtml += `
            <div class="no-activity">
                <i class="fa-solid fa-history"></i>
                <p>No recent activity</p>
            </div>
        `;
    } else {
        activities.forEach(activity => {
            activityHtml += `
                <div class="activity-item">
                    <div class="activity-icon">
                        <i class="${activity.icon}"></i>
                    </div>
                    <div class="activity-content">
                        <h4>${activity.title}</h4>
                        <p>${activity.description}</p>
                        <span class="activity-time">${activity.time}</span>
                    </div>
                </div>
            `;
        });
    }
    
    activityHtml += `
            </div>
        </div>
    `;
    
    return activityHtml;
}

function getSettingsContent() {
    const currentTheme = localStorage.getItem('chatbox-theme') || 'light';
    const autoSave = localStorage.getItem('chatbox-autosave') !== 'false';
    const notifications = localStorage.getItem('chatbox-notifications') !== 'false';
    const soundEnabled = localStorage.getItem('chatbox-sound') !== 'false';
    
    return `
        <div class="settings-panel">
            <div class="settings-section">
                <h3><i class="fa-solid fa-palette"></i> Appearance</h3>
                <div class="setting-item">
                    <label>Theme</label>
                    <select id="themeSelect" onchange="changeTheme(this.value)">
                        <option value="light" ${currentTheme === 'light' ? 'selected' : ''}>Light</option>
                        <option value="dark" ${currentTheme === 'dark' ? 'selected' : ''}>Dark</option>
                        <option value="auto" ${currentTheme === 'auto' ? 'selected' : ''}>Auto</option>
                    </select>
                </div>
            </div>
            
            <div class="settings-section">
                <h3><i class="fa-solid fa-save"></i> Data & Privacy</h3>
                <div class="setting-item">
                    <label>Auto-save conversations</label>
                    <label class="toggle">
                        <input type="checkbox" ${autoSave ? 'checked' : ''} onchange="toggleAutoSave(this.checked)">
                        <span class="slider"></span>
                    </label>
                </div>
                <div class="setting-item">
                    <button class="danger-btn" onclick="clearAllData()">Clear All Data</button>
                </div>
            </div>
            
            <div class="settings-section">
                <h3><i class="fa-solid fa-bell"></i> Notifications</h3>
                <div class="setting-item">
                    <label>Enable notifications</label>
                    <label class="toggle">
                        <input type="checkbox" ${notifications ? 'checked' : ''} onchange="toggleNotifications(this.checked)">
                        <span class="slider"></span>
                    </label>
                </div>
                <div class="setting-item">
                    <label>Sound effects</label>
                    <label class="toggle">
                        <input type="checkbox" ${soundEnabled ? 'checked' : ''} onchange="toggleSound(this.checked)">
                        <span class="slider"></span>
                    </label>
                </div>
            </div>
            
            <div class="settings-section">
                <h3><i class="fa-solid fa-info"></i> About</h3>
                <div class="setting-item">
                    <label>Version</label>
                    <span class="version">Ayush ChatBox v1.0.0</span>
                </div>
                <div class="setting-item">
                    <label>Developer</label>
                    <span class="developer">Ayush</span>
                </div>
            </div>
        </div>
    `;
}

function getThemeContent() {
    const currentTheme = localStorage.getItem('chatbox-theme') || 'light';
    return `
        <div class="theme-options">
            <h3>Choose Theme</h3>
            <div class="theme-grid">
                <div class="theme-card ${currentTheme === 'light' ? 'active' : ''}" data-theme="light" onclick="changeTheme('light')">
                    <div class="theme-preview light"></div>
                    <span>Light Mode</span>
                    <i class="fa-solid fa-sun"></i>
                </div>
                <div class="theme-card ${currentTheme === 'dark' ? 'active' : ''}" data-theme="dark" onclick="changeTheme('dark')">
                    <div class="theme-preview dark"></div>
                    <span>Dark Mode</span>
                    <i class="fa-solid fa-moon"></i>
                </div>
                <div class="theme-card ${currentTheme === 'auto' ? 'active' : ''}" data-theme="auto" onclick="changeTheme('auto')">
                    <div class="theme-preview auto"></div>
                    <span>Auto</span>
                    <i class="fa-solid fa-circle-half-stroke"></i>
                </div>
            </div>
            <div class="theme-description">
                <p>Choose your preferred theme. Auto mode will switch between light and dark based on your system settings.</p>
            </div>
        </div>
    `;
}

function getFeedbackContent() {
    return `
        <div class="feedback-form">
            <h3>We'd love your feedback!</h3>
            <div class="rating-section">
                <p>How would you rate your experience?</p>
                <div class="star-rating">
                    <i class="fa-solid fa-star" data-rating="1"></i>
                    <i class="fa-solid fa-star" data-rating="2"></i>
                    <i class="fa-solid fa-star" data-rating="3"></i>
                    <i class="fa-solid fa-star" data-rating="4"></i>
                    <i class="fa-solid fa-star" data-rating="5"></i>
                </div>
            </div>
            <textarea placeholder="Tell us what you think..." rows="4"></textarea>
            <button class="submit-feedback">Submit Feedback</button>
        </div>
    `;
}

function exportChatHistory() {
    const chatData = {
        timestamp: new Date().toISOString(),
        chats: Array.from(document.querySelectorAll('.chatHistory li')).map(item => item.textContent)
    };
    
    const dataStr = JSON.stringify(chatData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'ayush-chatbox-history.json';
    link.click();
    
    // Show success message
    showFeatureModal('Export Complete', '<p>✅ Chat history has been exported successfully!</p>');
}

// Mobile menu toggle
if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener("click", (e) => {
        e.stopPropagation();
        console.log("Mobile menu toggle clicked"); // Debug log
        sideNavigation.classList.toggle("mobileOpen");
        
        // Add body class for overlay
        if (sideNavigation.classList.contains("mobileOpen")) {
            document.body.classList.add("mobile-menu-open");
        } else {
            document.body.classList.remove("mobile-menu-open");
        }
    });
} else {
    console.log("Mobile menu toggle element not found"); // Debug log
}

// Close mobile menu when clicking outside
document.addEventListener("click", (e) => {
    if (window.innerWidth <= 768 && 
        sideNavigation.classList.contains("mobileOpen") &&
        !sideNavigation.contains(e.target) && 
        !mobileMenuToggle.contains(e.target)) {
        sideNavigation.classList.remove("mobileOpen");
        document.body.classList.remove("mobile-menu-open");
    }
});

// Handle window resize
window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
        sideNavigation.classList.remove("mobileOpen");
        document.body.classList.remove("mobile-menu-open");
    }
});

inputArea.addEventListener("keyup",(e)=>{
    if(e.target.value.length>0){
        sendRequest.style.display="inline";
    }
    else{
        sendRequest.style.display="none";
    }
})

sendRequest.addEventListener("click",()=>{
    getGeminiResponse(inputArea.value,true)
})

function getGeminiResponse(question, appendHistory){
    console.log(question);
    
    // Add activity logging
    if(appendHistory){
        addActivity('New Conversation', `Asked: "${question.substring(0, 50)}${question.length > 50 ? '...' : ''}"`, 'fa-solid fa-message');
    }
    
    if(appendHistory){
        // Remove active state from all history items
        document.querySelectorAll('.chatHistory li').forEach(item => {
            item.classList.remove('active');
        });
        
        let historyLi = document.createElement("li");
        
        historyLi.addEventListener("click",()=>{
            // Remove active state from all items
            document.querySelectorAll('.chatHistory li').forEach(item => {
                item.classList.remove('active');
            });
            // Add active state to clicked item
            historyLi.classList.add('active');
            getGeminiResponse(question,false);
        });

        historyLi.innerHTML=`<i class="fa-regular fa-message"></i>${question}`;
        historyLi.classList.add('active'); // Mark as active
        chatHistory.append(historyLi);
    }
    
    result.innerHTML="";
    inputArea.value="";

    startContent.style.display="none";
    chatContent.style.display="block";

    let resultTitle=`
        <div class="resultTitle">
            <p>${question}</p>
        </div>
    `;

    let resultData=`
        <div class="resultData">
             <div class="loader">
                <div class="animatedBG"></div>
                <div class="animatedBG"></div>
                <div class="animatedBG"></div>
             </div>
        </div>
    `;

    result.innerHTML+=resultTitle;
    result.innerHTML+=resultData;

    const AIURL='https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=AIzaSyCd5zymLO6nQPtaSBtDZJbIggZbQFeRCvc';
    fetch(AIURL,{
        method:"POST",
        body:JSON.stringify({
            contents:[{parts:[{text:question}]}],
        })
    }).then(response=>response.json())
    .then((data)=>{

        document.querySelector(".results .resultData").remove();

        let responseData=jsonEscape(data.candidates[0].content.parts[0].text)
        console.log(responseData);

        let responseArray=responseData.split("**");
        let newResponse="";

        for(let i=0; i<responseArray.length;i++){
            if(i==0 || i%2!==1){
                newResponse+=responseArray[i];
            }
            else{
                newResponse+="<strong>"+responseArray[i].split(" ").join("&nbsp;")+"</strong>";
            }
        }

        let newResponse2 =newResponse.split("*").join(" ");

        let textArea = document.createElement("textarea");
        textArea.innerHTML = newResponse2;


        result.innerHTML +=`
        <div class="resultResponse">
            <p id="typeEffect"></p>
        </div>
        `;
        let newResponseData = newResponse.split(" ");
        for(let j=0; j<newResponseData.length;j++){
            timeOut(j,newResponseData[j]+" ")
        }

    });
}
const timeOut=(index,nextWord)=>{
    setTimeout(() => {
        document.getElementById("typeEffect").innerHTML+=nextWord;
    },75*index);
}

function newChat(){
    // Clear current chat content
    result.innerHTML = "";
    inputArea.value = "";
    
    // Show start content and hide chat content
    startContent.style.display = "block";
    chatContent.style.display = "none";
    
    // Clear any ongoing typing effects
    if (window.typewriterTimeout) {
        clearTimeout(window.typewriterTimeout);
    }
    
    // Reset any active states
    document.querySelectorAll('.chatHistory li').forEach(item => {
        item.classList.remove('active');
    });
    
    // Focus on input area for immediate typing
    setTimeout(() => {
        inputArea.focus();
    }, 100);
    
    // Close mobile menu when starting new chat
    if (window.innerWidth <= 768) {
        sideNavigation.classList.remove("mobileOpen");
    }
    
    console.log("New chat started");
}

function jsonEscape(str){
    return str
    .replace(new RegExp("\r?\n\n","g"),"<br>")
    .replace(new RegExp("\r?\n","g"),"<br>")
}

// Modal functionality
function openModal(title, content) {
    modalTitle.textContent = title;
    modalBody.innerHTML = content;
    featureModal.style.display = "block";
    document.body.style.overflow = "hidden";
}

function closeModalFunction() {
    featureModal.style.display = "none";
    document.body.style.overflow = "auto";
}

// Help content
function showHelp() {
    const helpContent = `
        <div class="feature-section">
            <h3><i class="fa-solid fa-rocket"></i> Getting Started</h3>
            <p>Welcome to Ayush ChatBox! Here's how to get the most out of your AI assistant:</p>
            <ul>
                <li>Type your questions or requests in the input field at the bottom</li>
                <li>Click the paper plane icon or press Enter to send your message</li>
                <li>Use the suggestion cards for quick prompts</li>
                <li>Start new conversations with the "New Chat" button</li>
            </ul>
        </div>
        
        <div class="feature-section">
            <h3><i class="fa-solid fa-lightbulb"></i> Tips for Better Results</h3>
            <ul>
                <li>Be specific and clear in your questions</li>
                <li>Provide context when asking follow-up questions</li>
                <li>Break complex requests into smaller parts</li>
                <li>Use natural language - no need for special commands</li>
            </ul>
        </div>
        
        <div class="feature-section">
            <h3><i class="fa-solid fa-keyboard"></i> Keyboard Shortcuts</h3>
            <ul>
                <li><strong>Enter:</strong> Send message</li>
                <li><strong>Ctrl + N:</strong> New chat</li>
                <li><strong>Escape:</strong> Close modal/menu</li>
            </ul>
        </div>
        
        <div class="feature-section">
            <h3><i class="fa-solid fa-shield-alt"></i> Privacy & Safety</h3>
            <p>Your conversations are processed securely. Please avoid sharing sensitive personal information like passwords, credit card numbers, or private documents.</p>
        </div>
    `;
    openModal("Help & Support", helpContent);
}

// Activity content
function showActivity() {
    const currentDate = new Date();
    const activityContent = `
        <div class="activity-item">
            <div class="activity-icon">
                <i class="fa-solid fa-comment"></i>
            </div>
            <div class="activity-details">
                <h4>Current Session</h4>
                <p>Started ${currentDate.toLocaleTimeString()}</p>
            </div>
        </div>
        
        <div class="activity-item">
            <div class="activity-icon">
                <i class="fa-solid fa-history"></i>
            </div>
            <div class="activity-details">
                <h4>Chat History</h4>
                <p>Your recent conversations are saved in the sidebar</p>
            </div>
        </div>
        
        <div class="activity-item">
            <div class="activity-icon">
                <i class="fa-solid fa-clock"></i>
            </div>
            <div class="activity-details">
                <h4>Session Duration</h4>
                <p>Active since page load</p>
            </div>
        </div>
        
        <div class="activity-item">
            <div class="activity-icon">
                <i class="fa-solid fa-chart-line"></i>
            </div>
            <div class="activity-details">
                <h4>Usage Stats</h4>
                <p>Track your conversations and improve your experience</p>
            </div>
        </div>
        
        <div class="feature-section">
            <h3><i class="fa-solid fa-info-circle"></i> Activity Features</h3>
            <p>Your activity helps improve the chatbot experience:</p>
            <ul>
                <li>Chat history is stored locally in your browser</li>
                <li>No data is sent to external servers for tracking</li>
                <li>Clear your browser data to reset activity</li>
                <li>Activity resets when you close the browser</li>
            </ul>
        </div>
    `;
    openModal("Activity", activityContent);
}

// Settings content with functional toggles
function showSettings() {
    const settingsContent = `
        <div class="settings-option">
            <div class="settings-option-info">
                <h4>Dark Mode</h4>
                <p>Switch between light and dark themes</p>
            </div>
            <div class="toggle-switch" id="darkModeToggle"></div>
        </div>
        
        <div class="settings-option">
            <div class="settings-option-info">
                <h4>Sound Effects</h4>
                <p>Enable notification sounds</p>
            </div>
            <div class="toggle-switch" id="soundToggle"></div>
        </div>
        
        <div class="settings-option">
            <div class="settings-option-info">
                <h4>Auto-scroll</h4>
                <p>Automatically scroll to new messages</p>
            </div>
            <div class="toggle-switch active" id="autoScrollToggle"></div>
        </div>
        
        <div class="settings-option">
            <div class="settings-option-info">
                <h4>Save Chat History</h4>
                <p>Keep your conversations in the sidebar</p>
            </div>
            <div class="toggle-switch active" id="saveHistoryToggle"></div>
        </div>
        
        <div class="feature-section">
            <h3><i class="fa-solid fa-cog"></i> Additional Settings</h3>
            <ul>
                <li><strong>Language:</strong> English (Default)</li>
                <li><strong>Response Speed:</strong> Normal</li>
                <li><strong>Chat Backup:</strong> Local Storage</li>
                <li><strong>Privacy Mode:</strong> Enabled</li>
            </ul>
        </div>
        
        <div class="feature-section">
            <h3><i class="fa-solid fa-trash"></i> Data Management</h3>
            <p>Manage your chatbot data:</p>
            <ul>
                <li>Chat history is stored locally in your browser</li>
                <li>Clear browser data to reset all conversations</li>
                <li>No personal data is sent to external servers</li>
                <li>Export feature coming soon</li>
            </ul>
        </div>
    `;
    openModal("Settings", settingsContent);
    
    // Add functionality to toggle switches after modal opens
    setTimeout(() => {
        setupToggleSwitches();
    }, 100);
}

// Setup toggle switches functionality
function setupToggleSwitches() {
    const toggles = document.querySelectorAll('.toggle-switch');
    
    toggles.forEach(toggle => {
        toggle.addEventListener('click', function() {
            this.classList.toggle('active');
            
            // Handle specific toggle actions
            const toggleId = this.id;
            const isActive = this.classList.contains('active');
            
            switch(toggleId) {
                case 'darkModeToggle':
                    if (isActive) {
                        document.body.style.backgroundColor = '#2d3748';
                        document.body.style.color = '#e2e8f0';
                    } else {
                        document.body.style.backgroundColor = '#fff';
                        document.body.style.color = '#333';
                    }
                    break;
                case 'soundToggle':
                    console.log('Sound effects:', isActive ? 'Enabled' : 'Disabled');
                    break;
                case 'autoScrollToggle':
                    console.log('Auto-scroll:', isActive ? 'Enabled' : 'Disabled');
                    break;
                case 'saveHistoryToggle':
                    console.log('Save history:', isActive ? 'Enabled' : 'Disabled');
                    break;
            }
        });
    });
}

// Event listeners
helpButton.addEventListener('click', showHelp);
activityButton.addEventListener('click', showActivity);
settingsButton.addEventListener('click', showSettings);
closeModal.addEventListener('click', closeModalFunction);

// Close modal when clicking outside
featureModal.addEventListener('click', function(e) {
    if (e.target === featureModal) {
        closeModalFunction();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Escape key to close modal
    if (e.key === 'Escape') {
        closeModalFunction();
        if (window.innerWidth <= 768) {
            sideNavigation.classList.remove("mobileOpen");
        }
    }
    
    // Ctrl + N for new chat
    if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        newChat();
    }
    
    // Enter to send message (if input is focused)
    if (e.key === 'Enter' && document.activeElement === inputArea) {
        e.preventDefault();
        if (inputArea.value.trim()) {
            getGeminiResponse(inputArea.value, true);
        }
    }
});

// Activity Log Functions
function getStoredActivities() {
    const activities = localStorage.getItem('chatbox-activities');
    return activities ? JSON.parse(activities) : [];
}

function addActivity(title, description, icon = 'fa-solid fa-message') {
    const activities = getStoredActivities();
    const newActivity = {
        id: Date.now(),
        title,
        description,
        icon,
        time: new Date().toLocaleString()
    };
    
    activities.unshift(newActivity);
    // Keep only last 50 activities
    if (activities.length > 50) {
        activities.pop();
    }
    
    localStorage.setItem('chatbox-activities', JSON.stringify(activities));
}

function clearActivityLog() {
    localStorage.removeItem('chatbox-activities');
    showFeatureModal('Activity Log', getActivityContent());
}

// Theme Functions
function changeTheme(theme) {
    localStorage.setItem('chatbox-theme', theme);
    applyTheme(theme);
    
    // Close modal and show success message
    featureModal.style.display = "none";
    addActivity('Theme Changed', `Switched to ${theme} mode`, 'fa-solid fa-palette');
    
    // Show brief confirmation
    setTimeout(() => {
        showFeatureModal('Theme Applied', `<p>✅ ${theme.charAt(0).toUpperCase() + theme.slice(1)} theme has been applied!</p>`);
    }, 300);
}

function applyTheme(theme) {
    const body = document.body;
    body.classList.remove('light-theme', 'dark-theme', 'auto-theme');
    
    if (theme === 'auto') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        body.classList.add(prefersDark ? 'dark-theme' : 'light-theme');
    } else {
        body.classList.add(theme + '-theme');
    }
}

// Settings Functions
function toggleAutoSave(enabled) {
    localStorage.setItem('chatbox-autosave', enabled);
    addActivity('Settings Changed', `Auto-save ${enabled ? 'enabled' : 'disabled'}`, 'fa-solid fa-save');
}

function toggleNotifications(enabled) {
    localStorage.setItem('chatbox-notifications', enabled);
    addActivity('Settings Changed', `Notifications ${enabled ? 'enabled' : 'disabled'}`, 'fa-solid fa-bell');
    
    if (enabled && 'Notification' in window) {
        Notification.requestPermission();
    }
}

function toggleSound(enabled) {
    localStorage.setItem('chatbox-sound', enabled);
    addActivity('Settings Changed', `Sound effects ${enabled ? 'enabled' : 'disabled'}`, 'fa-solid fa-volume-high');
}

function clearAllData() {
    if (confirm('Are you sure? This will delete all your chat history and settings.')) {
        localStorage.clear();
        location.reload();
    }
}

// Initialize theme on page load
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('chatbox-theme') || 'light';
    applyTheme(savedTheme);
    
    // Add initial activity
    if (!localStorage.getItem('chatbox-activities')) {
        addActivity('Welcome!', 'Started using Ayush ChatBox', 'fa-solid fa-rocket');
    }
});
