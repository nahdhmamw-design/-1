document.addEventListener('DOMContentLoaded', () => {
  const questions = [
    { id: 'fever', label_ar: 'هل لديك حمى (حرارة مرتفعة)؟', label_en: 'Fever (high temperature)?' },
    { id: 'cough', label_ar: 'هل تعاني من سعال؟', label_en: 'Do you have a cough?' },
    { id: 'sore_throat', label_ar: 'هل لديك ألم في الحلق؟', label_en: 'Sore throat?' },
    { id: 'runny_nose', label_ar: 'هل لديك سيلان أو انسداد في الأنف؟', label_en: 'Runny or blocked nose?' },
    { id: 'sneezing', label_ar: 'هل تعطس كثيرًا؟', label_en: 'Frequent sneezing?' },
    { id: 'itchy_eyes', label_ar: 'هل عيونك تحك أو فيها حكة؟', label_en: 'Itchy or watery eyes?' },
    { id: 'headache', label_ar: 'هل تشعر بصداع؟', label_en: 'Do you have a headache?' },
    { id: 'abdominal_pain', label_ar: 'هل تشعر بألم في البطن/المعدة؟', label_en: 'Abdominal/stomach pain?' },
    { id: 'heartburn', label_ar: 'هل تشعر بحرقة أو طعم حمضي (ارتجاع)؟', label_en: 'Heartburn or acid taste (reflux)?' },
    { id: 'nausea', label_ar: 'هل لديك غثيان أو تقيؤ؟', label_en: 'Nausea or vomiting?' },
    { id: 'diarrhea', label_ar: 'هل تعاني من إسهال؟', label_en: 'Diarrhea?' },
    { id: 'rash', label_ar: 'هل لديك طفح جلدي أو حكة جلدية؟', label_en: 'Skin rash or itching?' },
    { id: 'chest_pain', label_ar: 'هل تشعر بألم في الصدر أو ضيق تنفس؟ (طارئ)', label_en: 'Chest pain or shortness of breath? (urgent)' },
  ];

  const qContainer = document.getElementById('questions');
  questions.forEach(q => {
    const div = document.createElement('div');
    div.className = 'question';
    div.dataset.qid = q.id;
    div.innerHTML = `
      <div class="q-title">${q.label_ar}<br><span style="font-size:12px; color:#54728a">${q.label_en}</span></div>
      <div class="q-actions">
        <button type="button" class="btn yes">نعم<br><span style="font-size:11px; color:#2f667a">Yes</span></button>
        <button type="button" class="btn no">لا<br><span style="font-size:11px; color:#2f667a">No</span></button>
      </div>
    `;
    qContainer.appendChild(div);
  });

  // toggle buttons
  qContainer.addEventListener('click', (e) => {
    if (e.target.closest('.btn')) {
      const btn = e.target.closest('.btn');
      const parent = btn.closest('.question');
      parent.querySelectorAll('.btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }
  });

  function getAnswers() {
    const items = Array.from(document.querySelectorAll('.question'));
    const answers = {};
    items.forEach(div => {
      const id = div.dataset.qid;
      answers[id] = !!div.querySelector('.btn.yes.active');
    });
    return answers;
  }

  function evaluate(age, weight, answers) {
    if (answers.chest_pain) {
      return { emergency: true, message_ar: 'الأعراض قد تشير إلى حالة طارئة — اذهب فورًا للطوارئ أو اتصل بالإسعاف.', message_en: 'Symptoms may indicate an emergency — seek urgent medical care.' };
    }

    const results = [];

    // Allergic rhinitis / allergy
    if ((answers.sneezing || answers.itchy_eyes) && answers.runny_nose && !answers.fever) {
      results.push({
        name_ar: 'حساسية أنف / رمد تحسسي',
        name_en: 'Allergic rhinitis / Allergy',
        why_ar: 'العطس، حكة العين وسيلان الأنف دون حمى تشير عادةً للحساسية.',
        why_en: 'Sneezing, itchy/watery eyes and runny nose without fever usually suggest allergy.',
        meds: [
          { name_ar: 'سيتريزين', name_en: 'Cetirizine', info_ar: '10 mg مرة يومياً للبالغين (>=12 سنة).', info_en: '10 mg once daily for adults (>=12 yrs).' }
        ],
        advice: 'تجنب المحفزات وراجع الصيدلي أو الطبيب لوضع خطة علاجية.'
      });
    }

    // Cold/Flu
    if (answers.fever && (answers.cough || answers.sore_throat)) {
      results.push({
        name_ar: 'نزلة برد / إنفلونزا محتملة',
        name_en: 'Common cold / Influenza (possible)',
        why_ar: 'الحمى مع سعال أو التهاب الحلق شائعة في العدوى الفيروسية التنفسية.',
        why_en: 'Fever with cough or sore throat is common in respiratory viral infections.',
        meds: [
          { name_ar: 'باراسيتامول', name_en: 'Paracetamol', info_ar: '500 mg - 1 g كل 4–6 ساعات عند الحاجة (حد أقصى ~4 g/24h).', info_en: '500 mg - 1 g every 4–6 hrs as needed (max ~4 g/24h).' },
          { name_ar: 'إيبوبروفين', name_en: 'Ibuprofen', info_ar: '200–400 mg كل 4–6 ساعات عند الحاجة (انظر النشرة).', info_en: '200–400 mg every 4–6 hrs as needed (check leaflet).' }
        ],
        advice: 'راحة، سوائل، وفر 48 ساعة للمراقبة؛ استشر الطبيب إذا ساءت الأعراض.'
      });
    }

    // Headache
    if (answers.headache && !answers.fever) {
      results.push({
        name_ar: 'صداع محتمل (توتر/ميغرينا/أسباب متعددة)',
        name_en: 'Headache (tension/migraine/various causes)',
        why_ar: 'الصداع أسباب متعددة منها التوتر أو الجفاف أو مشاكل أخرى.',
        why_en: 'Headache may be due to tension, dehydration, or other causes.',
        meds: [
          { name_ar: 'باراسيتامول', name_en: 'Paracetamol', info_ar: '500 mg - 1 g كل 4–6 ساعات عند الحاجة.', info_en: '500 mg - 1 g every 4–6 hrs as needed.' }
        ],
        advice: 'حاول الراحة، شرب الماء، وتقييم طبي إذا تكرر أو تفاقم.'
      });
    }

    // Gastroenteritis / stomach upset
    if (answers.abdominal_pain && (answers.nausea || answers.diarrhea)) {
      results.push({
        name_ar: 'التهاب معدي معوي أو اضطراب معوي',
        name_en: 'Gastroenteritis / Stomach upset',
        why_ar: 'آلام البطن مع غثيان أو إسهال قد تشير لالتهاب في الجهاز الهضمي.',
        why_en: 'Abdominal pain with nausea/diarrhea may indicate gastroenteritis.',
        meds: [
          { name_ar: 'محلول تعويض السوائل (ORS)', name_en: 'Oral Rehydration Solution', info_ar: 'شرب سوائل مع أملاح لتعويض الفقد.', info_en: 'Drink fluids with salts to prevent dehydration.' }
        ],
        advice: 'تعويض السوائل، راجع الطبيب إذا استمر الإسهال أو ظهر جفاف.'
      });
    }

    // Reflux / heartburn
    if (answers.heartburn || (answers.abdominal_pain && answers.heartburn)) {
      results.push({
        name_ar: 'ارتجاع مريئي محتمل (حرقة)',
        name_en: 'Possible gastroesophageal reflux (heartburn)',
        why_ar: 'الشعور بطعم حمضي أو حرقة متكررة قد يدل على ارتجاع.',
        why_en: 'Acid taste or recurrent heartburn may indicate reflux.',
        meds: [
          { name_ar: 'أوميبرازول', name_en: 'Omeprazole', info_ar: 'جرعة شائعة 20 mg مرة يومياً بعد استشارة الطبيب.', info_en: 'Common dose 20 mg once daily after medical review.' }
        ],
        advice: 'تغيير نمط الحياة مفيد؛ استشر الطبيب لتأكيد التشخيص.'
      });
    }

    // Skin allergy / rash
    if (answers.rash) {
      results.push({
        name_ar: 'طفح جلدي/حساسية جلدية محتملة',
        name_en: 'Possible skin rash / allergic reaction',
        why_ar: 'الطفح والحكة يشيران لرد فعل تحسسي أو التهاب جلدي.',
        why_en: 'Rash and itching suggest allergic reaction or dermatitis.',
        meds: [
          { name_ar: 'سيتريزين', name_en: 'Cetirizine', info_ar: '10 mg يومياً للبالغين (>=12 سنة).', info_en: '10 mg daily for adults (>=12 yrs).' }
        ],
        advice: 'راجع الطبيب لو امتد الطفح أو صاحبته علامات عدوى أو تورم.'
      });
    }

    if (results.length === 0) {
      return { message_ar: 'لم تتطابق الأعراض مع سيناريو محدد في هذه الأداة. استشر مقدم رعاية صحية.', message_en: 'Symptoms did not match a specific scenario in this tool. Consult a healthcare provider.' };
    }

    // add age notes
    results.forEach(r => {
      r.age_note_ar = (age < 12) ? 'للأطفال: الجرعات تعتمد على الوزن—تابع نصيحة الصيدلي/الطبيب.' : (age >= 65) ? 'كبار السن: راجع الطبيب/الصيدلي قبل تناول دواء جديد.' : 'هذه إرشادات عامة للبالغين.';
      r.age_note_en = (age < 12) ? 'Children: doses are weight-based—follow pharmacist/doctor advice.' : (age >= 65) ? 'Elderly: consult doctor/pharmacist before new meds.' : 'General adult guidance.';
    });

    return { results };
  }

  document.getElementById('survey').addEventListener('submit', (e) => {
    e.preventDefault();
    const age = parseInt(document.getElementById('age').value || '0', 10);
    const weight = parseFloat(document.getElementById('weight').value || '0');
    if (!age && age !== 0) { alert('أدخل عمرك'); return; }

    const answers = getAnswers();
    const out = evaluate(age, weight, answers);
    const resEl = document.getElementById('result');
    resEl.style.display = 'block';
    resEl.innerHTML = '';

    if (out.emergency) {
      resEl.innerHTML = `<h3>⚠️ ${out.message_ar}</h3><p style="color:#a33">${out.message_en}</p>`;
      return;
    }

    if (out.results) {
      out.results.forEach(r => {
        const block = document.createElement('div');
        block.style.marginBottom = '12px';
        block.innerHTML = `
          <h3>${r.name_ar} <span style="font-size:13px;color:#2f6f8a">/ ${r.name_en}</span></h3>
          <p><em>لماذا:</em> ${r.why_ar}<br><em style="color:#2f6f8a">Why:</em> ${r.why_en}</p>
          <p><strong>أمثلة أدوية/توجيهات (معلوماتية):</strong></p>
          <ul class="med-list">
            ${r.meds.map(m => `<li><strong>${m.name_ar}</strong> / <strong>${m.name_en}</strong>:<br><span>${m.info_ar}</span><br><span style="color:#2f6f8a">${m.info_en}</span></li>`).join('')}
          </ul>
          <p class="note"><strong>ملاحظة متعلقة بالسن:</strong> ${r.age_note_ar} <br><span style="color:#2f6f8a">${r.age_note_en}</span></p>
          <p style="color:#a33"><strong>تنبيه:</strong> هذه معلومات توعوية فقط—لا تتخذ قرارات دوائية بدون استشارة مختص.</p>
        `;
        resEl.appendChild(block);
      });

      // general tips
      const tips = document.createElement('div');
      tips.innerHTML = `<h4>نصائح عامة / General tips</h4>
        <ul>
          <li>اشرب سوائل كافية — Drink plenty of fluids.</li>
          <li>خذ قسطًا من الراحة — Rest well.</li>
          <li>إذا استمرت الأعراض أو تفاقمت استشر الطبيب — See a doctor if symptoms persist.</li>
        </ul>`;
      resEl.appendChild(tips);
    } else {
      resEl.innerHTML = `<p>${out.message_ar}<br><span style="color:#2f6f8a">${out.message_en}</span></p>`;
    }

    // scroll to result
    resEl.scrollIntoView({behavior:'smooth'});
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    document.getElementById('survey').reset();
    document.querySelectorAll('.btn').forEach(b => b.classList.remove('active'));
    const resEl = document.getElementById('result');
    resEl.style.display = 'none';
    resEl.innerHTML = '';
    window.scrollTo({top:0, behavior:'smooth'});
  });
});
