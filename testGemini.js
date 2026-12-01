
const { generateRecommendations } = require("./services/geminiservice");

const emissionData = {
    transportation: 250,
    electricity: 100,
    food: 80,
    totalEmissions: 430,
    unit: "kg CO2e",
    period: "monthly"
};

const testGemini = async () => {
    try {
        const result = await generateRecommendations(emissionData);

        console.log("AI Recommendations:");
        console.log(result);

    } catch (error) {
        console.error("Gemini API Error:", error.message);
    }
};

testGemini();
