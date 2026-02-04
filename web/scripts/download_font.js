
const fs = require('fs');
const https = require('https');
const path = require('path');

const fontUrl = "https://github.com/google/fonts/raw/main/ofl/nanumgothic/NanumGothic-Regular.ttf";
const destPath = path.join(__dirname, 'NanumGothic.ttf');

const file = fs.createWriteStream(destPath);

console.log("Downloading NanumGothic font for PDF generation...");

https.get(fontUrl, function(response) {
  response.pipe(file);
  file.on('finish', function() {
    file.close(() => {
        console.log("✅ Font downloaded successfully: " + destPath);
    });
  });
}).on('error', function(err) { 
  fs.unlink(destPath, () => {}); // Delete the file async. (But we don't check result)
  console.error("❌ Error downloading font: " + err.message);
});
