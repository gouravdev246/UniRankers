'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { animate, createTimeline, utils } from 'animejs';
import s from './Hero.module.css';

// Professional Icons
import HomeIcon from "@mui/icons-material/Home";
import BarChartIcon from "@mui/icons-material/BarChart";
import PersonIcon from "@mui/icons-material/Person";
import PeopleIcon from "@mui/icons-material/People";
import ForumIcon from "@mui/icons-material/Forum";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import SettingsIcon from "@mui/icons-material/Settings";
import NotificationsIcon from "@mui/icons-material/Notifications";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import StarIcon from "@mui/icons-material/Star";
import MilitaryTechIcon from "@mui/icons-material/MilitaryTech";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

/* ─── Tiny inline icons ─── */
const Icon = {
  home:   () => <HomeIcon className={s.navIcon} style={{ fontSize: 16 }} />,
  chart:  () => <BarChartIcon className={s.navIcon} style={{ fontSize: 16 }} />,
  user:   () => <PersonIcon className={s.navIcon} style={{ fontSize: 16 }} />,
  users:  () => <PeopleIcon className={s.navIcon} style={{ fontSize: 16 }} />,
  chat:   () => <ForumIcon className={s.navIcon} style={{ fontSize: 16 }} />,
  prof:   () => <AccountCircleIcon className={s.navIcon} style={{ fontSize: 16 }} />,
  gear:   () => <SettingsIcon className={s.navIcon} style={{ fontSize: 16 }} />,
  bell:   () => <NotificationsIcon className={s.bellIcon} style={{ fontSize: 18 }} />,
  trophy: () => <EmojiEventsIcon style={{ fontSize: 20, color: "#f59e0b" }} />,
  rocket: () => <RocketLaunchIcon className={s.upgradeIcon} style={{ fontSize: 22, color: "#ef4444" }} />,
  mentor: () => <PersonIcon className={s.statIcon} style={{ fontSize: 18, color: "#475569" }} />,
  team:   () => <PeopleIcon className={s.statIcon} style={{ fontSize: 18, color: "#475569" }} />,
  point:  () => <StarIcon className={s.statIcon} style={{ fontSize: 18, color: "#f59e0b" }} />,
  badge:  () => <MilitaryTechIcon className={s.statIcon} style={{ fontSize: 18, color: "#ef4444" }} />,
};

/* ─── SVG Trend Chart ─── */
function TrendChart() {
  const days   = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const values = [220, 195, 210, 185, 170, 190, 247];
  const maxV = 300, minV = 140;
  const w = 340, h = 90;
  const padL = 30, padR = 10, padT = 10, padB = 20;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;

  const pts = values.map((v, i) => ({
    x: padL + (i / (values.length - 1)) * chartW,
    y: padT + ((maxV - v) / (maxV - minV)) * chartH,
    v,
  }));

  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const yTicks = [300, 250, 200, 150];

  return (
    <div className={s.chartArea}>
      <svg className={s.chartSvg} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
        {yTicks.map(t => {
          const y = padT + ((maxV - t) / (maxV - minV)) * chartH;
          return (
            <g key={t}>
              <text x={padL - 4} y={y + 3} className={s.chartYLabel}>{t}</text>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#F1F5F9" strokeWidth="1" />
            </g>
          );
        })}
        <path d={pathD} className={s.chartLine} />
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="4" className={s.chartDot} />
        ))}
        {pts.map((p, i) => (
          <text key={`d${i}`} x={p.x} y={h - 3} className={s.chartLabel}>{days[i]}</text>
        ))}
      </svg>
      <span className={s.chartTooltip} style={{ top: pts[6].y - 22, left: pts[6].x - 14 }}>
        #247
      </span>
    </div>
  );
}

/* ─── Dashboard Preview Card ─── */
function DashboardPreview() {
  return (
    <div className={s.dashboardCard} aria-hidden="true">
      {/* Sidebar */}
      <nav className={s.dashSidebar}>
        <div className={s.dashLogo}>UR</div>
        <div className={`${s.dashNavItem} ${s.active}`}><Icon.home /> Dashboard</div>
        <div className={s.dashNavItem}><Icon.chart /> Rankings</div>
        <div className={s.dashNavItem}><Icon.user /> Mentors</div>
        <div className={s.dashNavItem}><Icon.users /> Teams</div>
        <div className={s.dashNavItem}><Icon.chat /> Feed</div>
        <div className={s.dashNavItem}><Icon.prof /> Profile</div>
        <div className={s.dashNavItem}><Icon.gear /> Settings</div>
      </nav>

      {/* Main content */}
      <div className={s.dashMain}>
        <div className={s.dashHeader}>
          <div>
            <div className={s.welcomeText}>Welcome back,</div>
            <div className={s.userName}>Aman Verma 👋</div>
          </div>
          <div className={s.headerIcons}>
            <Icon.bell />
            <div className={s.avatar} />
          </div>
        </div>

        <div className={s.rankCard}>
          <div>
            <div className={s.rankLabel}>Your Current Rank</div>
            <div className={s.rankNumber}>#247</div>
            <div className={s.rankSub}>of 50,000+ Students</div>
          </div>
          <div className={s.rankBadge}>
            <div className={s.trophyCircle}><Icon.trophy /></div>
            <div className={s.rankPercent}>Top 15%</div>
            <div className={s.rankKeep}>Keep Climbing! 🚀</div>
          </div>
        </div>

        <div className={s.trendCard}>
          <div className={s.trendTitle}>
            Rank Trend <span className={s.trendTitleMuted}>(Last 7 Days)</span>
          </div>
          <TrendChart />
        </div>

        <div className={s.upgradeBanner}>
          <div className={s.upgradeLeft}>
            <Icon.rocket />
            <div>
              <div className={s.upgradeTitle}>Upgrade to Supporter</div>
              <div className={s.upgradeSub}>Get VIP Badge, Priority Matching &amp; More!</div>
            </div>
          </div>
          <button className={s.upgradeBtn}>Become Supporter</button>
        </div>
      </div>

      {/* Quick Stats sidebar */}
      <div className={s.dashStats}>
        <div className={s.statsTitle}>Quick Stats</div>
        {[
          { icon: <Icon.mentor />, label: 'Mentors', value: '5' },
          { icon: <Icon.team />,   label: 'Teams',   value: '2' },
          { icon: <Icon.point />,  label: 'Points',  value: '2.8K' },
          { icon: <Icon.badge />,  label: 'Badges',  value: '12' },
        ].map(st => (
          <div key={st.label} className={s.statItem}>
            {st.icon}
            <div className={s.statLabel}>{st.label}</div>
            <div className={s.statValue}>{st.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   HERO SECTION
   ═══════════════════════════════════════════ */
export default function Hero() {
  const sectionRef = useRef(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("user");
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {}
      }
    }
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    /* ── Anime.js v4 timeline — spring entrance ── */
    const tl = createTimeline({
      defaults: { ease: 'outExpo', duration: 1000 },
    });

    tl
      .add(el.querySelectorAll(`.${s.floatingShape}`), {
        opacity: [0, 1],
        translateY: [30, 0],
        delay: utils.stagger(120),
        duration: 1200,
        ease: 'outElastic(1, .6)',
      })
      .add(el.querySelector(`.${s.badge}`), {
        opacity: [0, 1],
        translateY: [24, 0],
        duration: 800,
      }, '-=900')
      .add(el.querySelectorAll('.hero-headline-word'), {
        opacity: [0, 1],
        translateY: [40, 0],
        delay: utils.stagger(80),
        duration: 900,
      }, '-=700')
      .add(el.querySelector(`.${s.subtext}`), {
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 800,
      }, '-=600')
      .add(el.querySelectorAll(`.${s.ctaPrimary}, .${s.ctaSecondary}`), {
        opacity: [0, 1],
        translateY: [20, 0],
        delay: utils.stagger(100),
        duration: 800,
      }, '-=500')
      .add(el.querySelector(`.${s.dashboardCard}`), {
        opacity: [0, 1],
        translateY: [60, 0],
        scale: [0.92, 1],
        duration: 1100,
        ease: 'outElastic(1, .8)',
      }, '-=800');

    /* ── Gentle floating loop for geometric shapes ── */
    animate(el.querySelectorAll(`.${s.floatingShape}`), {
      translateY: ['0px', '8px'],
      duration: 3000,
      ease: 'inOutSine',
      direction: 'alternate',
      loop: true,
      delay: utils.stagger(400),
    });
  }, []);

  const headlineParts = [
    { text: "A Student-First", accent: false },
    { text: "Ranking & Networking Platfrom", accent: false },
    { text: "For LPU Students", accent: true },
  ];

  return (
    <section ref={sectionRef} className={s.hero} id="hero-section" aria-label="Hero">
      {/* Grid line background effect */}
      <div className={s.gridOverlay} />
      {/* Soft radial glow */}
      <div className={s.glowOrb} />

      {/* Floating decorative shapes */}
      <div className={`${s.floatingShape} ${s.shapeSquare1}`} />
      <div className={`${s.floatingShape} ${s.shapeSquare2}`} />
      <div className={`${s.floatingShape} ${s.shapeTeal}`} />
      <div className={`${s.floatingShape} ${s.shapeDiamond}`}>
        <div className={s.shapeDiamondInner} />
      </div>
      <div className={`${s.floatingShape} ${s.shapeCircle}`} />

      <div className={s.heroInner}>
        {/* ── Left Column ── */}
        <div className={s.heroLeft}>
          <div className={s.badge} style={{ opacity: 0 }}>
            <span className={s.badgeIcon} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              <StarIcon fontSize="inherit" style={{ fontSize: 13 }} />
            </span>
            <span>
              For <span className={s.badgeHighlight}>LPU Students</span>. By LPU Students.
            </span>
          </div>

          <h1 className={s.headline}>
            {headlineParts.map((part, i) => (
              <span key={i} className="hero-headline-word" style={{ display: 'block', opacity: 0 }}>
                {part.accent
                  ? <span className={s.headlineAccent}>{part.text}</span>
                  : part.text}
              </span>
            ))}
          </h1>

          <p className={s.subtext} style={{ opacity: 0 }}>
            Track your rank, connect with toppers, find teammates,
            get mentorship, and grow your future at{' '}
            <span className={s.subtextHighlight}>LPU</span>.
          </p>

          <div className={s.ctaRow}>
            <Link
              href={user ? "/feed" : "/register"}
              className={s.ctaPrimary}
              style={{ opacity: 0, textDecoration: "none" }}
            >
              {user ? "Go to Feed" : "Get Started – It's Free"}
              <ArrowForwardIcon className={s.ctaArrow} style={{ fontSize: 18 }} />
            </Link>
            <Link
              href="/leaderboard"
              className={s.ctaSecondary}
              style={{ opacity: 0, textDecoration: "none" }}
            >
              Explore Rankings
              <BarChartIcon className={s.ctaChart} style={{ fontSize: 18 }} />
            </Link>
          </div>
        </div>

        {/* ── Right Column ── */}
        <div className={s.heroRight}>
          <DashboardPreview />
        </div>
      </div>
    </section>
  );
}
