import { GoogleGenerativeAI } from '@google/generative-ai';

const MODEL_NAME = 'gemini-1.5-flash';

const getModel = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Gemini API key is missing. Please set VITE_GEMINI_API_KEY in your .env file.');
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: MODEL_NAME });
};

export const analyzeCV = async (cvText, jobDescription) => {
  const prompt = `
    You are an expert HR recruiter AI. I will provide you with a candidate's CV and a Job Description.
    Your task is to analyze the CV against the Job Description and extract structured information.

    Return ONLY a valid JSON object with the following structure (no markdown tags, no backticks, just the raw JSON):
    {
      "name": "Candidate's Full Name (or Unknown)",
      "email": "Candidate's Email (or null)",
      "phone": "Candidate's Phone Number (or null)",
      "skills": ["Skill 1", "Skill 2", ...],
      "experience": "Total years of experience (e.g., '5 years', 'Unknown')",
      "education": "Highest degree or education summary",
      "matchScore": <number between 0 and 100 representing how well the CV matches the JD>,
      "strengths": ["Strength 1", "Strength 2"],
      "weaknesses": ["Weakness 1", "Weakness 2"]
    }

    Job Description:
    ${jobDescription}

    Candidate CV:
    ${cvText}
  `;

  try {
    const model = getModel();
    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();
    // Clean up potential markdown formatting around JSON
    const jsonStr = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('Error in analyzeCV:', error);
    throw new Error('Failed to analyze CV. Please try again.');
  }
};

export const bulkAnalyzeCVs = async (cvs, jobDescription) => {
  // cvs is an array of objects: { name: string, text: string, id: string }
  // To avoid hitting rate limits too hard on free tier or overwhelming context,
  // we'll analyze them one by one. In a real scenario, could batch if context allows.

  const results = [];
  for (const cv of cvs) {
    try {
      const result = await analyzeCV(cv.text, jobDescription);
      results.push({ ...cv, analysis: result });
    } catch (error) {
      console.error(`Error analyzing CV for ${cv.name}:`, error);
      results.push({ ...cv, analysis: null, error: 'Failed to analyze' });
    }
  }
  return results;
};

export const generateInterviewQuestions = async (cvText, jobRole) => {
  const prompt = `
    You are an expert technical interviewer. I will provide a candidate's CV and the Job Role they are applying for.
    Generate 10 personalized interview questions based on their experience and the role.

    Return ONLY a valid JSON object with the following structure:
    {
      "technical": ["Q1", "Q2", "Q3", "Q4", "Q5"],
      "behavioral": ["Q1", "Q2", "Q3"],
      "situational": ["Q1", "Q2"]
    }

    Job Role:
    ${jobRole}

    Candidate CV:
    ${cvText}
  `;

  try {
    const model = getModel();
    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();
    const jsonStr = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('Error in generateInterviewQuestions:', error);
    throw new Error('Failed to generate questions. Please try again.');
  }
};

export const draftEmail = async (candidateName, jobRole, companyName, status, optionalContext = '') => {
  const isAccepted = status === 'accepted';
  const type = isAccepted ? 'acceptance/next steps' : 'rejection';

  const prompt = `
    You are an HR manager at ${companyName}. Write a professional, warm email to ${candidateName} who applied for the ${jobRole} role.
    This is a ${type} email.

    ${optionalContext ? `Additional context to include softly: ${optionalContext}` : ''}

    Return ONLY the email content as plain text, no JSON, no markdown blocks.
    Include a generic subject line at the very top (e.g. Subject: Update on your application for ${jobRole}).
  `;

  try {
    const model = getModel();
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error('Error in draftEmail:', error);
    throw new Error('Failed to draft email. Please try again.');
  }
};
