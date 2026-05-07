const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

function createJudgment(filename, content) {
    const doc = new PDFDocument();
    const filePath = path.join(uploadDir, filename);
    doc.pipe(fs.createWriteStream(filePath));

    doc.fontSize(20).text('IN THE HIGH COURT OF JUSTICE', { align: 'center' });
    doc.moveDown();
    doc.fontSize(14).text(content.title, { align: 'center', underline: true });
    doc.moveDown();
    doc.fontSize(12).text(`Date: ${content.date}`);
    doc.moveDown();
    doc.text('JUDGMENT', { underline: true });
    doc.moveDown();
    doc.text(content.body);
    doc.moveDown();
    doc.text('ORDER:', { underline: true });
    doc.moveDown();
    content.orders.forEach((order, i) => {
        doc.text(`${i + 1}. ${order}`);
    });

    doc.end();
    console.log(`Created: ${filePath}`);
}

const mockJudgments = [
    {
        filename: 'Case_2024_NY_7721_Final_Judgment.pdf',
        title: 'Apex Infrastructure Ltd. v. Ministry of Regional Development',
        date: 'July 12, 2024',
        body: 'This matter concerns the delayed payments for the Regional Highway Project. After reviewing the evidence presented by the Petitioner, Apex Infrastructure Ltd., this Court finds that the Respondent has failed to fulfill its contractual obligations under the 2021 Infrastructure Act.',
        orders: [
            'The Respondent is directed to release the pending disbursement of $14.2M to the Petitioner.',
            'Such payment shall be completed within 30 days from the date of this order.',
            'The Municipal Corporation is ordered to provide a progress report to the court within 2 weeks.',
            'Any party aggrieved by this order may file an appeal within 60 days.'
        ]
    },
    {
        filename: 'Case_2024_JP_00188_Approved.pdf',
        title: 'State of Maharashtra v. Global Environmental Solutions',
        date: 'October 15, 2024',
        body: 'The Respondent, Global Environmental Solutions, is found in violation of the Clean Air Act. The evidence shows consistent non-compliance with the emissions standards set by the Central Pollution Control Board.',
        orders: [
            'The Respondent is hereby mandated to install upgraded filtration systems in all industrial units.',
            'This installation shall be carried out within 90 days.',
            'The Health Department is directed to conduct an independent audit of the surrounding areas within 30 days.',
            'Failure to comply with these directives will result in immediate suspension of the operating license.'
        ]
    }
];

mockJudgments.forEach(j => createJudgment(j.filename, j));
