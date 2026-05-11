import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Set worker to correctly initialize PDF.js in the browser
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).toString();

export const extractTextFromFile = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target.result;

        if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
          const text = await extractTextFromPdf(arrayBuffer);
          resolve(text);
        } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || file.name.endsWith('.docx')) {
          const text = await extractTextFromDocx(arrayBuffer);
          resolve(text);
        } else if (file.type === 'application/msword' || file.name.endsWith('.doc')) {
          // .doc files are tricky client-side. We might try mammoth or just fallback
          try {
            const text = await extractTextFromDocx(arrayBuffer); // sometimes mammoth can handle some doc files
            resolve(text);
          } catch(err) {
             reject(new Error("Legacy .doc files are not fully supported. Please upload a .pdf or .docx file."));
          }
        } else {
          // Fallback for text files
          const decoder = new TextDecoder('utf-8');
          resolve(decoder.decode(arrayBuffer));
        }
      } catch (error) {
        console.error('File extraction error:', error);
        reject(error);
      }
    };

    reader.onerror = (error) => {
      reject(error);
    };

    reader.readAsArrayBuffer(file);
  });
};

const extractTextFromPdf = async (arrayBuffer) => {
  try {
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item) => item.str).join(' ');
      fullText += pageText + '\n';
    }

    return fullText;
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Failed to parse PDF file');
  }
};

const extractTextFromDocx = async (arrayBuffer) => {
  try {
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  } catch (error) {
    console.error('Error parsing DOCX:', error);
    throw new Error('Failed to parse Word document');
  }
};
