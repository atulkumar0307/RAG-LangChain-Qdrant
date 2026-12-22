const {
  RecursiveCharacterTextSplitter,
} = require("@langchain/classic/text_splitter");

const DEFAULT_CHUNK_SIZE = 300;
const DEFAULT_CHUNK_OVERLAP = 30;

async function splitDocuments(
  documents,
  chunkSize = DEFAULT_CHUNK_SIZE,
  chunkOverlap = DEFAULT_CHUNK_OVERLAP
) {
  const chunks = [];

  for (const document of documents) {
    const lines = document.pageContent.split(/\r?\n/);

    let documentTitle = "";
    let currentHeading = "";
    let currentBody = "";

    const sections = [];

    function saveSection() {
      if (currentBody.trim()) {
        sections.push({
          heading: currentHeading,
          body: currentBody.trim(),
        });
      }

      currentHeading = "";
      currentBody = "";
    }

    for (const rawLine of lines) {
      const line = rawLine.trim();

      if (!line) continue;

      if (/^#{1,6}\s/.test(line)) {
        saveSection();

        if (/^#\s/.test(line)) {
          documentTitle = line;
        } else {
          currentHeading = line;
        }
      } else {
        currentBody += (currentBody ? "\n" : "") + line;
      }
    }

    saveSection();

    for (const section of sections) {
      const prefix = [
        documentTitle,
        section.heading,
      ]
        .filter(Boolean)
        .join("\n");

      const availableSize = Math.max(
        100,
        chunkSize - prefix.length - 1
      );

      const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: availableSize,
        chunkOverlap: Math.min(
          chunkOverlap,
          availableSize - 1
        ),
        separators: ["\n\n", "\n", " ", ""],
      });

      const bodyChunks = await splitter.splitText(section.body);

      for (const bodyChunk of bodyChunks) {
        chunks.push({
          ...document,
          pageContent: prefix
            ? `${prefix}\n${bodyChunk}`
            : bodyChunk,
        });
      }
    }
  }

  return chunks;
}

module.exports = { splitDocuments };
