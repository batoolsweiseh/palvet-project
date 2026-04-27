// src/utils/medicalRecordPrint.js
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Generate PDF from medical record data
 * @param {Object} pet - Pet object
 * @param {Object} record - Medical record object
 */
export const generateMedicalRecordPDF = async (pet, record) => {
  try {
    const doc = new jsPDF('p', 'mm', 'a4', true); // Use true for compress
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const petName = pet.name;
    let yPosition = 50;

    // RTL support workaround: jspdf doesn't support RTL well natively without fonts
    // We'll use standard fonts and basic alignment for now

    // Header
    doc.setFillColor(34, 197, 94); // Green-600
    doc.rect(0, 0, pageWidth, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('Medical Record', pageWidth / 2, 20, { align: 'center' });
    doc.setFontSize(14);
    doc.text(`${petName} - ${pet.breed || ''}`, pageWidth / 2, 30, { align: 'center' });

    doc.setTextColor(0, 0, 0);

    // 1. Basic Info
    doc.setFontSize(16);
    doc.text('Basic Information', 20, yPosition);
    yPosition += 10;

    const basicData = [
      ['Weight', `${record.basicInfo.weight || 0} kg`],
      ['Blood Type', record.basicInfo.bloodType || 'N/A'],
      ['Microchip ID', record.basicInfo.microchipId || 'N/A'],
      ['Color', record.basicInfo.color || 'N/A']
    ];

    autoTable(doc, {
      startY: yPosition,
      body: basicData,
      theme: 'plain',
      styles: { fontSize: 10, cellPadding: 2 }
    });

    yPosition = doc.lastAutoTable.finalY + 15;

    // 2. Conditions
    if (record.medicalHistory.conditions.length > 0) {
      doc.setFontSize(16);
      doc.text('Medical Conditions', 20, yPosition);
      yPosition += 8;

      autoTable(doc, {
        startY: yPosition,
        head: [['Condition', 'Date Joined']],
        body: record.medicalHistory.conditions.map(c => [c.name, c.diagnosedDate]),
        headStyles: { fillColor: [34, 197, 94] }
      });
      yPosition = doc.lastAutoTable.finalY + 15;
    }

    // 3. Allergies
    if (record.medicalHistory.allergies.length > 0) {
      doc.setFontSize(16);
      doc.text('Allergies', 20, yPosition);
      yPosition += 8;

      autoTable(doc, {
        startY: yPosition,
        head: [['Allergen', 'Severity']],
        body: record.medicalHistory.allergies.map(a => [a.name, a.severity]),
        headStyles: { fillColor: [239, 68, 68] }
      });
      yPosition = doc.lastAutoTable.finalY + 15;
    }

    // 4. Vaccinations
    if (record.vaccinations.length > 0) {
      if (yPosition > 220) { doc.addPage(); yPosition = 20; }
      doc.setFontSize(16);
      doc.text('Vaccinations', 20, yPosition);
      yPosition += 8;

      autoTable(doc, {
        startY: yPosition,
        head: [['Vaccine', 'Date', 'Next Due']],
        body: record.vaccinations.map(v => [v.name, v.date, v.nextDue || '-']),
        headStyles: { fillColor: [59, 130, 246] }
      });
    }

    // Footer
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.setTextColor(150);
      doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
      doc.text(`Palvet Medical Portal - ${new Date().toLocaleDateString()}`, 20, pageHeight - 10);
    }

    doc.save(`Medical_Record_${petName}.pdf`);
  } catch (err) {
    console.error('PDF Generation Error:', err);
    throw err;
  }
};

/**
 * Print medical record using browser print functionality
 * @param {Object} pet 
 * @param {Object} record 
 */
export const printMedicalRecord = (pet, record) => {
  const printWindow = window.open('', '_blank');
  const html = `
    <html>
      <head>
        <title>السجل الطبي - ${pet.name}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; direction: rtl; padding: 40px; }
          .header { text-align: center; border-bottom: 2px solid #22c55e; padding-bottom: 20px; margin-bottom: 30px; }
          .section { margin-bottom: 30px; }
          h2 { color: #166534; border-right: 4px solid #22c55e; padding-right: 10px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid #e5e7eb; padding: 12px; text-align: right; }
          th { bg-color: #f9fafb; font-weight: bold; }
          .meta { color: #6b7280; font-size: 0.9em; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>السجل الطبي البيطري</h1>
          <p class="meta">تم الاستخراج بتاريخ: ${new Date().toLocaleDateString('ar-PS')}</p>
        </div>

        <div class="section">
          <h2>بيانات الحيوان</h2>
          <table>
            <tr><td>الاسم</td><td>${pet.name}</td><td>النوع</td><td>${pet.species}</td></tr>
            <tr><td>الفصيلة</td><td>${pet.breed}</td><td>العمر</td><td>${pet.age}</td></tr>
            <tr><td>الوزن</td><td>${record.basicInfo.weight} كجم</td><td>فصيلة الدم</td><td>${record.basicInfo.bloodType}</td></tr>
          </table>
        </div>

        <div class="section">
          <h2>الحالات الطبية</h2>
          ${record.medicalHistory.conditions.length > 0 ? `
            <table>
              <thead><tr><th>الحالة</th><th>تاريخ التشخيص</th></tr></thead>
              <tbody>${record.medicalHistory.conditions.map(c => `<tr><td>${c.name}</td><td>${c.diagnosedDate}</td></tr>`).join('')}</tbody>
            </table>
          ` : '<p>لا توجد حالات مسجلة</p>'}
        </div>

        <div class="section">
          <h2>التطعيمات</h2>
          ${record.vaccinations.length > 0 ? `
            <table>
              <thead><tr><th>التطعيم</th><th>التاريخ</th><th>الموعد القادم</th></tr></thead>
              <tbody>${record.vaccinations.map(v => `<tr><td>${v.name}</td><td>${v.date}</td><td>${v.nextDue || '-'}</td></tr>`).join('')}</tbody>
            </table>
          ` : '<p>لا توجد تطعيمات مسجلة</p>'}
        </div>

        <script>
          window.onload = () => { window.print(); window.close(); };
        </script>
      </body>
    </html>
  `;
  printWindow.document.write(html);
  printWindow.document.close();
};
