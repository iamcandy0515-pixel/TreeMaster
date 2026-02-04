
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Determine output path (root of project or downloads)
const OUTPUT_PATH = path.join(__dirname, '../../TreeMaster_Screen_List.pdf');

function generatePDF() {
    const doc = new PDFDocument({ margin: 50 });

    doc.pipe(fs.createWriteStream(OUTPUT_PATH));

    // Register a Korean font if available, otherwise use standard.
    // PDFKit standard fonts denote Korean characters as empty squares usually.
    // We MUST use a font that supports Korean.
    // Usually we verify fonts.
    // If we don't have a Korean font file, this might be tricky.
    // I can try to use a system font or check if project has one.
    // For now, I will write in English mostly or try to assume standard support (which is risky).
    // WAIT. If I write Korean without a font, it fails.
    // I should check if there are fonts in public/fonts?
    
    // Let's assume English for safety or check for fonts.
    // Project usually has fonts in standard web apps.
    // `web/src/app/globals.css` might define them but pdfkit needs a .ttf/.otf file path.
    
    // I'll list directories to find a font.
    // If not found, I will use English labels mostly to ensure readability.
    
    doc.fontSize(20).text('Tree Master - Screen Inventory', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated Date: ${new Date().toLocaleString()}`, { align: 'right' });
    doc.moveDown(2);

    // --- User Screens ---
    doc.fontSize(16).text('1. User Screens (Public)', { underline: true });
    doc.moveDown();
    
    const userScreens = [
        { name: 'Main Home', path: '/', desc: 'Landing page, User Onboarding, Navigation Hub' },
        { name: 'Tree Detail', path: '/tree/[id]', desc: 'Detailed tree info, learning chapters' },
        { name: 'Scan Mode', path: '/scan', desc: 'QR Code & Image Recognition' },
        { name: 'Quiz Mode', path: '/quiz', desc: 'Gamified learning quizzes' },
        { name: 'Results', path: '/result', desc: 'Quiz scores & learning summary' },
        { name: 'Collection/Compare', path: '/compare', desc: 'User collection & tree comparison' },
    ];

    printTable(doc, userScreens);

    doc.moveDown(2);

    // --- Admin Screens ---
    doc.fontSize(16).text('2. Admin Console (Protected)', { underline: true });
    doc.moveDown();

    const adminScreens = [
        { name: 'Dashboard', path: '/admin', desc: 'System overview, Quick actions, Status' },
        { name: 'Tree Management', path: '/admin/trees', desc: 'CRUD operations for Tree Data' },
        { name: 'Image Sourcing', path: '/admin/sourcing', desc: 'Crawler & Image Upload tools' },
        { name: 'User Management', path: '/admin/users', desc: 'User list, Approvals, Stats' },
        { name: 'Confusion Guide', path: '/admin/confusion', desc: 'manage Similar Species comparisons' },
        { name: 'Data Sync', path: '/admin/sync', desc: 'Offline sync & Backup' },
        { name: 'Settings', path: '/admin/settings', desc: 'Access codes, Global config' },
        { name: 'Login', path: '/admin/login', desc: 'Admin authentication' },
    ];

    printTable(doc, adminScreens);

    doc.end();
    console.log(`✅ PDF Generated: ${OUTPUT_PATH}`);
}

function printTable(doc, items) {
    let y = doc.y;
    const startX = 50;
    
    // Headers
    doc.fontSize(10).font('Helvetica-Bold');
    doc.text('Screen Name', startX, y);
    doc.text('Path', startX + 130, y);
    doc.text('Description', startX + 250, y);
    
    y += 20;
    doc.moveTo(startX, y - 5).lineTo(550, y - 5).stroke();

    // Rows
    doc.font('Helvetica');
    items.forEach(item => {
        doc.text(item.name, startX, y);
        doc.text(item.path, startX + 130, y);
        doc.text(item.desc, startX + 250, y);
        y += 20;
    });
}

generatePDF();
