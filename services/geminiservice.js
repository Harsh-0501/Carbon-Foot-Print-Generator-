
const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const generateRecommendations = async (emissionData) => {

    const prompt = `
        You are an environmental sustainability advisor.

        Analyze the following carbon emission data:
        ${JSON.stringify(emissionData)}

        Based on the provided data:
        1. Summarize the user's carbon footprint.
        2. Identify the largest source of emissions.
        3. Provide 5 practical recommendations to reduce emissions.
        4. Suggest a realistic carbon reduction goal.

        Do not invent emission values.
        Keep the recommendations concise and actionable.
    `;

    const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
        contents: prompt
    });

    return response.text;
};

module.exports = { generateRecommendations };
