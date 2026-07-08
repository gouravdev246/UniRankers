import OpenAI from "openai";
import { ENV } from "../config/env.js";
import User from "../models/User.js";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import { fileURLToPath } from "url";
// let text = "Hi, my name is Gaurav. I am currently pursuing computer science engineering at W.Ocean University. My goal is to become a successful sub-tenant engineer and entrepreneur. By the end of this year I definitely can get an internship with a stipend around 30 to 35K and I am highly confident in DSA and FDF and I have several projects. "
function cleanText(text) {
    return text
    .replace(/\s+/g, " ")
    .trim()
    // .slice(0, 8000); // prevent extremely large payloads
}
export async function userTostring(userId){
    try {
        const user = await User.findOne({_id:userId})
        if (!user) {
            console.error(`User with ID ${userId} not found`);
            return "";
        }
        
        const skillsText = (user.skills || []).join(", ");
        const interestsText = (user.interests || []).join(", ");
        
        const profiles = [];
        if (user.codingProfiles?.leetcode?.username) {
            profiles.push(`LeetCode: ${user.codingProfiles.leetcode.username} (Solved: ${user.codingProfiles.leetcode.solvedCount || 0})`);
        }
        if (user.codingProfiles?.hackerrank?.username) {
            profiles.push(`HackerRank: ${user.codingProfiles.hackerrank.username} (Solved: ${user.codingProfiles.hackerrank.solvedCount || 0})`);
        }
        if (user.codingProfiles?.github?.username) {
            profiles.push(`GitHub: ${user.codingProfiles.github.username} (Commits: ${user.codingProfiles.github.totalCommits || 0})`);
        }
        const codingProfilesText = profiles.join(", ") || "None";

        let usertext = ` 
        Name: ${user.name || "N/A"} , 
        Role: ${user.role || "N/A"} ,
        Department: ${user.department || "N/A"} ,
        Semester: ${user.semester || "N/A"} ,
        Year: ${user.year || "N/A"} ,
        CGPA: ${user.cgpa ?? "N/A"} ,
        Skills: ${skillsText || "None"} ,
        Interests: ${interestsText || "None"} ,
        HackathonCount: ${user.hackathonCount || 0} ,
        ProjectCount: ${user.projectCount || 0} ,
        InternshipCount: ${user.internshipCount || 0} ,
        CertificateCount: ${user.certificateCount || 0} ,
        CodingProfiles: ${codingProfilesText} ,
        RankingScore: ${user.rankingScore || 0} ,
        RankByYear: ${user.rankByYear || "N/A"} ,
        RankOverall: ${user.rankOverall || "N/A"} ,
        PostCount: ${user.postCount || 0} ,
        `
        // console.log(cleanText(usertext))
        return cleanText(usertext)
    } catch(err) {
        console.error("Error in userTostring:", err)
        throw err;
    }
}




export const generateEmbedding = async (text) => {
    const client = new OpenAI({
      baseURL: "https://api.studio.nebius.ai/v1/",
      apiKey: ENV.NEBIUS_API_KEY,
    });

  try {

    const cleanedText = cleanText(text);

    const response =
      await client.embeddings.create({
        model: "Qwen/Qwen3-Embedding-8B",
        input: cleanedText,
        encoding_format: "float",
        dimensions : 1059 
      });

    const vector =
      response.data[0].embedding;

    console.log(
      `Embedding generated: ${vector.length} dimensions`
    );
 
    return vector;

  } catch (error) {

    console.error(
      "[Embedding Error]:",
      error.response?.data || error.message
    );

    throw new Error(
      "Failed to generate embedding"
    );
  }
};

// Run test only if executed directly
// if (process.argv[1] === fileURLToPath(import.meta.url)) {
//     (async () => {
//         try {
//             await connectDB();
//             await userTostring("6a46a783b348342f8c437194");
//         } catch (error) {
//             console.error("Test failed:", error);
//         } finally {
//             await mongoose.disconnect();
//             console.log("DB connection closed.");
//         }
//     })();
// }