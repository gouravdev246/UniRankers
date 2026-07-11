import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import User from "../src/models/User.js";
import { generateEmbedding, userTostring } from "../src/services/embeddings.service.js";
import { recalculateUserRanking } from "../src/services/ranking.service.js";

const MALE_NAMES = ["Aarav", "Amit", "Rohan", "Kabir", "Rahul", "Vikram", "Arjun", "Yash", "Aditya", "Gourav", "Abhishek", "Dev", "Kunwar", "Manish", "Nikhil", "Pranav", "Rajat", "Sandeep", "Varun", "Vivek", "Akash", "Deepak", "Gaurav", "Harsh", "Karan", "Piyush", "Rishabh", "Siddharth", "Tushar", "Ayush"];
const FEMALE_NAMES = ["Priya", "Sneha", "Ananya", "Divya", "Pooja", "Meera", "Shruti", "Riya", "Tanisha", "Kriti", "Aditi", "Ishita", "Kavya", "Neha", "Riddhi", "Simran", "Tanvi", "Nisha", "Shreya", "Kajal"];
const LAST_NAMES = ["Sharma", "Patel", "Singh", "Reddy", "Sarkar", "Verma", "Malhotra", "Sen", "Bansal", "Iyer", "Gupta", "Rao", "Nair", "Mehta", "Saxena", "Joshi", "Mishra", "Choudhury", "Sethi", "Kumar", "Pandey", "Das", "Jha", "Prasad", "Roy", "Kapoor", "Dhillon", "Gill", "Bose"];

const HOSTELS = ["BH-1", "BH-2", "BH-3", "BH-4", "BH-5", "BH-6", "GH-1", "GH-2", "GH-3"];
const DEPARTMENTS = ["CSE", "IT", "ECE"];

const SKILL_CLUSTERS = [
  {
    name: "MERN Stack",
    skills: ["React.js", "Node.js", "Express.js", "MongoDB", "JavaScript", "Redux", "Tailwind CSS", "HTML5", "CSS3"],
    interests: ["Web Development", "UI/UX Design", "Open Source", "SaaS Development", "Frontend Engineering"],
    leetcodeBase: 80,
    githubBase: 120,
    projects: 4,
    hackathons: 2
  },
  {
    name: "AI/ML",
    skills: ["Python", "TensorFlow", "PyTorch", "Scikit-Learn", "Machine Learning", "Deep Learning", "Pandas", "NumPy", "Keras"],
    interests: ["Artificial Intelligence", "Data Science", "Neural Networks", "NLP", "Computer Vision"],
    leetcodeBase: 40,
    githubBase: 90,
    projects: 3,
    hackathons: 3
  },
  {
    name: "Java Backend",
    skills: ["Java", "Spring Boot", "Hibernate", "MySQL", "Docker", "REST APIs", "Microservices", "Kafka", "PostgreSQL"],
    interests: ["Backend Architecture", "System Design", "Cloud Computing", "Databases", "API Design"],
    leetcodeBase: 150,
    githubBase: 60,
    projects: 3,
    hackathons: 1
  },
  {
    name: "Flutter",
    skills: ["Dart", "Flutter", "Firebase", "Bloc", "State Management", "Mobile UI", "REST APIs", "Git"],
    interests: ["Mobile App Development", "Cross-Platform Development", "UI/UX", "Product Design", "App Store Optimization"],
    leetcodeBase: 60,
    githubBase: 110,
    projects: 5,
    hackathons: 2
  },
  {
    name: "Cybersecurity",
    skills: ["Ethical Hacking", "Penetration Testing", "Wireshark", "Linux", "Network Security", "Metasploit", "Cryptography", "Nmap"],
    interests: ["InfoSec", "Reverse Engineering", "CTF Challenges", "Network Architecture", "Security Auditing"],
    leetcodeBase: 30,
    githubBase: 40,
    projects: 2,
    hackathons: 1
  },
  {
    name: "Competitive Programming",
    skills: ["C++", "Algorithms", "Data Structures", "STL", "Number Theory", "Graph Theory", "Dynamic Programming", "C"],
    interests: ["Problem Solving", "Mathematical Coding", "Algorithms", "Optimization", "High Performance Computing"],
    leetcodeBase: 400,
    githubBase: 30,
    projects: 1,
    hackathons: 1
  }
];

function getRandomElements(arr, min, max) {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    const count = Math.floor(Math.random() * (max - min + 1)) + min;
    return shuffled.slice(0, count);
}

function generateStudentData(index) {
    // Determine gender randomly
    const isMale = Math.random() > 0.4;
    const firstName = isMale 
        ? MALE_NAMES[Math.floor(Math.random() * MALE_NAMES.length)]
        : FEMALE_NAMES[Math.floor(Math.random() * FEMALE_NAMES.length)];
    const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
    const name = `${firstName} ${lastName}`;
    
    // RegID (8 digits e.g. 12200000 + index)
    const regID = String(12200000 + index);
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${index}@lpu.in`;
    
    // Hostel mapping based on gender
    const genderHostels = isMale 
        ? HOSTELS.filter(h => h.startsWith("BH"))
        : HOSTELS.filter(h => h.startsWith("GH"));
    const hostel = genderHostels[Math.floor(Math.random() * genderHostels.length)];
    
    const department = DEPARTMENTS[Math.floor(Math.random() * DEPARTMENTS.length)];
    
    const year = Math.floor(Math.random() * 4) + 1; // 1 to 4
    const semester = String(year * 2 - (Math.random() > 0.5 ? 1 : 0));
    const cgpa = parseFloat((Math.random() * 3 + 6.8).toFixed(2));
    
    // Select skill cluster
    const cluster = SKILL_CLUSTERS[Math.floor(Math.random() * SKILL_CLUSTERS.length)];
    const skills = getRandomElements(cluster.skills, 3, 6);
    const interests = getRandomElements(cluster.interests, 2, 4);
    
    // Achievement counts based on cluster template
    const projectCount = Math.max(0, cluster.projects + Math.floor(Math.random() * 3) - 1);
    const hackathonCount = Math.max(0, cluster.hackathons + Math.floor(Math.random() * 2) - 1);
    const internshipCount = Math.random() > 0.7 ? 1 : 0;
    const certificateCount = Math.floor(Math.random() * 5);
    const postCount = Math.floor(Math.random() * 10);
    
    // Platform usernames and stats
    const usernameSeed = `${firstName.toLowerCase()}${index}`;
    const codingProfiles = {
        leetcode: {
            username: usernameSeed,
            solvedCount: Math.max(0, cluster.leetcodeBase + Math.floor(Math.random() * 80) - 30)
        },
        hackerrank: {
            username: usernameSeed,
            solvedCount: Math.max(0, Math.floor(Math.random() * 100))
        },
        github: {
            username: usernameSeed,
            totalCommits: Math.max(0, cluster.githubBase + Math.floor(Math.random() * 60) - 20)
        }
    };
    
    return {
        name,
        regID,
        email,
        role: "student",
        password: "$2a$10$UnirankersTestHashPlaceholderForPassword", // dummy hashed password
        department,
        semester,
        year,
        cgpa,
        hostel,
        profileimage: `https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=${firstName}${index}`,
        skills,
        interests,
        hackathonCount,
        projectCount,
        internshipCount,
        certificateCount,
        postCount,
        codingProfiles
    };
}

async function seed() {
    try {
        console.log("🚀 Starting database seeding...");
        await connectDB();
        
        // 1. Clear existing seed students (keep test user Jane Doe if we want, or clear all seed students starting with regID 12200)
        console.log("🧹 Clearing previous test students...");
        const deleteRes = await User.deleteMany({ regID: { $regex: /^1220/ } });
        console.log(`Deleted ${deleteRes.deletedCount} old test student profiles.`);
        
        // 2. Generate 100 student documents
        console.log("generating 100 students data...");
        const studentsData = [];
        for (let i = 1; i <= 100; i++) {
            studentsData.push(generateStudentData(i));
        }
        
        // 3. Bulk insert to DB
        console.log("💾 Bulk inserting students to MongoDB...");
        const users = await User.insertMany(studentsData);
        console.log(`Successfully inserted ${users.length} students.`);
        
        // 4. Run ranking calculation to calculate scores and ranks
        console.log("📊 Running full system ranking recalculation to set scores and ranks...");
        await recalculateUserRanking();
        console.log("Rankings recalculated.");
        
        // 5. Generate and store embeddings sequentially
        console.log("🧠 Generating Nebius AI embeddings for each student (Sequential processing to respect rate limits)...");
        let successCount = 0;
        let failCount = 0;
        
        for (let idx = 0; idx < users.length; idx++) {
            const user = users[idx];
            console.log(`[${idx + 1}/100] Generating embedding for ${user.name} (${user.regID})...`);
            
            try {
                // Fetch updated user to ensure we have the calculated ranks/scores
                const updatedUser = await User.findById(user._id);
                const userString = await userTostring(updatedUser._id);
                const vector = await generateEmbedding(userString);
                
                updatedUser.embedding = {
                    vector: vector,
                    model: "Qwen/Qwen3-Embedding-8B",
                    generatedAt: new Date()
                };
                
                await updatedUser.save();
                successCount++;
            } catch (err) {
                console.error(`❌ Failed for ${user.name} (${user.regID}):`, err.message);
                failCount++;
            }
            
            // Add a tiny sleep to respect API limits
            await new Promise(r => setTimeout(r, 150));
        }
        
        console.log(`\n🎉 Seeding Completed!`);
        console.log(`Successfully seeded: ${successCount} profiles with embeddings.`);
        if (failCount > 0) {
            console.log(`Failed embeddings: ${failCount} profiles.`);
        }
        
    } catch (error) {
        console.error("Critical seeding failure:", error);
    } finally {
        await mongoose.disconnect();
        console.log("DB connection closed.");
    }
}

seed();
