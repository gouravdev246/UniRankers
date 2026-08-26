/**
 * UniRankers Scoring Weights
 * These constants determine how a student's ranking score is calculated.
 */
export const RANKING_WEIGHTS = {
    CGPA_MULTIPLIER: 200,      // cgpa * 100 (Max 1000 pts for 10.0)
    HACKATHON: 150,            // Points per verified hackathon
    PROJECT: 100,              // Points per verified project
    INTERNSHIP: 200,           // Points per verified internship
    CERTIFICATE: 100,           // Points per verified certificate
    LEETCODE_PROBLEM: 10,       // Points per solved LeetCode problem
    HACKERRANK_PROBLEM: 10,     // Points per solved HackerRank problem
    GITHUB_COMMIT: 1,        // Points per GitHub commit
    GITHUB_REPO: 10,          // Points per public GitHub repository
    PLATFORM_POST: 10          // Points per post on UniRankers platform
};

/**
 * Other Global Constants
 */
export const ROLES = {
    STUDENT: 'student',
    TEACHER: 'teacher',
    ADMIN: 'admin',
    MENTOR: 'mentor'
};

export const POST_CATEGORIES = {
    CERTIFICATE: 'certificate',
    HACKATHON: 'hackathon',
    PROJECT: 'project',
    POST: 'post',
    OTHERS: 'others'
};