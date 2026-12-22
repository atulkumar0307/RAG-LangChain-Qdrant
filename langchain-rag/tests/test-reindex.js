require("dotenv").config();

const {
  reindexDocument,
} = require("../services/reindexDocument");

async function testReindex() {
  try {
    const documentId = "17f193c1-45bd-4dbe-b448-ae3a881d13fb";

    const result = await reindexDocument(documentId);

    console.log("\nRe-indexing Result:");
    console.log(result);
  } catch (error) {
    console.error("Re-indexing failed:", error.message);
  }

  process.exit(0);
}

testReindex();
