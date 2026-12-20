const $ = id => document.getElementById(id);

const video = $("video");
const canvas = $("canvas");
const statusEl = $("status");
const resultEl = $("result");

let stream = null;
let lastDescription = "";
let lastDocumentSpeech = "";
let currentAudio = null;
let audioUrl = null;

const langMap = {
    English: "en-IN",
    Hindi: "hi-IN",
    Telugu: "te-IN"
};

const words = {
    English: {
        opening: "Camera is opening.",
        opened: "Camera is open. Please capture the scene when safely stopped.",
        listen: "Listening. Ask me to describe your surroundings or open the camera.",
        failed: "Camera could not open. Allow permission or upload a photo.",
        working: "I'm analyzing your photo. Please wait.",
        ready: "Description is ready. I'll read it aloud.",
        command: "I heard you. Opening the camera.",
        noSpeech: "I couldn't recognize that. Please try again or use the camera button."
    },
    Hindi: {
        opening: "कैमरा खुल रहा है।",
        opened: "कैमरा खुल गया है। सुरक्षित जगह पर रुककर तस्वीर लें।",
        listen: "मैं सुन रहा हूँ। आसपास का वर्णन करने या कैमरा खोलने के लिए कहें।",
        failed: "कैमरा नहीं खुला। अनुमति दें या फोटो अपलोड करें।",
        working: "तस्वीर का विश्लेषण कर रहा हूँ। कृपया प्रतीक्षा करें।",
        ready: "विवरण तैयार है। मैं इसे पढ़कर सुनाऊँगा।",
        command: "आपकी बात समझ गया। कैमरा खोल रहा हूँ।",
        noSpeech: "मैं आपकी बात समझ नहीं पाया। फिर कोशिश करें या कैमरा बटन दबाएँ।"
    },
    Telugu: {
        opening: "కెమెరా తెరుస్తున్నాను.",
        opened: "కెమెరా తెరిచింది. సురక్షితంగా ఆగి ఫోటో తీయండి.",
        listen: "వింటున్నాను. నా చుట్టూ ఏముంది చెప్పు లేదా కెమెరా తెరువు అని చెప్పండి.",
        failed: "కెమెరా తెరవలేకపోయాను. అనుమతి ఇవ్వండి లేదా ఫోటో అప్‌లోడ్ చేయండి.",
        working: "ఫోటోను విశ్లేషిస్తున్నాను. దయచేసి వేచి ఉండండి.",
        ready: "వివరణ సిద్ధంగా ఉంది. చదివి వినిపిస్తాను.",
        command: "మీ మాట అర్థమైంది. కెమెరా తెరుస్తున్నాను.",
        noSpeech: "మీ మాట అర్థం కాలేదు. మళ్లీ ప్రయత్నించండి లేదా కెమెరా బటన్ నొక్కండి."
    }
};

function current() {
    return words[$("language").value] || words.English;
}

// Browser speech for short status messages
function browserSpeak(text, lang = langMap[$("language").value]) {
    if (!("speechSynthesis" in window)) {
        return;
    }

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.88;
    utterance.pitch = 1;
    utterance.volume = 1;

    speechSynthesis.speak(utterance);
}

// Stop all current speech
function stopSpeaking() {
    if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
    }

    if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
    }
}

// Sarvam AI speech for descriptions and document explanations
async function speak(text) {
    if (!text || !text.trim()) {
        return;
    }

    try {
        stopSpeaking();

        if (audioUrl) {
            URL.revokeObjectURL(audioUrl);
            audioUrl = null;
        }

        statusEl.textContent = "Generating natural speech...";

        const response = await fetch("/api/speak", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: text,
                language: $("language").value
            })
        });

        if (!response.ok) {
            let errorData = {};

            try {
                errorData = await response.json();
            } catch {}

            throw new Error(errorData.detail || "Speech generation failed");
        }

        const audioBlob = await response.blob();

        audioUrl = URL.createObjectURL(audioBlob);
        currentAudio = new Audio(audioUrl);

        currentAudio.onended = () => {
            statusEl.textContent = "Speech finished.";
        };

        currentAudio.onerror = () => {
            statusEl.textContent = "Audio playback failed.";
        };

        await currentAudio.play();

        statusEl.textContent = "Reading aloud.";

    } catch (error) {
        console.error("Sarvam TTS error:", error);

        statusEl.textContent =
            "Sarvam speech failed: " + error.message;
    }
}

function status(text, voice = false) {
    statusEl.textContent = text;

    if (voice) {
        browserSpeak(text);
    }
}

// Open camera
async function openCamera() {
    status(current().opening, true);

    try {
        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error("Camera API unavailable");
        }

        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }

        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: {
                    ideal: "environment"
                }
            },
            audio: false
        });

        video.srcObject = stream;
        await video.play();

        $("captureBtn").disabled = false;

        $("cameraState").textContent = "CAMERA ON";
        $("cameraState").classList.add("on");

        status(current().opened, true);

    } catch (error) {
        console.error("Camera error:", error);

        $("cameraState").textContent = "CAMERA UNAVAILABLE";

        status(current().failed, true);
    }
}

// Upload and analyze image
async function describe(blob) {
    status(current().working, true);

    resultEl.textContent = "Analyzing…";
    $("resultTitle").textContent = "Saathi is thinking";

    const fd = new FormData();

    fd.append("file", blob, blob.name || "photo.jpg");
    fd.append("language", $("language").value);

    try {
        const response = await fetch(
            "/api/describe?language=" +
            encodeURIComponent($("language").value),
            {
                method: "POST",
                body: fd
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Request failed");
        }

        lastDescription = data.description || "";

        resultEl.textContent = lastDescription;

        $("resultTitle").textContent = "Here's what I can see";

        $("readBtn").disabled = !lastDescription;

        status(current().ready);

        speak(lastDescription);

    } catch (error) {
        console.error("Image analysis error:", error);

        resultEl.textContent =
            "The photo is captured, but AI description could not finish.\n\n" +
            error.message;

        $("resultTitle").textContent = "Photo captured";

        status("AI description failed. Please check the backend terminal.");
    }
}

// Safely convert values to displayable strings
function safeText(value, fallback = "") {
    if (value === null || value === undefined) {
        return fallback;
    }

    if (typeof value === "string" || typeof value === "number") {
        return String(value);
    }

    return fallback;
}

// ==========================================
// SOURCE VERIFICATION SCORE
// ==========================================

// This checks how much extracted information has evidence
// in the OCR text. It is NOT benchmark accuracy.
function calculateSourceVerification(data) {
    const analysis = data.analysis || data.document_analysis || {};

    const extractedText = (data.extracted_text || "")
        .toLowerCase()
        .replace(/\s+/g, " ")
        .trim();

    const fields = [
        ...(analysis.important_details || []),
        ...(analysis.deadlines || []),
        ...(analysis.checklist || []),
        ...(analysis.required_actions || []),
        ...(analysis.risks || [])
    ];

    let total = 0;
    let verified = 0;

    fields.forEach(item => {
        if (!item || !item.source_text) {
            return;
        }

        total++;

        const source = item.source_text
            .toLowerCase()
            .replace(/\s+/g, " ")
            .trim();

        if (source && extractedText.includes(source)) {
            verified++;
        }
    });

    if (total === 0) {
        return null;
    }

    return Math.round((verified / total) * 100);
}

// Show the score card in frontend
function showSourceVerificationScore(data) {
    const score = calculateSourceVerification(data);

    let card = $("sourceVerificationCard");

    if (!card) {
        card = document.createElement("div");
        card.id = "sourceVerificationCard";

        const documentResult = $("documentResult");

        if (documentResult && documentResult.parentElement) {
            documentResult.parentElement.insertBefore(
                card,
                documentResult
            );
        }
    }

    card.style.cssText = `
        margin: 20px 0;
        padding: 24px;
        background: #e8f5e9;
        border: 2px solid #4caf50;
        border-radius: 14px;
        text-align: center;
        color: #1b5e20;
    `;

    card.innerHTML = `
        <h2 style="margin-top:0;">📊 Source Verification Score</h2>

        <div style="
            font-size: 44px;
            font-weight: bold;
            margin: 12px 0;
        ">
            ${score === null ? "N/A" : score + "%"}
        </div>

        <p>
            Extracted information matched against OCR source text.
        </p>

        <small>
            This score measures source-text matching.
            It is not the document extraction benchmark accuracy.
        </small>
    `;
}

// Format document analysis for frontend and speech
function formatDocumentAnalysis(data) {
    const analysis =
        data.analysis ||
        data.document_analysis ||
        {};

    let displayText = "";
    let speechText = "";

    const addSection = (title, speechTitle, items) => {
        if (!Array.isArray(items) || items.length === 0) {
            return;
        }

        displayText += "\n\n" + title + "\n";
        speechText += "\n\n" + speechTitle + "\n";

        items.forEach(item => {
            if (!item || typeof item !== "object") {
                return;
            }

            displayText += "\n• " + safeText(item.display, "Information");

            speechText += safeText(item.speech, "Information") + ". ";

            if (item.source_text) {
                displayText += "\n  Evidence: " + safeText(item.source_text);
            }

            if (item.extra) {
                displayText += "\n  " + safeText(item.extra);
            }
        });
    };

    const summary = safeText(
        analysis.summary,
        "No summary was returned."
    );

    displayText += "DOCUMENT TYPE\n";
    displayText += safeText(analysis.document_type, "Not identified");

    displayText += "\n\nSUMMARY\n";
    displayText += summary;

    speechText += summary + ". ";

    // Checklist
    addSection(
        "DOCUMENT CHECKLIST",
        "Document checklist",
        (analysis.checklist || []).map(item => ({
            display:
                (item.category ? "[" + item.category + "] " : "") +
                safeText(item.task, "Task") +
                (item.details ? "\n  Details: " + item.details : ""),
            speech:
                safeText(item.task, "Task") +
                (item.details ? ". " + item.details : ""),
            source_text: item.source_text
        }))
    );

    // Important details
    addSection(
        "IMPORTANT DETAILS",
        "Important details",
        (analysis.important_details || []).map(item => ({
            display:
                safeText(item.item, "Detail") +
                ": " +
                safeText(item.value),
            speech:
                safeText(item.item, "Detail") +
                ": " +
                safeText(item.value),
            source_text: item.source_text
        }))
    );

    // Risks
    addSection(
        "RISK DETECTION",
        "Potential risks",
        (analysis.risks || []).map(item => ({
            display:
                "[" + safeText(item.severity, "Unspecified severity") + "] " +
                safeText(item.risk, "Risk") +
                "\n  Explanation: " +
                safeText(item.explanation),
            speech:
                safeText(item.severity, "Unspecified severity") +
                " risk. " +
                safeText(item.risk, "Risk identified") +
                ". " +
                safeText(item.explanation),
            source_text: item.source_text
        }))
    );

    // Deadlines and reminders
    addSection(
        "DEADLINES AND REMINDERS",
        "Deadlines and reminders",
        (analysis.deadlines || []).map(item => {
            const date = safeText(
                item.date || item.date_text,
                "Date unclear"
            );

            const reminderDays =
                Array.isArray(item.reminder_days_before)
                    ? item.reminder_days_before
                    : [3, 1];

            const reminderText =
                reminderDays.map(days =>
                    days + " day" + (days === 1 ? "" : "s") + " before"
                ).join(", ");

            return {
                display:
                    safeText(item.title, "Deadline") +
                    "\n  Date: " + date +
                    "\n  Action: " + safeText(item.action_required, "Not specified") +
                    "\n  Reminder schedule: " + reminderText,

                speech:
                    safeText(item.title, "Deadline") +
                    ". Date: " + date +
                    ". Action required: " +
                    safeText(item.action_required, "Not specified") +
                    ". Reminders are planned " + reminderText,

                source_text: item.source_text
            };
        })
    );

    // Required actions
    addSection(
        "REQUIRED ACTIONS",
        "Required actions",
        (analysis.required_actions || []).map(item => ({
            display: safeText(item.action, "Action"),
            speech: safeText(item.action, "Action"),
            source_text: item.source_text
        }))
    );

    // Missing or unclear information
    addSection(
        "MISSING OR UNCLEAR INFORMATION",
        "Missing or unclear information",
        (analysis.missing_or_unclear_information || []).map(item => ({
            display:
                safeText(item.item, "Information") +
                "\n  Explanation: " +
                safeText(item.explanation),
            speech:
                safeText(item.item, "Information") +
                ". " +
                safeText(item.explanation),
            source_text: ""
        }))
    );

    if (
        !analysis.checklist?.length &&
        !analysis.important_details?.length &&
        !analysis.risks?.length &&
        !analysis.deadlines?.length &&
        !analysis.required_actions?.length
    ) {
        displayText +=
            "\n\nNo checklist, risks, or deadlines were extracted.";

        speechText +=
            "\nNo checklist, risks, or deadlines were extracted.";
    }

    // Show saved reminder records returned by backend
    if (Array.isArray(data.saved_deadlines) && data.saved_deadlines.length) {
        displayText += "\n\nSAVED REMINDERS\n";

        data.saved_deadlines.forEach(deadline => {
            displayText +=
                "\n• " +
                safeText(deadline.action, "Action") +
                " - " +
                safeText(deadline.deadline, "Date not available");
        });
    }

    return {
        displayText,
        speechText
    };
}

// Upload and understand document
async function understandDocument(file) {
    if (!file) {
        return;
    }

    const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    const allowedExtensions = /\.(pdf|jpe?g|png|webp)$/i;

    if (
        !allowedTypes.includes(file.type) &&
        !allowedExtensions.test(file.name)
    ) {
        $("documentStatus").textContent =
            "Please upload a PDF, JPG, PNG, or WEBP file.";

        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        $("documentStatus").textContent =
            "File is too large. Please upload a file under 10 MB.";

        return;
    }

    $("documentStatus").textContent =
        "Uploading document and extracting text. Please wait...";

    $("documentTitle").textContent =
        "Saathi is understanding your document";

    $("documentResult").textContent =
        "Analyzing the document. This may take a little time.";

    $("documentReadBtn").disabled = true;

    lastDocumentSpeech = "";

    const fd = new FormData();

    fd.append("file", file);
    fd.append("language", $("language").value);

    try {
        const response = await fetch("/api/document", {
            method: "POST",
            body: fd
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Document processing failed");
        }

        if (data.success === false) {
            throw new Error(data.message || "Document processing failed");
        }

        // Calculate and show source verification score
        showSourceVerificationScore(data);

        const formatted = formatDocumentAnalysis(data);

        $("documentResult").textContent = formatted.displayText;

        $("documentTitle").textContent =
            "Your document, explained simply";

        $("documentStatus").textContent =
            "Document analysis completed successfully.";

        lastDocumentSpeech = formatted.speechText;

        $("documentReadBtn").disabled = !lastDocumentSpeech;

        // Read explanation aloud automatically
        speak(lastDocumentSpeech);

        // Refresh reminder records after document processing
        await loadReminders();

    } catch (error) {
        console.error("Document analysis error:", error);

        $("documentTitle").textContent =
            "Document processing failed";

        $("documentResult").textContent =
            error.message;

        $("documentStatus").textContent =
            "Could not process the document. Please try again.";
    }
}

// Camera button
$("cameraBtn").addEventListener("click", openCamera);

// Capture image
$("captureBtn").addEventListener("click", () => {
    if (!video.videoWidth) {
        return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    canvas.getContext("2d").drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
    );

    canvas.toBlob(
        blob => blob && describe(blob),
        "image/jpeg",
        0.88
    );
});

// Upload image
$("fileInput").addEventListener("change", event => {
    if (event.target.files[0]) {
        describe(event.target.files[0]);
    }
});

// Upload document
$("documentInput").addEventListener("change", event => {
    const file = event.target.files[0];

    if (file) {
        understandDocument(file);
    }

    event.target.value = "";
});

// Read image description again
$("readBtn").addEventListener("click", () => {
    if (lastDescription) {
        speak(lastDescription);
    }
});

// Read document explanation again
$("documentReadBtn").addEventListener("click", () => {
    if (lastDocumentSpeech) {
        speak(lastDocumentSpeech);
    }
});

// Stop speaking
$("stopBtn").addEventListener("click", () => {
    stopSpeaking();

    statusEl.textContent = "Speech stopped.";
});

// Voice command
$("micBtn").addEventListener("click", () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SR) {
        status(current().noSpeech, true);
        return;
    }

    const recognition = new SR();

    recognition.lang = langMap[$("language").value];
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    status(current().listen, true);

    recognition.onresult = event => {
        const phrase = event.results[0][0].transcript.toLowerCase();

        status("Heard: " + phrase);

        browserSpeak(current().command);

        openCamera();
    };

    recognition.onerror = () => {
        status(current().noSpeech, true);
    };

    try {
        recognition.start();
    } catch (error) {
        status(current().noSpeech, true);
    }
});

// Language selection
$("language").addEventListener("change", () => {
    stopSpeaking();

    status("Language selected: " + $("language").value);

    if ($("reminderSection")) {
        loadReminders();
    }
});

// Cleanup
window.addEventListener("beforeunload", () => {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }

    stopSpeaking();

    if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
    }
});

// ==========================================
// VISIONSAATHI AI - DOCUMENT REMINDER SYSTEM
// ==========================================

// Create reminder section dynamically
function createReminderSection() {
    if ($("reminderSection")) {
        return;
    }

    const section = document.createElement("section");

    section.id = "reminderSection";

    section.style.cssText = `
        margin: 30px auto;
        padding: 24px;
        max-width: 900px;
        border-radius: 16px;
        background: #ffffff;
        color: #222;
        box-shadow: 0 4px 20px rgba(0,0,0,0.08);
    `;

    section.innerHTML = `
        <h2>📅 Document Reminders</h2>

        <p>
            Important deadlines extracted from your uploaded documents.
        </p>

        <button id="refreshRemindersBtn">
            Refresh Reminders
        </button>

        <p id="reminderStatus">
            Loading reminders...
        </p>

        <div id="dueReminderList"></div>

        <h3>All Saved Deadlines</h3>

        <div id="allReminderList"></div>
    `;

    const documentSection = $("documentResult");

    if (documentSection && documentSection.parentElement) {
        documentSection.parentElement.appendChild(section);
    } else {
        document.body.appendChild(section);
    }

    $("refreshRemindersBtn").addEventListener(
        "click",
        loadReminders
    );
}

// Format reminder date
function formatReminderDate(dateString) {
    if (!dateString) {
        return "Date unavailable";
    }

    const date = new Date(dateString + "T00:00:00");

    if (Number.isNaN(date.getTime())) {
        return dateString;
    }

    return date.toLocaleDateString(
        $("language").value === "Telugu"
            ? "te-IN"
            : $("language").value === "Hindi"
                ? "hi-IN"
                : "en-IN",
        {
            year: "numeric",
            month: "long",
            day: "numeric"
        }
    );
}

// Load saved reminders
async function loadReminders() {
    createReminderSection();

    $("reminderStatus").textContent =
        "Loading saved deadlines...";

    $("dueReminderList").innerHTML = "";

    $("allReminderList").innerHTML = "";

    try {
        const [allResponse, dueResponse] = await Promise.all([
            fetch("/api/reminders"),
            fetch("/api/reminders/due")
        ]);

        const allData = await allResponse.json();

        const dueData = await dueResponse.json();

        if (!allResponse.ok || !dueResponse.ok) {
            throw new Error(
                allData.detail ||
                dueData.detail ||
                "Could not load reminders."
            );
        }

        const allReminders = allData.reminders || [];

        const dueReminders = dueData.reminders || [];

        $("reminderStatus").textContent =
            allReminders.length === 0
                ? "No saved deadlines yet. Upload a document containing a deadline to get started."
                : "You have " + allReminders.length +
                  " saved deadline(s).";

        // Reminders due today or within configured reminder window
        if (dueReminders.length > 0) {
            const heading = document.createElement("h3");

            heading.textContent = "🔔 Reminders for Today";

            $("dueReminderList").appendChild(heading);

            dueReminders.forEach(reminder => {
                const card = document.createElement("div");

                card.style.cssText = `
                    padding: 16px;
                    margin: 12px 0;
                    background: #fff3cd;
                    border-left: 5px solid #e0a800;
                    border-radius: 8px;
                `;

                const title = document.createElement("h4");

                title.textContent =
                    reminder.document_name || "Uploaded document";

                const action = document.createElement("p");

                action.textContent =
                    "Action: " + (reminder.action || "Not specified");

                const date = document.createElement("p");

                date.textContent =
                    "Deadline: " +
                    formatReminderDate(reminder.deadline);

                const remaining = document.createElement("p");

                remaining.textContent =
                    reminder.days_remaining === 0
                        ? "Deadline is today!"
                        : reminder.days_remaining + " day(s) remaining.";

                card.append(
                    title,
                    action,
                    date,
                    remaining
                );

                $("dueReminderList").appendChild(card);
            });

        } else {
            $("dueReminderList").textContent =
                "No reminders due today.";
        }

        // All saved deadlines
        allReminders.forEach(reminder => {
            const card = document.createElement("div");

            card.style.cssText = `
                padding: 16px;
                margin: 12px 0;
                border: 1px solid #ddd;
                border-radius: 8px;
            `;

            const title = document.createElement("h4");

            title.textContent =
                reminder.document_name || "Uploaded document";

            const action = document.createElement("p");

            action.textContent =
                "Required action: " + (reminder.action || "Not specified");

            const date = document.createElement("p");

            date.textContent =
                "Deadline: " +
                formatReminderDate(reminder.deadline);

            const reminderSchedule = document.createElement("p");

            reminderSchedule.textContent =
                "Reminder schedule: 3 days and 1 day before deadline.";

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete Deadline";

            deleteButton.style.cssText = `
                background: #c0392b;
                color: white;
                padding: 10px 16px;
                border: none;
                border-radius: 6px;
                cursor: pointer;
            `;

            deleteButton.addEventListener("click", async () => {
                const confirmed = confirm(
                    "Are you sure you want to delete this deadline?"
                );

                if (!confirmed) {
                    return;
                }

                await deleteReminder(reminder.id);
            });

            card.append(
                title,
                action,
                date,
                reminderSchedule,
                deleteButton
            );

            $("allReminderList").appendChild(card);
        });

    } catch (error) {
        console.error("Reminder loading error:", error);

        $("reminderStatus").textContent =
            "Could not load reminders: " + error.message;
    }
}

// Delete a saved reminder
async function deleteReminder(reminderId) {
    try {
        const response = await fetch(
            "/api/reminders/" + reminderId,
            {
                method: "DELETE"
            }
        );

        let data = {};

        try {
            data = await response.json();
        } catch {}

        if (!response.ok) {
            throw new Error(
                data.detail || "Reminder deletion failed."
            );
        }

        status("Deadline deleted successfully.");

        await loadReminders();

    } catch (error) {
        console.error("Delete reminder error:", error);

        status("Could not delete deadline: " + error.message);
    }
}

// Load reminders when page opens
window.addEventListener("DOMContentLoaded", () => {
    createReminderSection();

    loadReminders();
});