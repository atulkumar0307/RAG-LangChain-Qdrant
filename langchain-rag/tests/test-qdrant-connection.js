
require("dotenv").config();

const qdrantClient = require("../vectorStore/qdrantClient");

async function testConnection() {
  try {
    const response = await qdrantClient.getCollections();

    console.log("Qdrant connected successfully!");
    console.log("Available collections:");

    console.log(response.collections);
  } catch (error) {
    console.error("Qdrant connection failed:");
    console.error(error.message);
  }
}

testConnection();
