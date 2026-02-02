const PDFDocument = require('pdfkit');
const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function createPdf() {
  console.log("📄 Fetching data...");
  const { data: trees, error } = await supabase
    .from('trees')
    .select('name, scientific_name, status')
    .order('name');

  if (error) {
    console.error("Error:", error);
    return;
  }

  const doc = new PDFDocument();
  const filename = 'tree_list.pdf';
  const stream = fs.createWriteStream(filename);
  
  doc.pipe(stream);

  // Load a font that supports Korean (Using standard font might fail for Hangul)
  // PDFKit standard fonts don't support Hangul. We need a font file.
  // Setup fallback: Since we might not have a .ttf handy, I will warn the user about font.
  // Actually, without a Korean font, PDFKit won't render Hangul. 
  // I should check if there is a system font or download one?
  // Strategy: Use a known font path if possible or download a lightweight one?
  // Easiest: Use an HTML to PDF approach via Puppeteer? No browser tool is broken.
  // Better: Suggest user simple text file or HTML file to print.
  // Wait, I can try to use a local font if I can find one. Windows: C:/Windows/Fonts/malgun.ttf
  
  const fontPath = 'c:/Windows/Fonts/malgun.ttf'; // Malgun Gothic (Windows default)
  
  try {
      if (fs.existsSync(fontPath)) {
        doc.font(fontPath);
      } else {
        console.warn("⚠️ Korean font not found. Hangul might not render.");
      }
  } catch(e) {
      console.warn("⚠️ Font loading failed:", e);
  }

  doc.fontSize(20).text('🌳 수목 목록 리스트', { align: 'center' });
  doc.moveDown();
  doc.fontSize(12).text(`총 ${trees.length} 개체`, { align: 'right' });
  doc.moveDown();

  let i = 1;
  trees.forEach(tree => {
      doc.fontSize(12).text(`${i}. ${tree.name}  |  ${tree.scientific_name || '-'}  [${tree.status}]`);
      i++;
  });

  doc.end();
  
  stream.on('finish', () => {
      console.log(`✅ PDF Created: ${process.cwd()}\\${filename}`);
  });
}

createPdf();
