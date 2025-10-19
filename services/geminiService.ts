import { GoogleGenAI, Type } from "@google/genai";
import type { ResumeData, GeneratedResume } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const resumeSchema = {
    type: Type.OBJECT,
    properties: {
        summary: {
            type: Type.STRING,
            description: "A 2-4 sentence professional summary tailored to the user's experience."
        },
        experience: {
            type: Type.ARRAY,
            description: "A list of the user's work experiences.",
            items: {
                type: Type.OBJECT,
                properties: {
                    jobTitle: { type: Type.STRING },
                    company: { type: Type.STRING },
                    dates: { type: Type.STRING, description: "A formatted date range, e.g., 'Jan 2020 - Present'" },
                    bulletPoints: {
                        type: Type.ARRAY,
                        description: "3-5 achievement-oriented bullet points describing responsibilities and accomplishments. Each should start with an action verb.",
                        items: { type: Type.STRING }
                    }
                },
                 required: ["jobTitle", "company", "dates", "bulletPoints"],
            }
        },
        education: {
            type: Type.ARRAY,
            description: "A list of the user's educational qualifications.",
            items: {
                type: Type.OBJECT,
                properties: {
                    degree: { type: Type.STRING },
                    university: { type: Type.STRING },
                    dates: { type: Type.STRING, description: "A formatted date range, e.g., 'Sep 2016 - May 2020'" }
                },
                required: ["degree", "university", "dates"],
            }
        },
        skills: {
            type: Type.ARRAY,
            description: "A list of key technical and soft skills derived from the user's input.",
            items: { type: Type.STRING }
        }
    },
    required: ["summary", "experience", "education", "skills"],
};

export const generateResume = async (data: ResumeData): Promise<GeneratedResume> => {
    const prompt = `
        Based on the following user-provided data, generate a professional resume in JSON format.
        The tone should be professional, confident, and achievement-oriented.
        For each work experience entry from the user, create 3-5 impactful bullet points that start with an action verb and highlight achievements based on their description.
        Summarize the user's skills and experience into a concise professional summary.
        Format all date ranges consistently.

        User Data:
        ---
        ${JSON.stringify(data, null, 2)}
        ---
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: resumeSchema,
                temperature: 0.5,
            }
        });
        
        const jsonText = response.text.trim();
        const parsedResponse = JSON.parse(jsonText);

        if (parsedResponse.summary && Array.isArray(parsedResponse.experience)) {
            return parsedResponse as GeneratedResume;
        } else {
            throw new Error("AI response did not match the expected format.");
        }

    } catch (error) {
        console.error("Error generating resume:", error);
        throw new Error("Failed to generate resume. The AI model might be overloaded. Please try again.");
    }
};

export const humanizeText = async (text: string): Promise<string> => {
    const prompt = `
        Review the following resume text and rewrite it to sound more natural and engaging, while maintaining a professional tone.
        Improve phrasing and word choice for maximum impact. Correct any grammatical errors or awkward sentences.
        Do not add any new information. Only return the rewritten text, with no preamble.

        Original Text:
        ---
        ${text}
        ---
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.7,
            }
        });

        return response.text.trim();

    } catch (error) {
        console.error("Error humanizing text:", error);
        throw new Error("Failed to humanize text.");
    }
};
