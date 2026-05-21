let config = {
    minAttendance: 80,
    totalClasses: 50,
    maxQuiz: 100,
    maxAssignment: 100,
    maxMid: 100
};

// Helper to show/hide errors
function showError(inputId, errorId, message, condition) {
    const errorDiv = document.getElementById(errorId);
    if (condition) {
        errorDiv.innerText = message;
        errorDiv.style.display = 'block';
        return true;
    } else {
        errorDiv.style.display = 'none';
        return false;
    }
}


function validateSetup() {
    let isValid = true;
    
    // Min Attendance (0-100)
    const minAttVal = parseFloat(document.getElementById('minAttendance').value);
    const minAttErr = minAttVal < 0 || minAttVal > 100;
    showError('minAttendance', 'minAttendanceError', 'Must be between 0 and 100', minAttErr);
    if (isNaN(minAttVal) || minAttErr) isValid = false;

    // Total Classes (>0)
    const totalClsVal = parseFloat(document.getElementById('totalClasses').value);
    const totalClsErr = totalClsVal <= 0;
    showError('totalClasses', 'totalClassesError', 'Must be greater than 0', totalClsErr);
    if (isNaN(totalClsVal) || totalClsErr) isValid = false;

    // Max Quiz (>=0)
    const maxQVal = parseFloat(document.getElementById('maxQuiz').value);
    const maxQErr = maxQVal < 0;
    showError('maxQuiz', 'maxQuizError', 'Cannot be negative', maxQErr);
    if (isNaN(maxQVal) || maxQErr) isValid = false;

    // Max Assignment (>=0)
    const maxAVal = parseFloat(document.getElementById('maxAssignment').value);
    const maxAErr = maxAVal < 0;
    showError('maxAssignment', 'maxAssignmentError', 'Cannot be negative', maxAErr);
    if (isNaN(maxAVal) || maxAErr) isValid = false;

    // Max Mid (>=0)
    const maxMVal = parseFloat(document.getElementById('maxMid').value);
    const maxMErr = maxMVal < 0;
    showError('maxMid', 'maxMidError', 'Cannot be negative', maxMErr);
    if (isNaN(maxMVal) || maxMErr) isValid = false;

    document.getElementById('setupContinueBtn').disabled = !isValid;
    return isValid;
}


function goToPrediction() {
    config.minAttendance = parseFloat(document.getElementById('minAttendance').value);
    config.totalClasses = parseFloat(document.getElementById('totalClasses').value);
    config.maxQuiz = parseFloat(document.getElementById('maxQuiz').value);
    config.maxAssignment = parseFloat(document.getElementById('maxAssignment').value);
    config.maxMid = parseFloat(document.getElementById('maxMid').value);

    // Set max attributes for prediction inputs
    document.getElementById('classesAttended').max = config.totalClasses;
    document.getElementById('quizScore').max = config.maxQuiz;
    document.getElementById('assignmentScore').max = config.maxAssignment;
    document.getElementById('midScore').max = config.maxMid;

    document.getElementById('setupStage').style.display = 'none';
    document.getElementById('predictStage').style.display = 'block';
}

function goToSetup() {
    document.getElementById('setupStage').style.display = 'block';
    document.getElementById('predictStage').style.display = 'none';
}

function updateAttendanceBadge() {
    const input = document.getElementById('classesAttended');
    let attended = parseFloat(input.value);
    const badge = document.getElementById('attendanceBadge');
    
    // Hide badge if empty/invalid
    if (isNaN(attended) || input.value === "") {
        badge.style.display = 'none';
        validateAll();
        return;
    }

    const percentage = (attended / config.totalClasses) * 100;

    if (attended >= 0) {
        badge.style.display = 'inline-block';
        badge.innerText = `Calculated Attendance: ${percentage.toFixed(1)}%`;
        
        if (percentage < config.minAttendance) {
            badge.className = 'badge-danger';
        } else {
            badge.className = 'badge-success';
        }
    } else {
        badge.style.display = 'none';
    }
    
    validateAll();
}


function validateAll() {
    let isValid = true;
    
    // Age (Positive only)
    const ageVal = parseFloat(document.getElementById('age').value);
    const ageErr = ageVal < 0;
    showError('age', 'ageError', 'Age cannot be negative', ageErr);
    if (isNaN(ageVal) || ageErr) isValid = false;


    // Classes Attended (0 - Total Classes)
    const attVal = parseFloat(document.getElementById('classesAttended').value);
    const attErr = attVal < 0 || attVal > config.totalClasses;
    showError('classesAttended', 'attendanceError', `Must be between 0 and ${config.totalClasses}`, attErr);
    if (isNaN(attVal) || attErr) isValid = false;

    // Quiz (0 - Max Quiz)
    const qVal = parseFloat(document.getElementById('quizScore').value);
    const qErr = qVal < 0 || qVal > config.maxQuiz;
    showError('quizScore', 'quizError', `Must be between 0 and ${config.maxQuiz}`, qErr);
    if (isNaN(qVal) || qErr) isValid = false;

    // Assignment (0 - Max Assignment)
    const aVal = parseFloat(document.getElementById('assignmentScore').value);
    const aErr = aVal < 0 || aVal > config.maxAssignment;
    showError('assignmentScore', 'assignmentError', `Must be between 0 and ${config.maxAssignment}`, aErr);
    if (isNaN(aVal) || aErr) isValid = false;

    // Mid (0 - Max Mid)
    const mVal = parseFloat(document.getElementById('midScore').value);
    const mErr = mVal < 0 || mVal > config.maxMid;
    showError('midScore', 'midError', `Must be between 0 and ${config.maxMid}`, mErr);
    if (isNaN(mVal) || mErr) isValid = false;

    // Study Hours (0 - 24)
    const studyHoursVal = parseFloat(document.getElementById('studyHours').value);
    const studyHoursErr = studyHoursVal < 0 || studyHoursVal > 24;
    showError('studyHours', 'studyHoursError', 'Must be between 0 and 24 hours', studyHoursErr);
    if (isNaN(studyHoursVal) || studyHoursErr) isValid = false;

    // Sleep Hours (0 - 24)
    const sleepHoursVal = parseFloat(document.getElementById('sleepHours').value);
    const sleepHoursErr = sleepHoursVal < 0 || sleepHoursVal > 24;
    showError('sleepHours', 'sleepHoursError', 'Must be between 0 and 24 hours', sleepHoursErr);
    if (isNaN(sleepHoursVal) || sleepHoursErr) isValid = false;

    document.getElementById('predictBtn').disabled = !isValid;
    return isValid;
}


async function predict() {
    if (!validateAll()) return;

    const btn = document.getElementById('predictBtn');
    const resultCard = document.getElementById('resultCard');

    btn.disabled = true;
    resultCard.style.display = 'none';

    try {
        const attended = parseFloat(document.getElementById('classesAttended').value) || 0;
        const attendance = (attended / config.totalClasses) * 100;

        const data = {
            gender: document.getElementById('gender').value,
            age: parseFloat(document.getElementById('age').value),
            attendance: attendance,
            quiz: parseFloat(document.getElementById('quizScore').value) || 0,
            assignment: parseFloat(document.getElementById('assignmentScore').value) || 0,
            mid: parseFloat(document.getElementById('midScore').value) || 0,
            internet: document.getElementById('internet').value,
            study_hours: parseFloat(document.getElementById('studyHours').value) || 0,
            sleep_hours: parseFloat(document.getElementById('sleepHours').value) || 0,
            family_income: document.getElementById('familyIncome').value
        };

        const response = await fetch('/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok && result.status === "success") {
            const score = result.prediction;
            document.getElementById('predictedScore').innerText = score;
            
            // Performance Level and Description
            const level = document.getElementById('performanceLevel');
            const desc = document.getElementById('resultDescription');
            
            if (score >= 85) {
                level.innerText = "High Distinction (A+)";
                desc.innerText = "Exceptional performance! The student is highly likely to excel in the final exam.";
            } else if (score >= 70) {
                level.innerText = "Credit Pass (B)";
                desc.innerText = "Good performance. The student is on track for a strong result.";
            } else if (score >= 50) {
                level.innerText = "Pass (C)";
                desc.innerText = "Satisfactory performance. The student is likely to pass, but could improve.";
            } else {
                level.innerText = "Low Score (D/F)";
                desc.innerText = "Unsatisfactory performance. Additional support and study are highly recommended.";
            }

            // Handle Match Status
            const matchStatus = document.getElementById('matchStatus');
            matchStatus.style.display = result.is_exact ? 'inline-block' : 'none';

            resultCard.style.display = 'block';
        } else {
            alert("Error: " + (result.error || "Unknown error"));
        }

    } catch (err) {
        console.error(err);
        alert("Connection failed. Check Flask server.");
    }

    btn.disabled = false;
}

// Initialize validation states
validateSetup();
validateAll();