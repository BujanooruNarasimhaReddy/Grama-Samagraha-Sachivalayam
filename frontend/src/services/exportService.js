import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export function exportToPDF(title, rows, filename = 'grama-sachivalayam-report.pdf') {
  if (!rows || !rows.length) return;
  const doc = new jsPDF({ orientation: 'landscape' });

  doc.setFontSize(14);
  doc.setTextColor(2, 132, 199);
  doc.text('GRAMA SAMAGRAHA SACHIVALAYAM APP', 14, 14);
  doc.setFontSize(11);
  doc.setTextColor(15, 41, 66);
  doc.text(title, 14, 22);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated: ${new Date().toLocaleString()} | Official Village Secretariat Management Report`, 14, 28);

  const columns = Object.keys(rows[0]).map((key) => ({
    header: key.replace(/_/g, ' ').toUpperCase(),
    dataKey: key
  }));

  autoTable(doc, {
    startY: 33,
    columns,
    body: rows.map((r) => {
      const obj = {};
      for (const k of Object.keys(rows[0])) {
        obj[k] = r[k] === null || r[k] === undefined ? '' : String(r[k]);
      }
      return obj;
    }),
    styles: { fontSize: 7.5, cellPadding: 2.5 },
    headStyles: { fillColor: [2, 132, 199] }
  });

  doc.save(filename);
}

export function exportToExcel(title, rows, filename = 'grama-sachivalayam-report.xlsx') {
  if (!rows || !rows.length) return;
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, title.slice(0, 28).replace(/[:\\/?*[\]]/g, ''));
  XLSX.writeFile(workbook, filename);
}
