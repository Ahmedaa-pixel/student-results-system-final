// ==========================================
// الخطوة 2: الكبسلة وحماية البيانات (Classes & Encapsulation)
// ==========================================
class Student {
    #name;
    #grade1;
    #grade2;
    #grade3;
    #attendance;

    constructor(name, grade1, grade2, grade3, attendance) {
        this.name = name;
        this.grade1 = grade1;
        this.grade2 = grade2;
        this.grade3 = grade3;
        this.attendance = attendance;
    }

    // التحقق من الاسم
    set name(value) {
        if (!value || value.trim() === "") {
            throw new Error("خطأ: يرجى إدخال اسم الطالب، لا يمكن ترك الحقل فارغاً.");
        }
        this.#name = value.trim();
    }
    get name() {
        return this.#name;
    }

    // دالة مساعدة للتحقق من صحة الدرجات والنسب (0 إلى 100)
    #validateScore(value, fieldName) {
        if (value === "" || value === null || value === undefined || isNaN(Number(value))) {
            throw new Error(`خطأ: حقل (${fieldName}) فارغ أو غير صالح.`);
        }
        const num = Number(value);
        if (num < 0 || num > 100) {
            throw new Error(`خطأ: قيمة (${fieldName}) يجب أن تكون محصورة بين 0 و 100.`);
        }
        return num;
    }

    // Setters & Getters للمواد ونسبة الحضور
    set grade1(value) {
        this.#grade1 = this.#validateScore(value, "المادة 1");
    }
    get grade1() {
        return this.#grade1;
    }

    set grade2(value) {
        this.#grade2 = this.#validateScore(value, "المادة 2");
    }
    get grade2() {
        return this.#grade2;
    }

    set grade3(value) {
        this.#grade3 = this.#validateScore(value, "المادة 3");
    }
    get grade3() {
        return this.#grade3;
    }

    set attendance(value) {
        this.#attendance = this.#validateScore(value, "نسبة الحضور");
    }
    get attendance() {
        return this.#attendance;
    }

    // حساب متوسط درجات الطالب
    getAverage() {
        return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
    }

    // تحويل الكائن إلى صيغة قابلة للتخزين في localStorage
    toJSON() {
        return {
            name: this.#name,
            grade1: this.#grade1,
            grade2: this.#grade2,
            grade3: this.#grade3,
            attendance: this.#attendance
        };
    }
}

// ==========================================
// الخطوة 3: التفاعل مع الشاشة واصطياد الأخطاء (DOM & Try/Catch)
// ==========================================
let studentsList = [];

// الإمساك بجميع عناصر الشاشة باستخدام getElementById
const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");
const clearStorageBtn = document.getElementById("clearStorageBtn");

const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsListBox");
const studentsCountBadge = document.getElementById("studentsCountBadge");
const mercyReportBox = document.getElementById("mercyReportBox");

// دالة لعرض قائمة الطلاب على الشاشة
function renderStudentsList() {
    studentsCountBadge.textContent = `${studentsList.length} طلاب`;

    if (studentsList.length === 0) {
        studentsListBox.innerHTML = `<p class="text-muted text-center my-3">لم يتم إضافة أي طلاب حتى الآن.</p>`;
        return;
    }

    studentsListBox.innerHTML = studentsList.map((student, index) => {
        const avg = student.getAverage().toFixed(2);
        return `
            <div class="col-md-6">
                <div class="p-3 rounded-3 student-item-card d-flex justify-content-between align-items-center">
                    <div>
                        <h6 class="fw-bold mb-1 text-dark">${index + 1}. ${student.name}</h6>
                        <small class="text-muted">
                            الدرجات: [${student.grade1}، ${student.grade2}، ${student.grade3}] | الحضور: ${student.attendance}%
                        </small>
                    </div>
                    <span class="badge bg-primary rounded-pill fs-6">${avg}%</span>
                </div>
            </div>
        `;
    }).join("");
}

// حفظ واسترجاع البيانات من localStorage
function saveToStorage() {
    const serialized = studentsList.map(student => student.toJSON());
    localStorage.setItem("studentsResultsData", JSON.stringify(serialized));
}

function loadFromStorage() {
    const savedData = localStorage.getItem("studentsResultsData");
    if (savedData) {
        const parsed = JSON.parse(savedData);
        studentsList = parsed.map(item => new Student(item.name, item.grade1, item.grade2, item.grade3, item.attendance));
        renderStudentsList();
    }
}

// حدث الضغط على زر "إضافة طالب"
addStudentBtn.onclick = function () {
    // إخفاء رسالة الخطأ السابقة إن وجدت
    errorBox.classList.add("d-none");
    errorBox.textContent = "";

    try {
        // أخذ القيم وتخليق كائن جديد (سيقوم حارس الأمان بالتحقق تلقائياً)
        const newStudent = new Student(
            studentNameInput.value,
            grade1Input.value,
            grade2Input.value,
            grade3Input.value,
            attendanceInput.value
        );

        // دفع الكائن إلى المصفوفة وحفظه
        studentsList.push(newStudent);
        saveToStorage();

        // تحديث القائمة على الشاشة
        renderStudentsList();

        // تفريغ حقول الإدخال
        studentNameInput.value = "";
        grade1Input.value = "";
        grade2Input.value = "";
        grade3Input.value = "";
        attendanceInput.value = "";
        studentNameInput.focus();

    } catch (error) {
        // اصطياد الخطأ وعرضه في صندوق رسائل الخطأ باللون الأحمر
        errorBox.textContent = error.message;
        errorBox.classList.remove("d-none");
    }
};

// ==========================================
// الخطوة 4: لجنة الرأفة (Filter, Map, Reduce & Template Literals)
// ==========================================
mercyBtn.onclick = function () {
    // 1. Filter: استخراج الطلاب الذين يقع متوسط درجاتهم بين 40 و 49
    const strugglingStudents = studentsList.filter(student => {
        const avg = student.getAverage();
        return avg >= 40 && avg <= 49;
    });

    // شرط منع القسمة على صفر إذا لم يكن هناك طلاب متعثرون
    if (strugglingStudents.length === 0) {
        mercyReportBox.innerHTML = `
            <div class="alert alert-info mb-0 fw-semibold">
                ℹ️ لا يوجد طلاب متعثرون (متوسط درجاتهم بين 40 و 49) في القائمة الحالية.
            </div>
        `;
        return;
    }

    // 2. Map: إضافة 5 درجات رأفة لمتوسط كل طالب تم استخراجه
    const boostedStudents = strugglingStudents.map(student => {
        const oldAverage = student.getAverage();
        const newAverage = oldAverage + 5;
        return {
            name: student.name,
            oldAverage: oldAverage.toFixed(2),
            newAverage: newAverage
        };
    });

    // 3. Reduce: جمع المتوسطات الجديدة وقسمتها على عددهم لحساب المتوسط العام بعد الرأفة
    const totalNewAverages = boostedStudents.reduce((sum, item) => sum + item.newAverage, 0);
    const overallAverageAfterMercy = (totalNewAverages / boostedStudents.length).toFixed(2);

    // 4. الطباعة على الشاشة باستخدام قوالب النصوص ${}
    const namesBadgesHTML = boostedStudents.map(item => `
        <li class="list-group-item d-flex justify-content-between align-items-center">
            <span class="fw-bold">${item.name}</span>
            <span>
                <span class="text-muted text-decoration-line-through me-2">${item.oldAverage}%</span>
                <span class="badge bg-success fs-6">${item.newAverage.toFixed(2)}% (بعد +5 رأفة)</span>
            </span>
        </li>
    `).join("");

    mercyReportBox.innerHTML = `
        <div class="p-3 rounded-3 mercy-highlight mb-3">
            <div class="row text-center">
                <div class="col-6 border-end">
                    <small class="text-muted d-block">عدد الطلاب المتعثرين</small>
                    <span class="fs-3 fw-bold text-dark">${boostedStudents.length}</span>
                </div>
                <div class="col-6">
                    <small class="text-muted d-block">المتوسط العام بعد الرأفة</small>
                    <span class="fs-3 fw-bold text-success">${overallAverageAfterMercy}%</span>
                </div>
            </div>
        </div>
        <h6 class="fw-bold mb-2">أسماء الطلاب المستفيدين من الرأفة:</h6>
        <ul class="list-group">
            ${namesBadgesHTML}
        </ul>
    `;
};

// زر إضافي لمسح البيانات المخزنة عند الحاجة
clearStorageBtn.onclick = function () {
    localStorage.removeItem("studentsResultsData");
    studentsList = [];
    renderStudentsList();
    mercyReportBox.innerHTML = `<p class="text-muted text-center my-3">تم مسح البيانات. أضف طلاباً جدداً للبدء.</p>`;
    errorBox.classList.add("d-none");
};

// تحميل البيانات المحفوظة عند فتح الصفحة
loadFromStorage();
