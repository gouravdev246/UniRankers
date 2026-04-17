frontend/
│
├── public/
│   ├── images/
│   ├── icons/
│   └── logo.png
│
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.js
│   │   │   ├── register/
│   │   │   │   └── page.js
│   │   │
│   │   ├── (main)/
│   │   │   ├── layout.js
│   │   │   ├── page.js                # Dashboard / Feed
│   │   │   ├── leaderboard/
│   │   │   │   └── page.js
│   │   │   ├── profile/
│   │   │   │   ├── page.js
│   │   │   │   └── edit/
│   │   │   │       └── page.js
│   │   │   ├── teams/
│   │   │   │   └── page.js
│   │   │   ├── mentorship/
│   │   │   │   └── page.js
│   │   │   └── settings/
│   │   │       └── page.js
│   │   │
│   │   ├── layout.js
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Modal.jsx
│   │   │   └── Loader.jsx
│   │   │
│   │   ├── layout/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── Footer.jsx
│   │   │
│   │   ├── auth/
│   │   │   ├── LoginForm.jsx
│   │   │   └── RegisterForm.jsx
│   │   │
│   │   ├── profile/
│   │   │   ├── ProfileCard.jsx
│   │   │   ├── ProfileForm.jsx
│   │   │   └── AchievementList.jsx
│   │   │
│   │   ├── ranking/
│   │   │   ├── LeaderboardTable.jsx
│   │   │   ├── RankCard.jsx
│   │   │   └── FilterTabs.jsx
│   │   │
│   │   ├── post/
│   │   │   ├── PostCard.jsx
│   │   │   ├── PostForm.jsx
│   │   │   ├── CommentSection.jsx
│   │   │   └── LikeButton.jsx
│   │   │
│   │   ├── team/
│   │   │   ├── TeamCard.jsx
│   │   │   ├── TeamForm.jsx
│   │   │   └── JoinRequest.jsx
│   │   │
│   │   └── mentorship/
│   │       ├── MentorCard.jsx
│   │       ├── MentorForm.jsx
│   │       └── RequestButton.jsx
│   │
│   ├── services/                 # API calls
│   │   ├── api.js
│   │   ├── auth.service.js
│   │   ├── profile.service.js
│   │   ├── ranking.service.js
│   │   ├── post.service.js
│   │   ├── team.service.js
│   │   └── mentorship.service.js
│   │
│   ├── store/                   # Zustand (recommended)
│   │   ├── authStore.js
│   │   ├── userStore.js
│   │   ├── rankingStore.js
│   │   └── postStore.js
│   │
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useFetch.js
│   │   ├── useDebounce.js
│   │   └── useRanking.js
│   │
│   ├── utils/
│   │   ├── constants.js
│   │   ├── helpers.js
│   │   └── format.js
│   │
│   ├── styles/
│   │   └── tailwind.css
│   │
│   └── middleware.js           # route protection
│
├── .env.local
├── next.config.js
├── tailwind.config.js
├── jsconfig.json
└── package.json