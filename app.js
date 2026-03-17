/**
 * CV.AI - Main Application Script
 * Gemini AI API Key: gen-lang-client-0815799536
 */

const GEMINI_API_KEY = 'gen-lang-client-0815799536';
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

document.addEventListener('DOMContentLoaded', () => {

    // =========================================================
    // STATE
    // =========================================================
    let currentStep = 1;
    const totalSteps = 4;
    let currentLang = 'ar';
    let currentTemplate = 'classic';
    let photoDataUrl = null;

    // =========================================================
    // TRANSLATIONS
    // =========================================================
    const T = {
        ar: {
            name: 'اسم المرشح',
            job: 'المسمى الوظيفي',
            emailPlaceholder: 'email@example.com',
            phonePlaceholder: '+20 100 000 0000',
            summaryTitle: 'نبذة تعريفية',
            summaryFallback: 'أهلاً بك! أدخل بياناتك في النموذج وستظهر سيرتك الذاتية هنا فوراً.',
            expTitle: 'الخبرات المهنية',
            skillsTitle: 'المهارات',
            eduTitle: 'التعليم',
            langTitle: 'اللغات',
            certTitle: 'الشهادات والدورات',
            degreeFallback: 'الدرجة العلمية',
            yearFallback: 'السنة',
            schoolFallback: 'الجامعة',
            jobFallback: 'المسمى الوظيفي',
            periodFallback: 'الفترة',
            companyFallback: 'الشركة',
            btnNext: 'التالي',
            btnCreate: 'إنشاء السيرة الذاتية',
            btnPrev: 'السابق',
        },
        en: {
            name: 'Full Name',
            job: 'Job Title',
            emailPlaceholder: 'email@example.com',
            phonePlaceholder: '+1 234 567 8900',
            summaryTitle: 'Professional Summary',
            summaryFallback: 'Enter your details in the form to see your CV here in real time.',
            expTitle: 'Work Experience',
            skillsTitle: 'Skills',
            eduTitle: 'Education',
            langTitle: 'Languages',
            certTitle: 'Certifications & Courses',
            degreeFallback: 'Degree',
            yearFallback: 'Year',
            schoolFallback: 'University / Institution',
            jobFallback: 'Job Title',
            periodFallback: 'Period',
            companyFallback: 'Company',
            btnNext: 'Next',
            btnCreate: 'Generate CV',
            btnPrev: 'Previous',
        }
    };

    // =========================================================
    // ELEMENT REFS
    // =========================================================
    const inputFullName = document.getElementById('fullName');
    const inputJobTitle = document.getElementById('jobTitle');
    const inputEmail = document.getElementById('email');
    const inputPhone = document.getElementById('phone');
    const inputLocation = document.getElementById('location');
    const inputLinkedin = document.getElementById('linkedin');
    const inputSummary = document.getElementById('summary');
    const inputSkills = document.getElementById('skills');
    const inputLanguages = document.getElementById('languages');
    const inputCertifications = document.getElementById('certifications');

    const previewName = document.getElementById('preview-name');
    const previewJob = document.getElementById('preview-job');
    const previewEmail = document.getElementById('preview-email');
    const previewPhone = document.getElementById('preview-phone');
    const previewLocation = document.getElementById('preview-location');
    const previewLinkedin = document.getElementById('preview-linkedin');
    const previewSummary = document.getElementById('preview-summary');
    const cvPreview = document.getElementById('cv-preview');

    const btnNext = document.getElementById('btn-next');
    const btnPrev = document.getElementById('btn-prev');
    const btnDownload = document.getElementById('btn-download');
    const btnLangAr = document.getElementById('btn-lang-ar');
    const btnLangEn = document.getElementById('btn-lang-en');
    const progressFill = document.getElementById('progress-fill');

    const photoInput = document.getElementById('photo-input');
    const photoPreview = document.getElementById('photo-preview');
    const btnUploadPhoto = document.getElementById('btn-upload-photo');
    const cvPhotoWrap = document.getElementById('cv-photo-wrap');
    const cvPhotoImg = document.getElementById('cv-photo-img');

    const btnGenSummary = document.getElementById('btn-gen-summary');
    const summaryTyping = document.getElementById('summary-typing');

    const btnAiAnalyze = document.getElementById('btn-ai-analyze');
    const aiResults = document.getElementById('ai-results');
    const aiFeedbackText = document.getElementById('ai-feedback-text');
    const aiKeywordsList = document.getElementById('ai-keywords-list');
    const btnApplyKeywords = document.getElementById('btn-apply-keywords');
    const aiScoreNum = document.getElementById('ai-score-num');
    const ringFillEl = document.getElementById('ring-fill-el');

    const toast = document.getElementById('toast');

    // =========================================================
    // TOAST
    // =========================================================
    function showToast(msg, type = 'info') {
        toast.textContent = msg;
        toast.className = `toast ${type} show`;
        setTimeout(() => { toast.classList.remove('show'); }, 3500);
    }

    // =========================================================
    // PHOTO UPLOAD
    // =========================================================
    function triggerPhotoUpload() {
        photoInput.click();
    }

    btnUploadPhoto.addEventListener('click', triggerPhotoUpload);
    document.getElementById('photo-upload-area').addEventListener('click', triggerPhotoUpload);

    photoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            photoDataUrl = ev.target.result;
            photoPreview.classList.add('has-image');
            photoPreview.innerHTML = `<img src="${photoDataUrl}" alt="Photo">`;

            cvPhotoImg.src = photoDataUrl;
            cvPhotoWrap.style.display = 'block';
            showToast('✅ تم رفع الصورة بنجاح', 'success');
            lucide.createIcons();
        };
        reader.readAsDataURL(file);
    });

    // =========================================================
    // LIVE PREVIEW UPDATE
    // =========================================================
    function updatePreview() {
        const t = T[currentLang];

        previewName.textContent = inputFullName.value.trim() || t.name;
        previewJob.textContent = inputJobTitle.value.trim() || t.job;

        previewEmail.innerHTML = `<i data-lucide="mail"></i> ${inputEmail.value.trim() || t.emailPlaceholder}`;
        previewPhone.innerHTML = `<i data-lucide="phone"></i> ${inputPhone.value.trim() || t.phonePlaceholder}`;

        const loc = inputLocation.value.trim();
        if (loc) {
            previewLocation.style.display = 'inline-flex';
            previewLocation.querySelector('.loc-text').textContent = loc;
        } else {
            previewLocation.style.display = 'none';
        }

        const linkedin = inputLinkedin.value.trim();
        if (linkedin) {
            previewLinkedin.style.display = 'inline-flex';
            previewLinkedin.querySelector('.link-text').textContent = linkedin;
        } else {
            previewLinkedin.style.display = 'none';
        }

        previewSummary.textContent = inputSummary.value.trim() || t.summaryFallback;

        // Section Titles
        document.getElementById('title-summary').textContent = t.summaryTitle;
        document.getElementById('title-experience').textContent = t.expTitle;
        document.getElementById('title-skills').textContent = t.skillsTitle;
        document.getElementById('title-education').textContent = t.eduTitle;
        if (document.getElementById('title-languages')) {
            document.getElementById('title-languages').textContent = t.langTitle;
        }
        if (document.getElementById('title-certifications')) {
            document.getElementById('title-certifications').textContent = t.certTitle;
        }

        // Skills
        const skillsInput = inputSkills.value;
        const skillsContainer = document.getElementById('preview-skills');
        skillsContainer.innerHTML = '';
        if (skillsInput.trim()) {
            skillsInput.split(',').map(s => s.trim()).filter(s => s).forEach(skill => {
                const span = document.createElement('span');
                span.className = 'cv-skill-tag';
                span.textContent = skill;
                skillsContainer.appendChild(span);
            });
        }

        // Languages
        const langsInput = inputLanguages ? inputLanguages.value : '';
        const langContainer = document.getElementById('preview-languages');
        const langSection = document.getElementById('section-languages');
        if (langsInput.trim()) {
            langSection.style.display = 'block';
            langContainer.innerHTML = '';
            langsInput.split(',').map(l => l.trim()).filter(l => l).forEach(lang => {
                const parts = lang.split('(');
                const name = parts[0].trim();
                const level = parts[1] ? parts[1].replace(')', '').trim() : '';
                const div = document.createElement('div');
                div.className = 'cv-lang-item';
                div.innerHTML = `<span class="cv-lang-name">${name}</span>${level ? `<span class="cv-lang-level">${level}</span>` : ''}`;
                langContainer.appendChild(div);
            });
        } else {
            langSection.style.display = 'none';
        }

        // Certifications
        const certInput = inputCertifications ? inputCertifications.value : '';
        const certContainer = document.getElementById('preview-certifications');
        const certSection = document.getElementById('section-certifications');
        if (certInput.trim()) {
            certSection.style.display = 'block';
            certContainer.innerHTML = '';
            certInput.split(',').map(c => c.trim()).filter(c => c).forEach(cert => {
                const div = document.createElement('div');
                div.className = 'cv-cert-item';
                div.innerHTML = `• ${cert}`;
                certContainer.appendChild(div);
            });
        } else {
            certSection.style.display = 'none';
        }

        // Education
        updateEducationPreview(t);

        // Experience
        updateExperiencePreview(t);

        lucide.createIcons();
    }

    function updateEducationPreview(t) {
        const eduContainer = document.getElementById('preview-education');
        const entries = document.querySelectorAll('.education-entry');
        eduContainer.innerHTML = '';
        entries.forEach(entry => {
            const degree = entry.querySelector('.edu-degree')?.value || '';
            const school = entry.querySelector('.edu-school')?.value || '';
            const year = entry.querySelector('.edu-year')?.value || '';
            const grade = entry.querySelector('.edu-grade')?.value || '';
            if (degree || school || year) {
                const div = document.createElement('div');
                div.className = 'cv-entry';
                div.innerHTML = `
                    <div class="cv-entry-header">
                        <span class="cv-entry-title">${degree || t.degreeFallback}</span>
                        <span class="cv-entry-date">${year || t.yearFallback}</span>
                    </div>
                    <div class="cv-entry-sub">${school || t.schoolFallback}</div>
                    ${grade ? `<div class="cv-entry-desc">${grade}</div>` : ''}
                `;
                eduContainer.appendChild(div);
            }
        });
    }

    function updateExperiencePreview(t) {
        const expContainer = document.getElementById('preview-experience');
        const entries = document.querySelectorAll('.experience-entry');
        expContainer.innerHTML = '';
        entries.forEach(entry => {
            const title = entry.querySelector('.exp-title')?.value || '';
            const company = entry.querySelector('.exp-company')?.value || '';
            const date = entry.querySelector('.exp-date')?.value || '';
            const desc = entry.querySelector('.exp-desc')?.value || '';
            const location = entry.querySelector('.exp-location')?.value || '';
            if (title || company || date || desc) {
                const div = document.createElement('div');
                div.className = 'cv-entry';
                div.innerHTML = `
                    <div class="cv-entry-header">
                        <span class="cv-entry-title">${title || t.jobFallback}</span>
                        <span class="cv-entry-date">${date || t.periodFallback}</span>
                    </div>
                    <div class="cv-entry-sub">${company || t.companyFallback}${location ? ' &bull; ' + location : ''}</div>
                    ${desc ? `<div class="cv-entry-desc">${desc}</div>` : ''}
                `;
                expContainer.appendChild(div);
            }
        });
    }

    // =========================================================
    // LANGUAGE SWITCH
    // =========================================================
    function setLanguage(lang) {
        currentLang = lang;
        if (lang === 'ar') {
            btnLangAr.classList.add('active');
            btnLangEn.classList.remove('active');
            cvPreview.setAttribute('dir', 'rtl');
        } else {
            btnLangEn.classList.add('active');
            btnLangAr.classList.remove('active');
            cvPreview.setAttribute('dir', 'ltr');
        }
        updatePreview();
    }

    btnLangAr.addEventListener('click', () => setLanguage('ar'));
    btnLangEn.addEventListener('click', () => setLanguage('en'));

    // =========================================================
    // LISTEN TO ALL INPUTS
    // =========================================================
    function attachInputListeners() {
        document.querySelectorAll('input, textarea').forEach(el => {
            el.addEventListener('input', updatePreview);
        });
    }

    attachInputListeners();

    // =========================================================
    // ADD / REMOVE ENTRIES (Education & Experience)
    // =========================================================
    function createDynamicEntry(type) {
        const div = document.createElement('div');
        div.className = `entry-card ${type}-entry`;
        div.innerHTML = type === 'education' ? `
            <div class="entry-card-header">
                <i data-lucide="book-open"></i> مؤسسة تعليمية
                <button type="button" class="btn-remove-entry" title="حذف"><i data-lucide="x"></i></button>
            </div>
            <div class="fields-grid">
                <div class="field-group">
                    <label>الدرجة العلمية</label>
                    <input type="text" class="edu-degree" placeholder="بكالوريوس هندسة الحاسبات">
                </div>
                <div class="field-group">
                    <label>الجامعة / المؤسسة</label>
                    <input type="text" class="edu-school" placeholder="جامعة القاهرة">
                </div>
                <div class="field-group">
                    <label>سنة التخرج</label>
                    <input type="text" class="edu-year" placeholder="2023">
                </div>
                <div class="field-group">
                    <label>التقدير (اختياري)</label>
                    <input type="text" class="edu-grade" placeholder="امتياز / 3.8 GPA">
                </div>
            </div>` : `
            <div class="entry-card-header">
                <i data-lucide="building-2"></i> جهة عمل
                <button type="button" class="btn-remove-entry" title="حذف"><i data-lucide="x"></i></button>
            </div>
            <div class="fields-grid">
                <div class="field-group">
                    <label>المسمى الوظيفي</label>
                    <input type="text" class="exp-title" placeholder="مطور ويب">
                </div>
                <div class="field-group">
                    <label>الشركة</label>
                    <input type="text" class="exp-company" placeholder="شركة التقنية">
                </div>
                <div class="field-group">
                    <label>الفترة</label>
                    <input type="text" class="exp-date" placeholder="2021 - الحالي">
                </div>
                <div class="field-group">
                    <label>الموقع</label>
                    <input type="text" class="exp-location" placeholder="القاهرة">
                </div>
                <div class="field-group full">
                    <label>وصف المهام والإنجازات</label>
                    <textarea class="exp-desc" rows="3" placeholder="صف مهامك بدقة..."></textarea>
                </div>
            </div>`;
        return div;
    }

    document.getElementById('btn-add-edu').addEventListener('click', () => {
        const container = document.getElementById('education-container');
        const entry = createDynamicEntry('education');
        container.appendChild(entry);
        lucide.createIcons();
        entry.querySelectorAll('input, textarea').forEach(el => el.addEventListener('input', updatePreview));
        entry.querySelector('.btn-remove-entry').addEventListener('click', () => {
            entry.remove();
            updatePreview();
        });
    });

    document.getElementById('btn-add-exp').addEventListener('click', () => {
        const container = document.getElementById('experience-container');
        const entry = createDynamicEntry('experience');
        container.appendChild(entry);
        lucide.createIcons();
        entry.querySelectorAll('input, textarea').forEach(el => el.addEventListener('input', updatePreview));
        entry.querySelector('.btn-remove-entry').addEventListener('click', () => {
            entry.remove();
            updatePreview();
        });
    });

    // Attach remove to initial entries
    document.querySelectorAll('.btn-remove-entry').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.closest('.entry-card').remove();
            updatePreview();
        });
    });

    // =========================================================
    // TEMPLATE SELECTOR
    // =========================================================
    document.querySelectorAll('.template-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.template-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            currentTemplate = card.dataset.template;
            applyTemplate(currentTemplate);
        });
    });

    function applyTemplate(name) {
        // For now we have one template structure, we adjust colors
        const header = document.querySelector('.cv-classic .cv-header-section');
        if (!header) return;
        if (name === 'classic') {
            header.style.background = 'linear-gradient(135deg, #4f46e5, #7c3aed)';
        } else if (name === 'modern') {
            header.style.background = 'linear-gradient(135deg, #0f172a, #1e293b)';
        } else if (name === 'minimal') {
            header.style.background = 'linear-gradient(135deg, #475569, #64748b)';
        }
        showToast(`✅ تم تطبيق قالب ${name}`);
    }

    // =========================================================
    // STEPPER LOGIC
    // =========================================================
    function updateStepper() {
        const pct = (currentStep / totalSteps) * 100;
        progressFill.style.width = pct + '%';

        btnPrev.disabled = currentStep === 1;

        const t = T[currentLang];
        if (currentStep === totalSteps) {
            btnNext.innerHTML = `${t.btnCreate} <i data-lucide="check-circle"></i>`;
        } else {
            btnNext.innerHTML = `${t.btnNext} <i data-lucide="arrow-left"></i>`;
        }

        for (let i = 1; i <= totalSteps; i++) {
            const stepEl = document.getElementById(`step-${i}`);
            if (stepEl) stepEl.style.display = i === currentStep ? 'block' : 'none';
        }

        document.querySelectorAll('.step-item').forEach(item => {
            const n = parseInt(item.dataset.step);
            item.classList.toggle('active', n === currentStep);
            item.classList.toggle('done', n < currentStep);
        });

        document.querySelectorAll('.step-line').forEach((line, idx) => {
            line.classList.toggle('done', idx < currentStep - 1);
        });

        lucide.createIcons();
    }

    btnNext.addEventListener('click', () => {
        if (currentStep < totalSteps) {
            currentStep++;
            updateStepper();
        } else {
            btnDownload.click();
        }
    });

    btnPrev.addEventListener('click', () => {
        if (currentStep > 1) {
            currentStep--;
            updateStepper();
        }
    });

    // =========================================================
    // GEMINI AI — GENERATE SUMMARY
    // =========================================================
    async function callGemini(prompt) {
        const res = await fetch(GEMINI_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: 0.8,
                    maxOutputTokens: 800,
                }
            })
        });
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err?.error?.message || 'Gemini API error');
        }
        const data = await res.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }

    btnGenSummary.addEventListener('click', async () => {
        const name = inputFullName.value.trim();
        const job = inputJobTitle.value.trim();
        const skills = inputSkills.value.trim();

        if (!job) {
            showToast('⚠️ أدخل المسمى الوظيفي أولاً', 'error');
            return;
        }

        btnGenSummary.disabled = true;
        btnGenSummary.textContent = '...';
        summaryTyping.style.display = 'flex';

        const prompt = `اكتب نبذة تعريفية احترافية لسيرة ذاتية باللغة العربية لشخص اسمه "${name || 'المتقدم'}" يعمل في مجال "${job}". ${skills ? `لديه مهارات في: ${skills}.` : ''} اكتب النبذة في فقرة واحدة من 3-4 جمل، بأسلوب احترافي ومباشر، بدون مقدمات أو تحيات، فقط النبذة مباشرة.`;

        try {
            const result = await callGemini(prompt);
            // Animate typing
            inputSummary.value = '';
            const chars = result.split('');
            let i = 0;
            const interval = setInterval(() => {
                if (i < chars.length) {
                    inputSummary.value += chars[i++];
                    updatePreview();
                } else {
                    clearInterval(interval);
                    summaryTyping.style.display = 'none';
                    showToast('✅ تم توليد النبذة بواسطة Gemini AI', 'success');
                }
            }, 18);
        } catch (err) {
            summaryTyping.style.display = 'none';
            showToast('❌ خطأ في الاتصال بـ Gemini AI', 'error');
            console.error(err);
        } finally {
            btnGenSummary.disabled = false;
            btnGenSummary.innerHTML = '<i data-lucide="sparkles"></i> توليد بالـ AI';
            lucide.createIcons();
        }
    });

    // =========================================================
    // GEMINI AI — ATS ANALYSIS
    // =========================================================
    btnAiAnalyze.addEventListener('click', async () => {
        const idleEl = btnAiAnalyze.querySelector('.btn-ai-idle');
        const loadingEl = btnAiAnalyze.querySelector('.btn-ai-loading');

        idleEl.style.display = 'none';
        loadingEl.style.display = 'flex';
        btnAiAnalyze.disabled = true;
        aiResults.style.display = 'none';

        const name = inputFullName.value.trim() || 'المتقدم';
        const job = inputJobTitle.value.trim() || 'غير محدد';
        const summary = inputSummary.value.trim() || '';
        const skills = inputSkills.value.trim() || '';

        const prompt = `أنت خبير محترف في تحليل السيرة الذاتية وأنظمة ATS. قَيِّم السيرة الذاتية التالية:
- الاسم: ${name}
- المسمى: ${job}
- النبذة: ${summary || 'لم تُكتب'}
- المهارات: ${skills || 'لم تُحدد'}

أعطني:
1. نقاط ATS من 100 (رقم فقط مثل: 72)
2. تعليق قصير في جملتين عن نقاط القوة والضعف
3. 5 كلمات مفتاحية تقنية مقترحة للمجال (بالإنجليزية)

الرد بالصيغة التالية بالضبط:
SCORE: [رقم]
FEEDBACK: [تعليق]
KEYWORDS: [كلمة1, كلمة2, كلمة3, كلمة4, كلمة5]`;

        try {
            const result = await callGemini(prompt);
            parseAiResults(result);
        } catch (err) {
            showToast('❌ فشل الاتصال بـ Gemini AI', 'error');
            console.error(err);
        } finally {
            idleEl.style.display = 'flex';
            loadingEl.style.display = 'none';
            btnAiAnalyze.disabled = false;
            lucide.createIcons();
        }
    });

    function parseAiResults(text) {
        const scoreMatch = text.match(/SCORE:\s*(\d+)/i);
        const feedbackMatch = text.match(/FEEDBACK:\s*(.+?)(?=KEYWORDS:|$)/is);
        const keywordsMatch = text.match(/KEYWORDS:\s*(.+)/i);

        const score = scoreMatch ? Math.min(parseInt(scoreMatch[1]), 100) : 70;
        const feedback = feedbackMatch ? feedbackMatch[1].trim() : text;
        const keywordsRaw = keywordsMatch ? keywordsMatch[1] : 'Communication, Problem Solving, Teamwork, Agile, Git';
        const keywords = keywordsRaw.split(',').map(k => k.trim()).filter(k => k);

        // Show results
        aiResults.style.display = 'flex';

        // Animate score ring
        aiScoreNum.textContent = '0';
        const circumference = 251.327;
        const offset = circumference - (score / 100 * circumference);

        // Ensure gradient is in SVG
        const svgEl = aiResults.querySelector('svg');
        if (!document.getElementById('scoreGrad')) {
            const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
            defs.innerHTML = `<linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#7c3aed"/>
                <stop offset="100%" stop-color="#06b6d4"/>
            </linearGradient>`;
            svgEl.insertBefore(defs, svgEl.firstChild);
        }

        setTimeout(() => {
            ringFillEl.style.strokeDashoffset = offset;
        }, 100);

        // Count up score
        let count = 0;
        const target = score;
        const duration = 1500;
        const step = target / (duration / 16);
        const counter = setInterval(() => {
            count = Math.min(count + step, target);
            aiScoreNum.textContent = Math.round(count);
            if (count >= target) clearInterval(counter);
        }, 16);

        // Feedback
        aiFeedbackText.textContent = feedback;

        // Keywords
        aiKeywordsList.innerHTML = '';
        keywords.forEach(kw => {
            const span = document.createElement('span');
            span.className = 'ai-keyword-tag';
            span.textContent = kw;
            aiKeywordsList.appendChild(span);
        });

        // Store keywords for apply button
        btnApplyKeywords._keywords = keywords;
        btnApplyKeywords.disabled = false;
        btnApplyKeywords.innerHTML = '<i data-lucide="plus-circle"></i> أضف للمهارات';
        lucide.createIcons();

        showToast('✅ اكتمل التحليل بالذكاء الاصطناعي', 'success');
    }

    btnApplyKeywords.addEventListener('click', () => {
        const kws = btnApplyKeywords._keywords || [];
        const current = inputSkills.value.trim();
        const kwStr = kws.join(', ');
        inputSkills.value = current ? current + (current.endsWith(',') ? ' ' : ', ') + kwStr : kwStr;
        inputSkills.dispatchEvent(new Event('input'));
        btnApplyKeywords.disabled = true;
        btnApplyKeywords.innerHTML = '<i data-lucide="check"></i> تمت الإضافة';
        lucide.createIcons();
        showToast('✅ تمت إضافة الكلمات المفتاحية', 'success');
    });

    // =========================================================
    // PDF DOWNLOAD
    // =========================================================
    btnDownload.addEventListener('click', () => {
        const cvElement = document.getElementById('cv-preview');
        const name = inputFullName.value.trim() || 'cv';

        // Temp fix for print
        cvElement.style.transform = 'none';
        cvElement.style.margin = '0';
        cvElement.style.boxShadow = 'none';

        const opt = {
            margin: 0,
            filename: `${name}_CV.pdf`,
            image: { type: 'jpeg', quality: 0.99 },
            html2canvas: {
                scale: 2,
                useCORS: true,
                letterRendering: true
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        showToast('⏳ جاري تصدير PDF...', 'info');

        html2pdf().set(opt).from(cvElement).save().then(() => {
            cvElement.style.transform = '';
            cvElement.style.margin = '';
            cvElement.style.boxShadow = '0 20px 60px rgba(0,0,0,0.4)';
            showToast('✅ تم تحميل السيرة الذاتية بنجاح!', 'success');
        }).catch(() => {
            cvElement.style.transform = '';
            cvElement.style.margin = '';
            cvElement.style.boxShadow = '0 20px 60px rgba(0,0,0,0.4)';
            showToast('❌ خطأ في تصدير PDF', 'error');
        });
    });

    // =========================================================
    // INITIAL RENDER
    // =========================================================
    updatePreview();
    updateStepper();
    lucide.createIcons();

    console.log('🚀 CV.AI loaded — Powered by Gemini AI');
});
