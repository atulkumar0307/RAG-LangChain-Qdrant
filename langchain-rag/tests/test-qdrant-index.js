require("dotenv").config();

const { createDocumentIdIndex } = require("../vectorStore/qdrantCollection");

async function testIndex() {
  try {
    await createDocumentIdIndex();
  } catch (error) {
    console.error("Test failed:", error.message);
  }
}

testIndex();
