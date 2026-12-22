
const path = require("path");
const { extractText } = require("../services/documentExtractor");

async function testExtractor() {
  const files = [
    "test-document.txt",
    "test-document.pdf",
    "test-document.docx",
  ];

  for (const file of files) {
    try {
      const filePath = path.join(
        __dirname,
        "../uploads",
        file
      );

      const text = await extractText(filePath);

      console.log(`\n========== ${file} ==========`);
      console.log("Extraction successful!");
      console.log("Characters:", text.length);
      console.log("Extracted text:\n", text);
    } catch (error) {
      console.error(`\nExtraction failed for ${file}:`, error.message);
    }
  }
}

testExtractor();
