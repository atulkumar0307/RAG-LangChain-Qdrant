require("dotenv").config();

const {
  createCollection,
} = require("../vectorStore/qdrantCollection");

async function testCollection() {
  try {
    await createCollection();
  } catch (error) {
    console.error("Test failed:", error.message);
  }
}

testCollection();
