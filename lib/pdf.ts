import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';

export interface EnrollmentPdfRow {
  studentName: string;
  classType: string;
  batchName: string;
  courseDate: string;
  enrolledOn: string;
  status: string;
}

/**
 * Generates a branded, print-ready PDF of enrolled students and triggers a
 * download. Used by the admin Enrollments page to export a class roster.
 */
export function exportEnrollmentsPdf({
  schoolName,
  scopeLabel,
  rows,
  fileName,
}: {
  schoolName: string;
  scopeLabel: string;
  rows: EnrollmentPdfRow[];
  fileName: string;
}) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const generatedAt = new Date().toLocaleString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  autoTable(doc, {
    head: [['#', 'Student Name', 'Class Type', 'Batch', 'Course Date', 'Enrolled On', 'Status']],
    body: rows.map((r, i) => [
      String(i + 1),
      r.studentName,
      r.classType,
      r.batchName,
      r.courseDate,
      r.enrolledOn,
      r.status,
    ]),
    startY: 96,
    margin: { top: 96, left: 32, right: 32, bottom: 40 },
    styles: { font: 'helvetica', fontSize: 9, cellPadding: 6, lineColor: [225, 228, 232], lineWidth: 0.5 },
    headStyles: { fillColor: [17, 24, 39], textColor: 255, fontStyle: 'bold', fontSize: 9 },
    alternateRowStyles: { fillColor: [248, 249, 251] },
    columnStyles: {
      0: { cellWidth: 28, halign: 'center' },
      6: { cellWidth: 70, halign: 'center' },
    },
    didDrawPage: () => {
      // Header, redrawn on every page.
      doc.setFillColor(17, 24, 39);
      doc.rect(0, 0, pageWidth, 64, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text(schoolName, 32, 30);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(210, 214, 220);
      doc.text('Student Enrollment Report', 32, 47);

      doc.setFontSize(9);
      doc.setTextColor(210, 214, 220);
      doc.text(`Generated ${generatedAt}`, pageWidth - 32, 30, { align: 'right' });
      doc.text(`Total students: ${rows.length}`, pageWidth - 32, 44, { align: 'right' });

      // Scope subtitle bar (which class/batch this export covers).
      doc.setFillColor(243, 244, 246);
      doc.rect(0, 64, pageWidth, 22, 'F');
      doc.setTextColor(55, 65, 81);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(scopeLabel, 32, 79);

      // Footer with page number.
      const pageCount = doc.getNumberOfPages();
      const pageNum = doc.getCurrentPageInfo().pageNumber;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(150, 155, 162);
      doc.text(`Page ${pageNum} of ${pageCount}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 18, { align: 'center' });
    },
  });

  doc.save(fileName);
}
