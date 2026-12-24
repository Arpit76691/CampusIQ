import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Bell,
  Search,
  Menu,
  X,
  Plus,
  Play,
  LogOut,
  ArrowLeftRight,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  ChevronDown,
  Sun,
  Moon,
  Code2,
  Layers,
  Database,
  Globe,
  Cloud,
  Cpu,
} from 'lucide-react';
import { AuthContext } from '../context/authStore';
import { useTheme } from '../context/themeStore';
import BrandMark from './BrandMark';
import CreateContestModal from './CreateContestModal';
import SkillRadar from './SkillRadar';
import ActivityHeatmap from './ActivityHeatmap';
import './Dashboard.css';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview' },
  { id: 'contests', label: 'Contests' },
  { id: 'problems', label: 'Problemset' },
  { id: 'leaderboard', label: 'Standings' },
  { id: 'submissions', label: 'Submissions' },
  { id: 'skills', label: 'Skills' },
  { id: 'analytics', label: 'Analytics' },
];

const DEFAULT_CONTESTS = [
  { id: 1, name: 'Java & Algorithms Championship', subject: 'DSA', difficulty: 'Medium', participants: 342, time: 'Live now', status: 'live' },
  { id: 2, name: 'DBMS Fundamentals Quiz', subject: 'DBMS', difficulty: 'Medium', participants: 215, time: 'Tomorrow, 10:00 AM', status: 'upcoming' },
  { id: 3, name: 'CN Protocol Challenge', subject: 'CN', difficulty: 'Hard', participants: 178, time: 'Nov 20, 2:00 PM', status: 'upcoming' },
  { id: 4, name: 'Cloud Basics Contest', subject: 'CC', difficulty: 'Easy', participants: 290, time: 'Ended', status: 'ended' },
  { id: 5, name: 'FSD React Challenge', subject: 'FSD', difficulty: 'Medium', participants: 410, time: 'Ended', status: 'ended' },
];

const DEFAULT_PROBLEMS = [
  { id: 1, title: 'Two Sum Problem', category: 'DSA', difficulty: 'Easy', points: 100, solvedCount: 1420, acceptance: '84.2%' },
  { id: 2, title: 'Binary Tree Zigzag Traversal', category: 'DSA', difficulty: 'Medium', points: 150, solvedCount: 890, acceptance: '62.5%' },
  { id: 3, title: 'LRU Cache Design', category: 'DSA', difficulty: 'Hard', points: 250, solvedCount: 430, acceptance: '41.1%' },
  { id: 4, title: 'BCNF & 3NF Normalization Checker', category: 'DBMS', difficulty: 'Medium', points: 120, solvedCount: 650, acceptance: '71.8%' },
  { id: 5, title: 'Subnet Mask & IP Routing Calculator', category: 'CN', difficulty: 'Medium', points: 130, solvedCount: 520, acceptance: '68.0%' },
  { id: 6, title: 'Virtual Memory Page Replacement (FIFO vs LRU)', category: 'OS', difficulty: 'Hard', points: 200, solvedCount: 380, acceptance: '48.9%' },
  { id: 7, title: 'Debounce & Throttle Implementation', category: 'FSD', difficulty: 'Medium', points: 110, solvedCount: 980, acceptance: '79.4%' },
];

const DEFAULT_LEADERBOARD = [
  { rank: 1, name: 'Fullstack Tester', batch: 'Faculty', score: 2847, trend: 'up', userId: 3 },
  { rank: 2, name: 'Arpit Verma', batch: 'CSE-A 2025', score: 2650, trend: 'up', userId: 101 },
  { rank: 3, name: 'Priya Sharma', batch: 'CSE-B 2025', score: 2480, trend: 'up', userId: 102 },
  { rank: 4, name: 'Rahul Singh', batch: 'CSE-A 2025', score: 2310, trend: 'down', userId: 103 },
  { rank: 5, name: 'Sneha Patel', batch: 'CSE-C 2025', score: 2190, trend: 'up', userId: 104 },
  { rank: 6, name: 'Dev Anand', batch: 'CSE-B 2025', score: 2050, trend: 'down', userId: 105 },
];

const SKILLS = [
  { id: 'dsa', Icon: Layers, label: 'Data Structures & Algorithms', shortLabel: 'DSA', solved: 134, total: 200, pct: 67, level: 'Advanced' },
  { id: 'dbms', Icon: Database, label: 'Database Systems', shortLabel: 'DBMS', solved: 78, total: 120, pct: 65, level: 'Intermediate' },
  { id: 'cn', Icon: Globe, label: 'Computer Networks', shortLabel: 'CN', solved: 52, total: 100, pct: 52, level: 'Intermediate' },
  { id: 'cc', Icon: Cloud, label: 'Cloud Computing', shortLabel: 'Cloud', solved: 40, total: 90, pct: 44, level: 'Developing' },
  { id: 'fsd', Icon: Code2, label: 'Full Stack Development', shortLabel: 'FSD', solved: 95, total: 150, pct: 63, level: 'Advanced' },
  { id: 'os', Icon: Cpu, label: 'Operating Systems', shortLabel: 'OS', solved: 61, total: 110, pct: 55, level: 'Intermediate' },
];

const DEFAULT_ACTIVITY = [
  { type: 'green', text: <><strong>You</strong> passed <strong>Two Sum Problem</strong> in Java</>, time: '2 minutes ago' },
  { type: 'blue', text: <><strong>Java &amp; Algorithms Championship</strong> is open for submissions</>, time: '15 minutes ago' },
  { type: 'orange', text: <><strong>Priya Sharma</strong> moved ahead in CSE-A/B standings</>, time: '1 hour ago' },
  { type: 'blue', text: <><strong>DBMS Fundamentals Quiz</strong> scheduled for tomorrow 10:00 AM</>, time: '3 hours ago' },
  { type: 'green', text: <><strong>CN Protocol</strong> track milestone unlocked</>, time: 'Yesterday' },
];

const FACULTY_ALL_SUBMISSIONS = [
  { id: 108, studentName: 'Fullstack Tester', problem: 'Two Sum Problem', language: 'Java', status: 'EVALUATED', score: 100, submittedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString() },
  { id: 107, studentName: 'Arpit Verma', problem: 'Two Sum Problem', language: 'Python', status: 'EVALUATED', score: 100, submittedAt: new Date(Date.now() - 1000 * 60 * 18).toISOString() },
  { id: 106, studentName: 'Priya Sharma', problem: 'Binary Tree Zigzag Traversal', language: 'C++', status: 'EVALUATED', score: 95, submittedAt: new Date(Date.now() - 1000 * 60 * 42).toISOString() },
  { id: 105, studentName: 'Rahul Singh', problem: 'LRU Cache Design', language: 'Java', status: 'WRONG_ANSWER', score: 40, submittedAt: new Date(Date.now() - 1000 * 60 * 75).toISOString() },
  { id: 104, studentName: 'Sneha Patel', problem: 'Subnet Mask Calculator', language: 'Python', status: 'EVALUATED', score: 100, submittedAt: new Date(Date.now() - 1000 * 60 * 120).toISOString() },
  { id: 103, studentName: 'Dev Anand', problem: 'BCNF Normalization Checker', language: 'Java', status: 'TIME_LIMIT_EXCEEDED', score: 0, submittedAt: new Date(Date.now() - 1000 * 60 * 180).toISOString() },
];

const SEEDED_USERS = [
  { id: 1, name: 'System Administrator', email: 'admin@campusiq.com', role: 'ADMIN', batch: 'Platform Staff', status: 'ACTIVE' },
  { id: 2, name: 'Prof. Sharma', email: 'tester@campusiq.com', role: 'FACULTY', batch: 'CSE Faculty', status: 'ACTIVE' },
  { id: 3, name: 'Arpit Verma', email: 'arpit@campusiq.com', role: 'STUDENT', batch: 'CSE-A 2025', status: 'ACTIVE' },
  { id: 4, name: 'Priya Sharma', email: 'priya@campusiq.com', role: 'STUDENT', batch: 'CSE-B 2025', status: 'ACTIVE' },
  { id: 5, name: 'Rahul Singh', email: 'rahul@campusiq.com', role: 'STUDENT', batch: 'CSE-A 2025', status: 'ACTIVE' },
  { id: 6, name: 'Test User', email: 'test@campusiq.com', role: 'STUDENT', batch: 'CSE-C 2025', status: 'ACTIVE' },
];

const MICROSERVICES_LIST = [
  { name: 'API Gateway', port: ':8080', tech: 'Gateway Router' },
  { name: 'Auth Service', port: ':8081', tech: 'Identity & JWT' },
  { name: 'Contest Service', port: ':8082', tech: 'Assessments Store' },
  { name: 'Submission Service', port: ':8083', tech: 'Submission Queue' },
  { name: 'Evaluation Service', port: ':8084', tech: 'Code Runner' },
  { name: 'Leaderboard Service', port: ':8085', tech: 'Live Standings' },
  { name: 'Analytics Service', port: ':8086', tech: 'Metrics Aggregator' },
  { name: 'Notification Service', port: ':8087', tech: 'Alert Stream' },
  { name: 'PostgreSQL DB', port: ':5432', tech: 'Primary Store' },
  { name: 'Redis Cache', port: ':6379', tech: 'Standings Cache' },
  { name: 'Event Broker', port: ':9092', tech: 'Judge Bus' },
];

const formatRoleLabel = (r) => (r === 'ADMIN' ? 'Admin' : r === 'FACULTY' ? 'Faculty' : 'Student');

const Dashboard = () => {
  const { user, token, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useTheme();
  const [active, setActive] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [contestFilter, setContestFilter] = useState('all');
  const [problemSearch, setProblemSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [problemDiff, setProblemDiff] = useState('all');
  const navigate = useNavigate();
  const userMenuRef = useRef(null);

  const initialRole = user?.role?.toUpperCase() || 'FACULTY';
  const [viewMode, setViewMode] = useState(initialRole);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [analyticsData, setAnalyticsData] = useState(null);
  const [submissionsList, setSubmissionsList] = useState([]);
  const [cohortSubmissions, setCohortSubmissions] = useState(FACULTY_ALL_SUBMISSIONS);
  const [notificationsList, setNotificationsList] = useState([]);
  const [contestsList, setContestsList] = useState(DEFAULT_CONTESTS);
  const [leaderboardList, setLeaderboardList] = useState(DEFAULT_LEADERBOARD);
  const [directoryUsers, setDirectoryUsers] = useState(SEEDED_USERS);
  const [clusterNodes, setClusterNodes] = useState(
    MICROSERVICES_LIST.map((m) => ({ ...m, status: 'ONLINE' }))
  );

  const userName = user?.name || 'Candidate';
  const initials = userName.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

  useEffect(() => {
    const handleOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSelectNav = (id) => {
    setActive(id);
    setMobileNavOpen(false);
  };

  const handleContestCreated = (newContest) => {
    const mapped = {
      id: newContest.id,
      name: newContest.title,
      subject: newContest.subject || 'CS',
      difficulty: newContest.difficulty
        ? newContest.difficulty.charAt(0).toUpperCase() + newContest.difficulty.slice(1).toLowerCase()
        : 'Medium',
      participants: newContest.maxParticipants || 150,
      time: 'Live now',
      status: 'live',
    };
    setContestsList((prev) => [mapped, ...prev]);
    setActive('contests');
  };

  const handleRoleUpdate = async (targetUserId, newRole) => {
    setDirectoryUsers((prev) =>
      prev.map((u) => (u.id === targetUserId ? { ...u, role: newRole } : u))
    );
    if (!token || token.endsWith('.offline-demo-preview')) return;
    try {
      await axios.patch(
        `${import.meta.env.VITE_API_URL}/auth/users/${targetUserId}/role`,
        { role: newRole },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch {
      // Keep UI responsive; server rollback handled on reload if rejected
    }
  };

  useEffect(() => {
    const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

    axios
      .get(`${import.meta.env.VITE_API_URL}/contests`, { headers: authHeaders })
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          const mapped = res.data.map((c) => ({
            id: c.id,
            name: c.title,
            subject: c.subject || 'CS',
            difficulty: c.difficulty ? c.difficulty.charAt(0) + c.difficulty.slice(1).toLowerCase() : 'Medium',
            participants: c.maxParticipants || 100,
            time: c.status === 'UPCOMING' || c.status === 'ACTIVE' ? 'Live now' : c.status || 'Active',
            status: 'live',
          }));
          setContestsList([...mapped, ...DEFAULT_CONTESTS.slice(1)]);
        }
      })
      .catch(() => {});

    axios
      .get(`${import.meta.env.VITE_API_URL}/analytics/dashboard`, { headers: authHeaders })
      .then((res) => {
        if (res.data && typeof res.data === 'object' && !Array.isArray(res.data)) {
          setAnalyticsData(res.data);
        }
      })
      .catch(() => {});

    const userId = user?.id || 3;
    axios
      .get(`${import.meta.env.VITE_API_URL}/submissions/user/${userId}`, { headers: authHeaders })
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setSubmissionsList(res.data);
        }
      })
      .catch(() => {});

    axios
      .get(`${import.meta.env.VITE_API_URL}/submissions/contest/1`, { headers: authHeaders })
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          const mapped = res.data.map((s) => ({
            id: s.id,
            studentName: `User #${s.userId}`,
            problem: `Problem #${s.problemId}`,
            language: s.language || 'JAVA',
            status: s.verdict || s.status || 'EVALUATED',
            score: s.score ?? 0,
            submittedAt: s.submittedAt,
          }));
          setCohortSubmissions(mapped);
        }
      })
      .catch(() => {});

    axios
      .get(`${import.meta.env.VITE_API_URL}/notifications/user/${userId}`, { headers: authHeaders })
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setNotificationsList(res.data);
        }
      })
      .catch(() => {});

    axios
      .get(`${import.meta.env.VITE_API_URL}/leaderboard/1`, { headers: authHeaders })
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          const mappedLb = res.data.map((e, idx) => ({
            rank: e.rank || idx + 1,
            name: e.username || `User #${e.userId}`,
            batch: e.userId === 3 ? 'Faculty' : 'CSE-A 2025',
            score: Math.round(e.score || 0),
            trend: 'up',
            userId: e.userId,
          }));
          setLeaderboardList(mappedLb);
        }
      })
      .catch(() => {});

    if (user?.role === 'ADMIN' || user?.role === 'FACULTY') {
      axios
        .get(`${import.meta.env.VITE_API_URL}/auth/users`, { headers: authHeaders })
        .then((res) => {
          if (Array.isArray(res.data) && res.data.length > 0) {
            setDirectoryUsers(
              res.data.map((u) => ({
                id: u.id,
                name: u.name,
                email: u.email,
                role: u.role,
                batch: u.role === 'ADMIN' ? 'Platform Staff' : u.role === 'FACULTY' ? 'CS Faculty' : 'Campus Cohort',
                status: 'ACTIVE',
              }))
            );
          }
        })
        .catch(() => {});
    }

    axios
      .get(`${import.meta.env.VITE_API_URL}/gateway/health`, { headers: authHeaders })
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setClusterNodes(res.data);
        }
      })
      .catch(() => {});
  }, [token, user?.id, user?.role]);

  const filteredContests = contestsList.filter((c) => {
    if (contestFilter === 'all') return true;
    return c.status === contestFilter;
  });

  const filteredProblems = DEFAULT_PROBLEMS.filter((p) => {
    const matchSearch =
      p.title.toLowerCase().includes(problemSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(problemSearch.toLowerCase());
    const matchDiff = problemDiff === 'all' || p.difficulty.toLowerCase() === problemDiff.toLowerCase();
    return matchSearch && matchDiff;
  });

  const quickSearchContests = problemSearch.trim()
    ? contestsList.filter((c) => c.name.toLowerCase().includes(problemSearch.toLowerCase())).slice(0, 3)
    : [];
  const quickSearchProblems = problemSearch.trim() ? filteredProblems.slice(0, 4) : [];

  const onlineServiceCount = clusterNodes.filter((n) => n.status === 'ONLINE' && n.port?.startsWith(':808')).length;
  const liveContest = contestsList.find((c) => c.status === 'live') || contestsList[0];

  const liveSkills = SKILLS.map((skill) => {
    const bonus = submissionsList.filter((s) => {
      const verdict = (s.verdict || s.status || '').toUpperCase();
      if (verdict !== 'ACCEPTED' && verdict !== 'EVALUATED') return false;
      const prob = DEFAULT_PROBLEMS.find((p) => p.id === s.problemId);
      return (prob?.category || 'DSA').toUpperCase() === skill.id.toUpperCase();
    }).length;
    const solved = Math.min(skill.total, skill.solved + bonus);
    const pct = Math.round((solved / skill.total) * 100);
    return { ...skill, solved, pct };
  });

  const liveActivity = [
    ...notificationsList.slice(0, 3).map((n) => ({
      type: n.type?.includes('ENDED') ? 'orange' : 'blue',
      text: <><strong>{n.title || 'Update'}</strong> {n.message ? `— ${n.message}` : ''}</>,
      time: n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent',
    })),
    ...submissionsList.slice(0, 3).map((s) => {
      const v = (s.verdict || s.status || '').toUpperCase();
      return {
        type: v === 'ACCEPTED' || v === 'EVALUATED' ? 'green' : 'orange',
        text: <><strong>You</strong> submitted <strong>Problem #{s.problemId}</strong> ({s.language || 'Code'}) — {v}</>,
        time: s.submittedAt ? new Date(s.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent',
      };
    }),
    ...DEFAULT_ACTIVITY,
  ].slice(0, 5);

  const pageMeta = (() => {
    switch (active) {
      case 'dashboard':
        return {
          title: viewMode === 'ADMIN' ? 'Department Overview' : viewMode === 'FACULTY' ? 'Course & Contest Desk' : 'Workspace Overview',
          subtitle:
            viewMode === 'ADMIN'
              ? 'Manage enrolled accounts, active assessment windows, and platform health.'
              : viewMode === 'FACULTY'
              ? 'Author coding assessments, inspect submission accuracy, and follow cohort standings.'
              : 'Active coding rounds, weekly practice cadence, and problem sets.',
        };
      case 'contests':
        return {
          title: 'Contests & Assessments',
          subtitle: 'Timed programming rounds and scheduled departmental evaluations.',
        };
      case 'problems':
        return {
          title: 'Problemset',
          subtitle: 'Curated exercises across Algorithms, DBMS, Networks, OS, and Full Stack.',
        };
      case 'leaderboard':
        return {
          title: 'Standings',
          subtitle: 'Live cohort ranking updated on accepted submissions.',
        };
      case 'skills':
        return {
          title: 'Skill Matrix',
          subtitle: 'Topic-by-topic progress and recommended follow-up problems.',
        };
      case 'analytics':
        return {
          title: 'Analytics & Telemetry',
          subtitle: 'Cohort completion rates and real-time service diagnostics.',
        };
      case 'submissions':
        return {
          title: viewMode === 'STUDENT' ? 'My Submissions' : 'Cohort Submissions',
          subtitle: 'Evaluated runs, execution verdicts, and earned test scores.',
        };
      case 'notifications':
        return {
          title: 'Inbox & Alerts',
          subtitle: 'Contest announcements, schedule reminders, and rank changes.',
        };
      default:
        return { title: 'CampusIQ', subtitle: '' };
    }
  })();

  const metricStrip =
    viewMode === 'ADMIN'
      ? [
          { label: 'Services Online', value: `${onlineServiceCount}/8`, note: 'API nodes healthy', target: 'analytics' },
          { label: 'Registered Users', value: String(directoryUsers.length), note: 'Active accounts', target: 'dashboard' },
          { label: 'Contests', value: String(contestsList.length), note: '1 live round', target: 'contests' },
          { label: 'Cohort Submissions', value: String(cohortSubmissions.length), note: 'Latest feed', target: 'submissions' },
        ]
      : viewMode === 'FACULTY'
      ? [
          { label: 'Active Contests', value: String(contestsList.length), note: 'Spring term 2026', target: 'contests' },
          { label: 'Submissions Graded', value: String(analyticsData?.totalSubmissions || cohortSubmissions.length || 1420), note: 'Automated runner', target: 'submissions' },
          { label: 'Cohort Average', value: `${analyticsData?.averagePlatformScore ? Math.round(analyticsData.averagePlatformScore) : 74}%`, note: 'Pass rate', target: 'analytics' },
          { label: 'Enrolled Students', value: String(analyticsData?.totalStudents || 342), note: 'CSE 2025 cohorts', target: 'leaderboard' },
        ]
      : [
          { label: 'Contest Rating', value: '2,847', note: 'Batch rank #1', target: 'leaderboard' },
          { label: 'Problems Solved', value: String(submissionsList.length > 0 ? 460 + submissionsList.length : 460), note: 'Across 6 tracks', target: 'problems' },
          { label: 'Active Streak', value: '23d', note: 'Personal best', target: 'skills' },
          { label: 'Pending Rounds', value: String(contestsList.filter((c) => c.status !== 'ended').length), note: 'Next open now', target: 'contests' },
        ];

  const cycleRoleView = () => {
    setViewMode((prev) => {
      if (prev === 'ADMIN') return 'FACULTY';
      if (prev === 'FACULTY') return 'STUDENT';
      return user?.role?.toUpperCase() === 'ADMIN' ? 'ADMIN' : 'FACULTY';
    });
    setUserMenuOpen(false);
  };

  return (
    <div className="portal-shell">
      <header className="top-navbar">
        <div className="top-navbar-inner">
          <div className="top-navbar-left">
            <button
              type="button"
              className="mobile-menu-trigger"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
            </button>

            <button
              type="button"
              className="brand-link"
              onClick={() => handleSelectNav('dashboard')}
            >
              <BrandMark size={22} />
              <span className="brand-wordmark">CampusIQ</span>
            </button>

            <nav className="top-nav-links" aria-label="Primary navigation">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`top-nav-link ${active === item.id ? 'active' : ''}`}
                  onClick={() => handleSelectNav(item.id)}
                  aria-current={active === item.id ? 'page' : undefined}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="top-navbar-right">
            <div className="nav-search-wrap">
              <Search size={14} className="nav-search-icon" aria-hidden="true" />
              <input
                className="nav-search-input"
                placeholder="Search problems, rounds…"
                value={problemSearch}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setProblemSearch(e.target.value)}
                aria-label="Search problems and contests"
              />
              {problemSearch && (
                <button
                  type="button"
                  className="nav-search-clear"
                  onClick={() => setProblemSearch('')}
                  aria-label="Clear search"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}

              {searchFocused && problemSearch.trim().length > 0 && (
                <div className="search-dropdown">
                  {quickSearchContests.length > 0 && (
                    <>
                      <div className="search-dropdown-section">Contests</div>
                      {quickSearchContests.map((c) => (
                        <button
                          key={`sc-${c.id}`}
                          type="button"
                          className="search-result-item"
                          onMouseDown={() => navigate(`/contest/${c.id}`)}
                        >
                          <span>{c.name}</span>
                          <span className={`pill-diff ${c.difficulty.toLowerCase()}`}>{c.difficulty}</span>
                        </button>
                      ))}
                    </>
                  )}
                  {quickSearchProblems.length > 0 && (
                    <>
                      <div className="search-dropdown-section">Problemset</div>
                      {quickSearchProblems.map((p) => (
                        <button
                          key={`sp-${p.id}`}
                          type="button"
                          className="search-result-item"
                          onMouseDown={() => navigate(`/problem/${p.id}`)}
                        >
                          <span>{p.title}</span>
                          <span className={`pill-diff ${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
                        </button>
                      ))}
                    </>
                  )}
                  {quickSearchContests.length === 0 && quickSearchProblems.length === 0 && (
                    <div className="search-empty">No matching problems or contests.</div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className={`nav-icon-btn ${active === 'notifications' ? 'active' : ''}`}
              onClick={() => handleSelectNav('notifications')}
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={16} aria-hidden="true" />
              <span className="notif-dot" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="nav-icon-btn"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              title={theme === 'light' ? 'Dark mode' : 'Light mode'}
            >
              {theme === 'light' ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
            </button>

            {viewMode === 'ADMIN' || viewMode === 'FACULTY' ? (
              <button
                type="button"
                className="btn-primary-action"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <Plus size={14} aria-hidden="true" />
                <span>New contest</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary-action"
                onClick={() => navigate(`/contest/${liveContest?.id || 1}`)}
              >
                <Play size={13} aria-hidden="true" />
                <span>Open contest</span>
              </button>
            )}

            <div className="user-menu-wrap" ref={userMenuRef}>
              <button
                type="button"
                className="user-menu-trigger"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                onClick={() => setUserMenuOpen((prev) => !prev)}
              >
                <span className="user-avatar" aria-hidden="true">{initials}</span>
                <span className="user-menu-name">{userName.split(' ')[0]}</span>
                <ChevronDown size={13} aria-hidden="true" />
              </button>

              {userMenuOpen && (
                <div className="user-dropdown" role="menu">
                  <div className="user-dropdown-head">
                    <strong>{userName}</strong>
                    <span>{user?.email || 'session@campusiq.com'}</span>
                    <span className="user-role-pill">{formatRoleLabel(viewMode)} view</span>
                  </div>
                  <button type="button" className="user-dropdown-item" role="menuitem" onClick={cycleRoleView}>
                    <ArrowLeftRight size={14} aria-hidden="true" />
                    <span>
                      Switch view ({viewMode === 'ADMIN' ? 'Faculty' : viewMode === 'FACULTY' ? 'Student' : user?.role?.toUpperCase() === 'ADMIN' ? 'Admin' : 'Faculty'})
                    </span>
                  </button>
                  <button
                    type="button"
                    className="user-dropdown-item"
                    role="menuitem"
                    onClick={() => {
                      setUserMenuOpen(false);
                      navigate('/contest/1');
                    }}
                  >
                    <Code2 size={14} aria-hidden="true" />
                    <span>Open coding workspace</span>
                  </button>
                  <button
                    type="button"
                    className="user-dropdown-item danger"
                    role="menuitem"
                    onClick={logout}
                  >
                    <LogOut size={14} aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {mobileNavOpen && (
          <nav className="mobile-drawer" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`mobile-drawer-link ${active === item.id ? 'active' : ''}`}
                onClick={() => handleSelectNav(item.id)}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              className={`mobile-drawer-link ${active === 'notifications' ? 'active' : ''}`}
              onClick={() => handleSelectNav('notifications')}
            >
              Notifications
            </button>
          </nav>
        )}
      </header>

      <main className="portal-main">
        <div className="page-header-row">
          <div>
            <div className="page-kicker">
              <span>{formatRoleLabel(viewMode)}</span>
              <span aria-hidden="true">·</span>
              <span>Spring Term 2026</span>
            </div>
            <h1 className="page-title">{pageMeta.title}</h1>
            <p className="page-subtitle">{pageMeta.subtitle}</p>
          </div>
          <div className="page-header-actions">
            {(viewMode === 'ADMIN' || viewMode === 'FACULTY') && active !== 'contests' && (
              <button type="button" className="btn-secondary-action" onClick={() => navigate('/contest/1')}>
                <Code2 size={14} aria-hidden="true" />
                <span>Open judge workspace</span>
              </button>
            )}
          </div>
        </div>

        {active === 'dashboard' && (
          <>
            <section className="metric-strip" aria-label="Key metrics">
              {metricStrip.map((m) => (
                <button
                  key={m.label}
                  type="button"
                  className="metric-cell"
                  onClick={() => setActive(m.target)}
                >
                  <span className="metric-label">{m.label}</span>
                  <span className="metric-value">{m.value}</span>
                  <span className="metric-note">{m.note}</span>
                </button>
              ))}
            </section>

            {liveContest && (
              <section className="active-round-bar" aria-label="Live assessment window">
                <div className="active-round-info">
                  <span className="live-indicator">
                    <span className="live-dot" aria-hidden="true" />
                    LIVE ROUND
                  </span>
                  <strong>{liveContest.name}</strong>
                  <span className="active-round-meta">
                    {liveContest.subject} · {liveContest.difficulty} · {liveContest.participants} participants
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-emerald-action"
                  onClick={() => navigate(`/contest/${liveContest.id}`)}
                >
                  <Play size={13} aria-hidden="true" />
                  <span>{viewMode === 'STUDENT' ? 'Start solving' : 'Inspect workspace'}</span>
                </button>
              </section>
            )}

            <div className="overview-grid">
              <div className="overview-primary">
                <section className="panel">
                  <div className="panel-header">
                    <div>
                      <h2>Contests &amp; Rounds</h2>
                      <p>Active and upcoming coding assessments</p>
                    </div>
                    <button type="button" className="panel-link" onClick={() => setActive('contests')}>
                      View all <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Assessment</th>
                          <th>Track</th>
                          <th>Level</th>
                          <th>Enrolled</th>
                          <th>Window</th>
                          <th aria-label="Action" />
                        </tr>
                      </thead>
                      <tbody>
                        {contestsList.slice(0, 5).map((c) => (
                          <tr key={c.id}>
                            <td className="cell-strong">{c.name}</td>
                            <td><span className="pill-neutral">{c.subject}</span></td>
                            <td><span className={`pill-diff ${c.difficulty.toLowerCase()}`}>{c.difficulty}</span></td>
                            <td className="cell-mono">{c.participants.toLocaleString()}</td>
                            <td>
                              {c.status === 'live' ? (
                                <span className="status-live">
                                  <span className="live-dot" aria-hidden="true" /> Live
                                </span>
                              ) : (
                                <span className="cell-muted">{c.time}</span>
                              )}
                            </td>
                            <td className="cell-right">
                              {c.status === 'live' ? (
                                <button
                                  type="button"
                                  className="table-btn-primary"
                                  onClick={() => navigate(`/contest/${c.id}`)}
                                >
                                  Enter
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="table-btn-ghost"
                                  onClick={() => setActive('contests')}
                                >
                                  Details
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="panel">
                  <div className="panel-header">
                    <div>
                      <h2>Practice Cadence</h2>
                      <p>Submission consistency across the last 12 weeks</p>
                    </div>
                    <button type="button" className="panel-link" onClick={() => setActive('submissions')}>
                      Submission log <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="panel-body">
                    <ActivityHeatmap submissions={submissionsList} isDark={theme === 'dark'} />
                  </div>
                </section>

                {viewMode === 'ADMIN' && (
                  <section className="panel">
                    <div className="panel-header">
                      <div>
                        <h2>Account Directory</h2>
                        <p>Role permissions for faculty and enrolled students</p>
                      </div>
                    </div>
                    <div className="table-wrap">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Cohort</th>
                          </tr>
                        </thead>
                        <tbody>
                          {directoryUsers.map((u) => (
                            <tr key={u.id}>
                              <td className="cell-mono cell-muted">#{u.id}</td>
                              <td className="cell-strong">{u.name}</td>
                              <td className="cell-mono cell-muted">{u.email}</td>
                              <td>
                                <select
                                  className="inline-select"
                                  value={u.role}
                                  aria-label={`Change role for ${u.name}`}
                                  onChange={(e) => handleRoleUpdate(u.id, e.target.value)}
                                >
                                  <option value="ADMIN">ADMIN</option>
                                  <option value="FACULTY">FACULTY</option>
                                  <option value="STUDENT">STUDENT</option>
                                </select>
                              </td>
                              <td className="cell-muted">{u.batch}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}
              </div>

              <aside className="overview-secondary">
                <section className="panel">
                  <div className="panel-header">
                    <div>
                      <h2>Top Standings</h2>
                      <p>Current round rankings</p>
                    </div>
                    <button type="button" className="panel-link" onClick={() => setActive('leaderboard')}>
                      Full board <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="compact-list">
                    {leaderboardList.slice(0, 5).map((entry) => (
                      <div className="compact-rank-row" key={entry.rank}>
                        <span className="compact-rank-num">#{entry.rank}</span>
                        <div className="compact-rank-user">
                          <strong>{entry.name}</strong>
                          <span>{entry.batch}</span>
                        </div>
                        <span className="compact-rank-score">{entry.score.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="panel">
                  <div className="panel-header">
                    <div>
                      <h2>Topic Mastery</h2>
                      <p>Solved benchmark coverage</p>
                    </div>
                    <button type="button" className="panel-link" onClick={() => setActive('skills')}>
                      Radar <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="panel-body mastery-list">
                    {liveSkills.map((skill) => (
                      <button
                        key={skill.id}
                        type="button"
                        className="mastery-row"
                        onClick={() => setActive('skills')}
                      >
                        <div className="mastery-row-head">
                          <span>{skill.shortLabel}</span>
                          <span className="cell-mono">{skill.solved}/{skill.total} · {skill.pct}%</span>
                        </div>
                        <div className="mastery-bar-track">
                          <div className="mastery-bar-fill" style={{ width: `${skill.pct}%` }} />
                        </div>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="panel">
                  <div className="panel-header">
                    <div>
                      <h2>Recent Activity</h2>
                      <p>Latest contest &amp; evaluation updates</p>
                    </div>
                    <button type="button" className="panel-link" onClick={() => setActive('notifications')}>
                      Inbox <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="panel-body timeline-list">
                    {liveActivity.slice(0, 4).map((a, idx) => (
                      <div className="timeline-row" key={idx}>
                        <span className={`timeline-dot ${a.type}`} aria-hidden="true" />
                        <div>
                          <div className="timeline-text">{a.text}</div>
                          <div className="timeline-time">{a.time}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </aside>
            </div>
          </>
        )}

        {active === 'contests' && (
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2>All Assessments</h2>
                <p>Filter by round status or launch the interactive coding workspace</p>
              </div>
              <div className="panel-actions-row">
                {(viewMode === 'FACULTY' || viewMode === 'ADMIN') && (
                  <button type="button" className="btn-secondary-action" onClick={() => setIsCreateModalOpen(true)}>
                    <Plus size={14} aria-hidden="true" /> Create contest
                  </button>
                )}
                <button type="button" className="btn-emerald-action" onClick={() => navigate('/contest/1')}>
                  <Play size={13} aria-hidden="true" /> Enter live round
                </button>
              </div>
            </div>

            <div className="filter-bar">
              {['all', 'live', 'upcoming', 'ended'].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`filter-chip ${contestFilter === status ? 'active' : ''}`}
                  onClick={() => setContestFilter(status)}
                >
                  {status === 'all' ? 'All rounds' : status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Contest</th>
                    <th>Track</th>
                    <th>Difficulty</th>
                    <th>Participants</th>
                    <th>Schedule</th>
                    <th aria-label="Action" />
                  </tr>
                </thead>
                <tbody>
                  {filteredContests.map((c) => (
                    <tr key={c.id}>
                      <td className="cell-strong">{c.name}</td>
                      <td><span className="pill-neutral">{c.subject}</span></td>
                      <td><span className={`pill-diff ${c.difficulty.toLowerCase()}`}>{c.difficulty}</span></td>
                      <td className="cell-mono">{c.participants.toLocaleString()}</td>
                      <td>
                        {c.status === 'live' ? (
                          <span className="status-live">
                            <span className="live-dot" aria-hidden="true" /> Live now
                          </span>
                        ) : (
                          <span className="cell-muted">{c.time}</span>
                        )}
                      </td>
                      <td className="cell-right">
                        {c.status === 'live' ? (
                          <button type="button" className="table-btn-primary" onClick={() => navigate(`/contest/${c.id}`)}>
                            {viewMode === 'STUDENT' ? 'Enter' : 'Inspect'}
                          </button>
                        ) : c.status === 'upcoming' ? (
                          <button type="button" className="table-btn-ghost" onClick={() => navigate(`/contest/${c.id}`)}>
                            {viewMode === 'STUDENT' ? 'Preview' : 'Manage'}
                          </button>
                        ) : (
                          <button type="button" className="table-btn-ghost" onClick={() => setActive('leaderboard')}>
                            Results
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {active === 'problems' && (
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2>Problemset</h2>
                <p>Practice problems executable in Java 21, Python 3.12, C++ 20, and Node.js</p>
              </div>
              <div className="panel-actions-row">
                <select
                  className="inline-select"
                  value={problemDiff}
                  onChange={(e) => setProblemDiff(e.target.value)}
                  aria-label="Filter problems by difficulty"
                >
                  <option value="all">All difficulties</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Title</th>
                    <th>Topic</th>
                    <th>Difficulty</th>
                    <th>Points</th>
                    <th>Acceptance</th>
                    <th aria-label="Action" />
                  </tr>
                </thead>
                <tbody>
                  {filteredProblems.map((prob) => (
                    <tr key={prob.id}>
                      <td className="cell-mono cell-muted">{prob.id}</td>
                      <td className="cell-strong">{prob.title}</td>
                      <td><span className="pill-neutral">{prob.category}</span></td>
                      <td><span className={`pill-diff ${prob.difficulty.toLowerCase()}`}>{prob.difficulty}</span></td>
                      <td className="cell-mono">{prob.points}</td>
                      <td className="cell-mono cell-muted">{prob.acceptance}</td>
                      <td className="cell-right">
                        <button type="button" className="table-btn-primary" onClick={() => navigate(`/problem/${prob.id}`)}>
                          Solve
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {active === 'leaderboard' && (
          <div className="standings-stack">
            <section className="metric-strip" aria-label="Top three standings">
              {[0, 1, 2].map((idx) => {
                const p = leaderboardList[idx];
                if (!p) return null;
                return (
                  <div className="metric-cell" key={p.rank}>
                    <span className="metric-label">Rank #{p.rank} · {p.batch}</span>
                    <span className="metric-value" style={{ fontSize: 20 }}>{p.name}</span>
                    <span className="metric-note">{p.score.toLocaleString()} pts</span>
                  </div>
                );
              })}
            </section>

            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2>Cohort Standings</h2>
                  <p>Real-time contest ranking</p>
                </div>
                <button type="button" className="btn-emerald-action" onClick={() => navigate('/contest/1')}>
                  <Play size={13} aria-hidden="true" /> Compete now
                </button>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Participant</th>
                      <th>Cohort</th>
                      <th>Score</th>
                      <th>Trend</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboardList.map((entry) => (
                      <tr key={entry.rank} className={entry.name === userName ? 'row-highlight' : ''}>
                        <td className="cell-mono cell-strong">#{entry.rank}</td>
                        <td>
                          <div className="user-cell">
                            <span className="user-avatar small" aria-hidden="true">
                              {entry.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)}
                            </span>
                            <span className="cell-strong">{entry.name}</span>
                            {entry.name === userName && <span className="pill-accepted">YOU</span>}
                          </div>
                        </td>
                        <td className="cell-muted">{entry.batch}</td>
                        <td className="cell-mono status-ac">{entry.score.toLocaleString()} pts</td>
                        <td>
                          <span className={entry.trend === 'up' ? 'status-ac' : 'status-wa'}>
                            {entry.trend === 'up' ? '▲ Up' : '▼ Down'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {active === 'skills' && (
          <div className="standings-stack">
            <div className="skills-split">
              <section className="panel radar-card">
                <div className="panel-header">
                  <div>
                    <h2>Competency Profile</h2>
                    <p>6-track proficiency balance</p>
                  </div>
                </div>
                <div className="radar-body">
                  <SkillRadar skills={liveSkills} />
                </div>
              </section>

              <section className="panel">
                <div className="panel-header">
                  <div>
                    <h2>Track Breakdown</h2>
                    <p>Solved questions by subject module</p>
                  </div>
                </div>
                <div className="panel-body track-cards-grid">
                  {liveSkills.map((skill) => {
                    const SkillIcon = skill.Icon;
                    return (
                      <div className="track-tile" key={skill.id}>
                        <div className="track-tile-head">
                          <span className="track-tile-title">
                            <SkillIcon size={14} aria-hidden="true" /> {skill.shortLabel}
                          </span>
                          <span className="cell-mono cell-muted">{skill.solved}/{skill.total}</span>
                        </div>
                        <div className="mastery-bar-track">
                          <div className="mastery-bar-fill" style={{ width: `${skill.pct}%` }} />
                        </div>
                        <div className="track-tile-foot">
                          <span>{skill.level}</span>
                          <span className="cell-mono">{skill.pct}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2>Suggested Practice</h2>
                  <p>Targeted problems based on recent accuracy</p>
                </div>
              </div>
              <div className="panel-body drill-grid">
                <div className="drill-item">
                  <div>
                    <h3>Algorithms &amp; Arrays</h3>
                    <p>Hash-map lookups and O(N) single-pass index pairing.</p>
                  </div>
                  <button type="button" className="table-btn-primary" onClick={() => navigate('/problem/1')}>
                    Solve Two Sum
                  </button>
                </div>
                <div className="drill-item">
                  <div>
                    <h3>DBMS Normalization</h3>
                    <p>Functional dependencies and Boyce-Codd normal form decomposition.</p>
                  </div>
                  <button type="button" className="table-btn-ghost" onClick={() => navigate('/problem/4')}>
                    Open DBMS
                  </button>
                </div>
                <div className="drill-item">
                  <div>
                    <h3>IP Routing &amp; Subnets</h3>
                    <p>CIDR longest-prefix matching and host range math.</p>
                  </div>
                  <button type="button" className="table-btn-ghost" onClick={() => navigate('/problem/5')}>
                    Open Networks
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {active === 'analytics' && (
          <div className="standings-stack">
            <section className="metric-strip" aria-label="Platform telemetry">
              <div className="metric-cell">
                <span className="metric-label">Total Contests</span>
                <span className="metric-value">{analyticsData?.totalContests || contestsList.length}</span>
                <span className="metric-note">Database records</span>
              </div>
              <div className="metric-cell">
                <span className="metric-label">Enrolled Candidates</span>
                <span className="metric-value">{analyticsData?.totalStudents || 342}</span>
                <span className="metric-note">Current term</span>
              </div>
              <div className="metric-cell">
                <span className="metric-label">Average Score</span>
                <span className="metric-value">{analyticsData?.averagePlatformScore ? Math.round(analyticsData.averagePlatformScore) : 74} pts</span>
                <span className="metric-note">Across rounds</span>
              </div>
              <div className="metric-cell">
                <span className="metric-label">Healthy Services</span>
                <span className="metric-value">{onlineServiceCount}/8</span>
                <span className="metric-note">Gateway probes</span>
              </div>
            </section>

            <div className="overview-grid">
              <section className="panel">
                <div className="panel-header">
                  <div>
                    <h2>Service Health</h2>
                    <p>Live status across gateway, judge, and storage nodes</p>
                  </div>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Component</th>
                        <th>Role</th>
                        <th>Port</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clusterNodes.map((svc) => {
                        const isOnline = svc.status !== 'OFFLINE';
                        return (
                          <tr key={svc.name}>
                            <td className="cell-strong">{svc.name}</td>
                            <td className="cell-muted">{svc.tech}</td>
                            <td className="cell-mono cell-muted">{svc.port}{svc.latencyMs ? ` · ${svc.latencyMs}ms` : ''}</td>
                            <td>
                              <span className={isOnline ? 'status-live' : 'status-wa'}>
                                <span className={`live-dot ${isOnline ? '' : 'offline'}`} aria-hidden="true" />
                                {isOnline ? 'Online' : 'Offline'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="panel">
                <div className="panel-header">
                  <div>
                    <h2>Analytics Feed</h2>
                    <p>Raw JSON from /api/analytics/dashboard</p>
                  </div>
                </div>
                <div className="panel-body">
                  <pre className="telemetry-pre">
                    {analyticsData
                      ? JSON.stringify(analyticsData, null, 2)
                      : 'Analytics aggregator ready. Submit code in a contest to populate live cohort counters.'}
                  </pre>
                </div>
              </section>
            </div>
          </div>
        )}

        {active === 'submissions' && (
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2>{viewMode === 'STUDENT' ? 'My Submissions' : 'Cohort Submission Audit'}</h2>
                <p>Recorded runs with judge verdict, runtime score, and timestamp</p>
              </div>
              <button type="button" className="btn-emerald-action" onClick={() => navigate('/contest/1')}>
                <Plus size={14} aria-hidden="true" /> New submission
              </button>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    {(viewMode === 'FACULTY' || viewMode === 'ADMIN') && <th>Candidate</th>}
                    <th>Problem</th>
                    <th>Language</th>
                    <th>Verdict</th>
                    <th>Score</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {viewMode === 'FACULTY' || viewMode === 'ADMIN' ? (
                    cohortSubmissions.map((sub) => (
                      <tr key={sub.id}>
                        <td className="cell-mono cell-muted">#{sub.id}</td>
                        <td className="cell-strong">{sub.studentName}</td>
                        <td>{sub.problem}</td>
                        <td><span className="pill-neutral">{sub.language}</span></td>
                        <td>
                          <span
                            className={`verdict-chip ${
                              sub.status === 'EVALUATED' || sub.status === 'ACCEPTED'
                                ? 'ac'
                                : sub.status === 'WRONG_ANSWER'
                                ? 'wa'
                                : 'pending'
                            }`}
                          >
                            {(sub.status === 'EVALUATED' || sub.status === 'ACCEPTED') && <CheckCircle2 size={12} aria-hidden="true" />}
                            {sub.status === 'WRONG_ANSWER' && <XCircle size={12} aria-hidden="true" />}
                            {sub.status !== 'EVALUATED' && sub.status !== 'ACCEPTED' && sub.status !== 'WRONG_ANSWER' && <Clock size={12} aria-hidden="true" />}
                            {sub.status === 'EVALUATED' ? 'ACCEPTED' : sub.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className={`cell-mono ${sub.score >= 80 ? 'status-ac' : 'status-wa'}`}>{sub.score}</td>
                        <td className="cell-mono cell-muted">
                          {new Date(sub.submittedAt).toLocaleDateString()} {new Date(sub.submittedAt).toLocaleTimeString()}
                        </td>
                      </tr>
                    ))
                  ) : submissionsList.length > 0 ? (
                    submissionsList.map((sub) => (
                      <tr key={sub.id}>
                        <td className="cell-mono cell-muted">#{sub.id}</td>
                        <td className="cell-strong">Problem #{sub.problemId}</td>
                        <td><span className="pill-neutral">{sub.language}</span></td>
                        <td>
                          <span className={`verdict-chip ${sub.status === 'EVALUATED' ? 'ac' : 'pending'}`}>
                            {sub.verdict || (sub.status === 'EVALUATED' ? 'ACCEPTED' : sub.status)}
                          </span>
                        </td>
                        <td className="cell-mono status-ac">{sub.score ?? 100}</td>
                        <td className="cell-mono cell-muted">
                          {new Date(sub.submittedAt).toLocaleDateString()} {new Date(sub.submittedAt).toLocaleTimeString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="empty-table-cell">
                        No submissions recorded yet. Open a problem to run and submit code.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {active === 'notifications' && (
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2>Inbox &amp; Alerts</h2>
                <p>Course announcements and contest activity</p>
              </div>
            </div>
            <div className="panel-body timeline-list">
              {notificationsList.length > 0
                ? notificationsList.map((notif) => (
                    <div className="timeline-row" key={notif.id}>
                      <span
                        className={`timeline-dot ${
                          notif.type?.includes('STARTED')
                            ? 'green'
                            : notif.type?.includes('ENDED')
                            ? 'orange'
                            : 'blue'
                        }`}
                        aria-hidden="true"
                      />
                      <div>
                        <div className="cell-strong">{notif.title}</div>
                        <div className="timeline-text">{notif.message}</div>
                        <div className="timeline-time">
                          {new Date(notif.createdAt).toLocaleDateString()} {new Date(notif.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  ))
                : DEFAULT_ACTIVITY.map((a, i) => (
                    <div className="timeline-row" key={i}>
                      <span className={`timeline-dot ${a.type}`} aria-hidden="true" />
                      <div>
                        <div className="timeline-text">{a.text}</div>
                        <div className="timeline-time">{a.time}</div>
                      </div>
                    </div>
                  ))}
            </div>
          </section>
        )}
      </main>

      <CreateContestModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        token={token}
        onContestCreated={handleContestCreated}
      />
    </div>
  );
};

export default Dashboard;
