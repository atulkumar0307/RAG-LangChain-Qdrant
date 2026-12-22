
const fs = require("fs/promises");
const path = require("path");
const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");

async function extractText(filePath) {
  const extension = path.extname(filePath).toLowerCase();

  let text = "";

  if (extension === ".txt") {
    text = await fs.readFile(filePath, "utf-8");
  }

  else if (extension === ".pdf") {
    const buffer = await fs.readFile(filePath);
    const parser = new PDFParse({ data: buffer });

    try {
      const result = await parser.getText();
      text = result.text;
    } finally {
      await parser.destroy();
    }
  }

  else if (extension === ".docx") {
    const result = await mammoth.extractRawText({
      path: filePath,
    });

    text = result.value;
  }

  else {
    throw new Error("Unsupported document format");
  }

  if (!text || !text.trim()) {
    throw new Error("No readable text found in the document");
  }

  return text.trim();
}

module.exports = { extractText };
