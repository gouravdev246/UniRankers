import fetch from 'node-fetch';

const LEETCODE_GRAPHQL = 'https://leetcode.com/graphql/';

const QUERY = `
query matchedUser($username: String!) {
  matchedUser(username: $username) {
    username
     profile {
            realName
            userAvatar
            birthday
            ranking
            reputation
            websites
            countryName
            company
            school
            skillTags
            aboutMe
            starRating
      }
    submitStats: submitStatsGlobal {
      acSubmissionNum {
        difficulty
        count
        submissions
      }
    }
  }
}
`;

/**
 * getLeetCodeStats(username)
 * Fetches solved problem counts for a LeetCode user.
 */
export async function getLeetCodeStats(username) {
  if (!username) throw new Error('username required');

  const body = {
    query: QUERY,
    variables: { username },
  };

  const res = await fetch(LEETCODE_GRAPHQL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0' // Sometimes needed for LeetCode
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`LeetCode GraphQL error ${res.status}: ${text}`);
  }

  const json = await res.json();
  if (json.errors && json.errors.length) {
    const msg = json.errors.map(e => e.message).join('; ');
    throw new Error(`LeetCode GraphQL errors: ${msg}`);
  }

  const matchedUser = json.data && json.data.matchedUser;
  if (!matchedUser) {
    throw new Error(`User not found: ${username}`);
  }

  const stats = matchedUser.submitStats.acSubmissionNum;
  // acSubmissionNum typically contains counts for 'All', 'Easy', 'Medium', 'Hard'
  const allStats = stats.find(s => s.difficulty === 'All');
  const solvedCount = allStats ? allStats.count : 0;

  return {
    username: matchedUser.username,
    
    profile: matchedUser.profile, // Contains avatar, realName, ranking, etc.
    solvedCount,
    details: stats
  };

}

// async function run (){
//   const run =  await getLeetCodeStats("gouravdev246")
// console.log(run);
// }

// run();