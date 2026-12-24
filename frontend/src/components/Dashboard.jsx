import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  LayoutDashboard,
  Trophy,
  Code2,
  BarChart3,
  Target,
  TrendingUp,
  FileCode2,
  Bell,
  GraduationCap,
  LogOut,
  Search,
  Menu,
  X,
  Plus,
  Play,
  Zap,
  Server,
  Users,
  ArrowLeftRight,
  Flame,
  CheckCircle2,
  Award,
  ChevronRight,
  ShieldCheck,
  BookOpen,
  Database,
  Globe,
  Cloud,
  Cpu,
  Layers,
  Activity,
  Terminal,
  XCircle,
  Clock,
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import CreateContestModal from './CreateContestModal';
import SkillRadar from './SkillRadar';
import './Dashboard.css';

const SIDEBAR_ITEMS = [
  { id: 'dashboard', Icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'contests', Icon: Trophy, label: 'Contests', badge: '3' },
  { id: 'problems', Icon: Code2, label: 'Problem Bank' },
  { id: 'leaderboard', Icon: BarChart3, label: 'Leaderboard' },
  { id: 'skills', Icon: Target, label: 'Skill Tracker' },
  { id: 'analytics', Icon: TrendingUp, label: 'Analytics' },
  { id: 'submissions', Icon: FileCode2, label: 'Submissions' },
  { id: 'notifications', Icon: Bell, label: 'Notifications', badge: '5' },
];

const DEFAULT_CONTESTS = [
  { id: 1, name: 'Java & Algorithms Championship', subject: 'DSA', difficulty: 'Medium', participants: 342, time: 'Live Now', status: 'live' },
  { id: 2, name: 'DBMS Fundamentals Quiz', subject: 'DBMS', difficulty: 'Medium', participants: 215, time: 'Tomorrow 10:00 AM', status: 'upcoming' },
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
  { id: 'dsa', Icon: Layers, label: 'DSA', shortLabel: 'DSA', color: '#3b82f6', solved: 134, total: 200, pct: 67, level: 'Advanced' },
  { id: 'dbms', Icon: Database, label: 'DBMS', shortLabel: 'DBMS', color: '#22c55e', solved: 78, total: 120, pct: 65, level: 'Intermediate' },
  { id: 'cn', Icon: Globe, label: 'Computer Networks', shortLabel: 'CN', color: '#06b6d4', solved: 52, total: 100, pct: 52, level: 'Intermediate' },
  { id: 'cc', Icon: Cloud, label: 'Cloud Computing', shortLabel: 'Cloud', color: '#eab308', solved: 40, total: 90, pct: 44, level: 'Novice' },
  { id: 'fsd', Icon: Code2, label: 'Full Stack Dev', shortLabel: 'FSD', color: '#3b82f6', solved: 95, total: 150, pct: 63, level: 'Advanced' },
  { id: 'os', Icon: Cpu, label: 'OS Concepts', shortLabel: 'OS', color: '#94a3b8', solved: 61, total: 110, pct: 55, level: 'Intermediate' },
];

const DEFAULT_ACTIVITY = [
  { type: 'green', text: <><strong>You</strong> solved <strong>Two Sum Problem</strong> in Java</>, time: '2 minutes ago' },
  { type: 'purple', text: <><strong>Java &amp; Algorithms Championship</strong> is now live!</>, time: '15 minutes ago' },
  { type: 'orange', text: <><strong>Priya Sharma</strong> overtook your rank in Batch leaderboard</>, time: '1 hour ago' },
  { type: 'blue', text: <><strong>DBMS Fundamentals Quiz</strong> starts tomorrow</>, time: '3 hours ago' },
  { type: 'green', text: <><strong>You</strong> completed the <strong>CN Protocol</strong> skill badge</>, time: 'Yesterday' },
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
  { id: 2, name: 'Prof. Sharma (Tester)', email: 'tester@campusiq.com', role: 'FACULTY', batch: 'CSE Faculty', status: 'ACTIVE' },
  { id: 3, name: 'Arpit Verma', email: 'arpit@campusiq.com', role: 'STUDENT', batch: 'CSE-A 2025 (Rank #2)', status: 'ACTIVE' },
  { id: 4, name: 'Priya Sharma', email: 'priya@campusiq.com', role: 'STUDENT', batch: 'CSE-B 2025 (Rank #3)', status: 'ACTIVE' },
  { id: 5, name: 'Rahul Singh', email: 'rahul@campusiq.com', role: 'STUDENT', batch: 'CSE-A 2025 (Rank #4)', status: 'ACTIVE' },
  { id: 6, name: 'Test User', email: 'test@campusiq.com', role: 'STUDENT', batch: 'CSE-C 2025', status: 'ACTIVE' },
];

const MICROSERVICES_LIST = [
  { name: 'API Gateway', port: ':8080', tech: 'Spring Cloud Gateway' },
  { name: 'Auth Service', port: ':8081', tech: 'Spring Security · JWT' },
  { name: 'Contest Service', port: ':8082', tech: 'Spring Data JPA' },
  { name: 'Submission Service', port: ':8083', tech: 'Kafka Producer' },
  { name: 'Evaluation Service', port: ':8084', tech: 'Kafka Consumer' },
  { name: 'Leaderboard Service', port: ':8085', tech: 'Redis ZSet · STOMP' },
  { name: 'Analytics Service', port: ':8086', tech: 'Kafka Aggregator' },
  { name: 'Notification Service', port: ':8087', tech: 'STOMP Alerts' },
  { name: 'PostgreSQL DB', port: ':5432', tech: 'PostgreSQL 16' },
  { name: 'Redis Cache', port: ':6379', tech: 'Redis 7 Alpine' },
  { name: 'Apache Kafka Bus', port: ':9092', tech: 'Confluent 7.6' },
];

const rankClass = (r) => (r === 1 ? 'gold' : r === 2 ? 'silver' : r === 3 ? 'bronze' : 'other');

const RoleIcon = ({ role, size = 12 }) => {
  if (role === 'ADMIN') return <ShieldCheck size={size} aria-hidden="true" />;
  if (role === 'FACULTY') return <BookOpen size={size} aria-hidden="true" />;
  return <GraduationCap size={size} aria-hidden="true" />;
};

const Dashboard = () => {
  const { user, token, logout } = useContext(AuthContext);
  const [active, setActive] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [contestFilter, setContestFilter] = useState('all');
  const [problemSearch, setProblemSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [problemDiff, setProblemDiff] = useState('all');
  const navigate = useNavigate();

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

  const userName = user?.name || 'Fullstack Tester';
  const initials = userName.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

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
      time: 'Live Now',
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
            time: c.status === 'UPCOMING' ? 'Live Now' : c.status || 'Active',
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

  const renderTitle = () => {
    switch (active) {
      case 'dashboard':
        return `Welcome back, ${userName.split(' ')[0]}`;
      case 'contests':
        return 'Campus Coding Contests';
      case 'problems':
        return 'Problem Bank & Practice';
      case 'leaderboard':
        return 'Live Campus Leaderboard';
      case 'skills':
        return 'Skill Benchmarking & Radar';
      case 'analytics':
        return 'Platform Analytics';
      case 'submissions':
        return 'Submission History';
      case 'notifications':
        return 'Notification Center';
      default:
        return 'CampusIQ';
    }
  };

  const renderSubtitle = () => {
    if (active === 'dashboard') {
      if (viewMode === 'ADMIN') return 'Platform administration, microservice nodes, and RBAC directory';
      if (viewMode === 'FACULTY') return 'Contest authoring, cohort accuracy, and evaluation audit feed';
      return 'Active rankings, scheduled challenges, and competency progress';
    }
    if (active === 'contests') {
      return viewMode === 'STUDENT'
        ? 'Compete in collegiate algorithmic rounds and track standings'
        : 'Schedule, configure, and review challenges across campus cohorts';
    }
    if (active === 'problems') return 'Practice sets spanning DSA, DBMS, Computer Networks, and OS';
    if (active === 'leaderboard') return 'Real-time standings synchronized via Redis Sorted Sets';
    if (active === 'skills') return 'Domain mastery breakdown and targeted practice sets';
    if (active === 'analytics') return 'Institutional participation metrics and real-time event stream';
    if (active === 'submissions') {
      return viewMode === 'STUDENT'
        ? 'Review personal submissions, verdicts, and earned scores'
        : 'Cohort audit feed across Submission and Evaluation services';
    }
    return 'Contest schedules, ranking alerts, and campus updates';
  };

  const onlineServiceCount = clusterNodes.filter((n) => n.status === 'ONLINE' && n.port?.startsWith(':808')).length;
  const kpiCards =
    viewMode === 'ADMIN'
      ? [
          { label: 'Services Online', value: `${onlineServiceCount} / 8`, meta: 'Cluster health probe', up: onlineServiceCount >= 7, Icon: Server, target: 'analytics' },
          { label: 'Registered Accounts', value: String(directoryUsers.length), meta: 'RBAC directory', up: false, Icon: Users, target: 'analytics' },
          { label: 'Total Contests', value: String(contestsList.length), meta: 'PostgreSQL active', up: true, Icon: Trophy, target: 'contests' },
          { label: 'Event Bus Node', value: 'Kafka', meta: 'Broker :9092 online', up: true, Icon: Zap, target: 'analytics' },
        ]
      : viewMode === 'FACULTY'
      ? [
          { label: 'Total Contests', value: String(contestsList.length), meta: 'Active in platform', up: true, Icon: Trophy, target: 'contests' },
          { label: 'Total Submissions', value: '1,420', meta: 'Evaluated via Kafka', up: true, Icon: FileCode2, target: 'submissions' },
          { label: 'Class Avg Score', value: '74%', meta: 'Cohort benchmark', up: false, Icon: TrendingUp, target: 'analytics' },
          { label: 'Enrolled Candidates', value: '342', meta: '+18 this week', up: true, Icon: Users, target: 'leaderboard' },
        ]
      : [
          { label: 'Total Points', value: '2,847', meta: '+125 this week', up: true, Icon: Trophy, target: 'leaderboard' },
          { label: 'Problems Solved', value: '460', meta: '+12 today', up: true, Icon: CheckCircle2, target: 'problems' },
          { label: 'Batch Rank', value: '#1', meta: 'CSE-A 2025', up: true, Icon: Award, target: 'leaderboard' },
          { label: 'Day Streak', value: '23', meta: 'Personal best', up: false, Icon: Flame, target: 'analytics' },
        ];

  return (
    <div className="app-layout">
      <div
        className={`sidebar-backdrop ${mobileNavOpen ? 'open' : ''}`}
        onClick={() => setMobileNavOpen(false)}
        aria-hidden="true"
      />

      <aside className={`sidebar ${mobileNavOpen ? 'open' : ''}`} aria-label="Main Navigation">
        <div className="sidebar-logo">
          <div className="sidebar-logo-brand">
            <div className="sidebar-logo-icon" aria-hidden="true">
              <GraduationCap size={17} />
            </div>
            <h2>CampusIQ</h2>
          </div>
          <button
            type="button"
            className="sidebar-close-mobile"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-label">Workspace</span>
          {SIDEBAR_ITEMS.slice(0, 5).map(({ id, Icon, label, badge }) => (
            <button
              key={id}
              type="button"
              className={`sidebar-item ${active === id ? 'active' : ''}`}
              onClick={() => handleSelectNav(id)}
              aria-current={active === id ? 'page' : undefined}
            >
              <span className="sidebar-item-icon" aria-hidden="true">
                <Icon size={16} />
              </span>
              <span>{label}</span>
              {badge && <span className="sidebar-badge">{badge}</span>}
            </button>
          ))}

          <span className="sidebar-section-label" style={{ marginTop: 8 }}>Insights</span>
          {SIDEBAR_ITEMS.slice(5).map(({ id, Icon, label, badge }) => (
            <button
              key={id}
              type="button"
              className={`sidebar-item ${active === id ? 'active' : ''}`}
              onClick={() => handleSelectNav(id)}
              aria-current={active === id ? 'page' : undefined}
            >
              <span className="sidebar-item-icon" aria-hidden="true">
                <Icon size={16} />
              </span>
              <span>{label}</span>
              {badge && <span className="sidebar-badge">{badge}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-role-container">
            <div className="sidebar-user-row">
              <div className="sidebar-avatar" aria-hidden="true">
                {initials}
              </div>
              <div className="sidebar-user-info">
                <h4>{userName}</h4>
                <p>
                  {viewMode === 'ADMIN' && 'System Administrator'}
                  {viewMode === 'FACULTY' && 'Faculty Instructor'}
                  {viewMode === 'STUDENT' && 'Candidate Student'}
                </p>
              </div>
              <button
                type="button"
                className="btn-logout"
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut size={14} aria-hidden="true" />
              </button>
            </div>
            <div className="role-switcher-bar">
              <span className={`role-badge ${viewMode.toLowerCase()}`}>
                <RoleIcon role={viewMode} size={11} /> {viewMode}
              </span>
              <button
                type="button"
                className="role-toggle-btn"
                onClick={() => {
                  setViewMode((prev) => {
                    if (prev === 'ADMIN') return 'FACULTY';
                    if (prev === 'FACULTY') return 'STUDENT';
                    return user?.role?.toUpperCase() === 'ADMIN' ? 'ADMIN' : 'FACULTY';
                  });
                }}
                title="Cycle Persona View"
              >
                <ArrowLeftRight size={11} aria-hidden="true" />
                {viewMode === 'ADMIN'
                  ? 'Faculty'
                  : viewMode === 'FACULTY'
                  ? 'Student'
                  : user?.role?.toUpperCase() === 'ADMIN'
                  ? 'Admin'
                  : 'Faculty'}
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} aria-hidden="true" />
            </button>
            <div className="topbar-title">
              <div className="topbar-title-head">
                <span className={`topbar-portal-badge ${viewMode.toLowerCase()}`}>
                  <RoleIcon role={viewMode} size={11} /> {viewMode}
                </span>
                <h1>{renderTitle()}</h1>
              </div>
              <p>{renderSubtitle()}</p>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="topbar-search-wrap">
              <span className="topbar-search-icon" aria-hidden="true">
                <Search size={14} />
              </span>
              <input
                className="topbar-search"
                placeholder="Search problems, contests…"
                value={problemSearch}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setProblemSearch(e.target.value)}
                aria-label="Search problems and contests"
              />
              {problemSearch && (
                <button
                  type="button"
                  className="topbar-search-clear"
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
                          <span className={`badge ${c.difficulty.toLowerCase()}`}>{c.difficulty}</span>
                        </button>
                      ))}
                    </>
                  )}
                  {quickSearchProblems.length > 0 && (
                    <>
                      <div className="search-dropdown-section">Problem Bank</div>
                      {quickSearchProblems.map((p) => (
                        <button
                          key={`sp-${p.id}`}
                          type="button"
                          className="search-result-item"
                          onMouseDown={() => navigate(`/problem/${p.id}`)}
                        >
                          <span>{p.title}</span>
                          <span className={`badge ${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
                        </button>
                      ))}
                    </>
                  )}
                  {quickSearchContests.length === 0 && quickSearchProblems.length === 0 && (
                    <div className="search-empty">No matching problems or contests found.</div>
                  )}
                </div>
              )}
            </div>

            {viewMode === 'ADMIN' ? (
              <>
                <button type="button" className="btn-create-contest" onClick={() => setIsCreateModalOpen(true)}>
                  <Plus size={14} aria-hidden="true" /> Global Contest
                </button>
                <button type="button" className="topbar-btn" onClick={() => setActive('analytics')}>
                  <Activity size={14} aria-hidden="true" /> System Health
                </button>
              </>
            ) : viewMode === 'FACULTY' ? (
              <>
                <button type="button" className="btn-create-contest" onClick={() => setIsCreateModalOpen(true)}>
                  <Plus size={14} aria-hidden="true" /> Create Contest
                </button>
                <button type="button" className="topbar-btn" onClick={() => navigate('/contest/1')}>
                  <Code2 size={14} aria-hidden="true" /> Code Sandbox
                </button>
              </>
            ) : (
              <button type="button" className="topbar-btn primary" onClick={() => navigate('/contest/1')}>
                <Zap size={14} aria-hidden="true" /> Enter Live Contest
              </button>
            )}
          </div>
        </header>

        <main className="page-content">
          {active === 'dashboard' && (
            <>
              {viewMode === 'ADMIN' && (
                <div className="admin-banner">
                  <div className="faculty-banner-text">
                    <div className="banner-icon-box admin" aria-hidden="true">
                      <ShieldCheck size={17} />
                    </div>
                    <div>
                      <h4>Master Institutional Administration</h4>
                      <p>Platform oversight · Microservice nodes, Kafka broker health, and RBAC directory</p>
                    </div>
                  </div>
                  <button type="button" className="btn-create-contest" onClick={() => setIsCreateModalOpen(true)}>
                    <Plus size={14} aria-hidden="true" /> Author Global Contest
                  </button>
                </div>
              )}

              {viewMode === 'FACULTY' && (
                <div className="faculty-banner">
                  <div className="faculty-banner-text">
                    <div className="banner-icon-box faculty" aria-hidden="true">
                      <BookOpen size={17} />
                    </div>
                    <div>
                      <h4>Faculty Control Center</h4>
                      <p>Author algorithmic contests, configure problem criteria, and inspect cohort verdicts.</p>
                    </div>
                  </div>
                  <button type="button" className="btn-create-contest" onClick={() => setIsCreateModalOpen(true)}>
                    <Plus size={14} aria-hidden="true" /> Create New Contest
                  </button>
                </div>
              )}

              {/* Segmented KPI Strip */}
              <div className="stats-grid">
                {kpiCards.map(({ label, value, meta, up, Icon, target }) => (
                  <button
                    key={label}
                    type="button"
                    className="stat-card"
                    onClick={() => setActive(target)}
                  >
                    <div className="stat-head">
                      <span className="stat-label">{label}</span>
                      <span className="stat-icon-muted" aria-hidden="true">
                        <Icon size={15} />
                      </span>
                    </div>
                    <div className="stat-value">{value}</div>
                    <div className={`stat-meta ${up ? 'up' : ''}`}>{meta}</div>
                  </button>
                ))}
              </div>

              {viewMode === 'ADMIN' && (
                <div style={{ marginBottom: 20 }}>
                  <div className="card" style={{ marginBottom: 20 }}>
                    <div className="card-header">
                      <div>
                        <h3>
                          <Server size={15} aria-hidden="true" /> Distributed Microservices &amp; Cluster Nodes
                        </h3>
                        <p><span className="live-dot" aria-hidden="true" />Monitored via Spring Gateway &amp; Docker Network</p>
                      </div>
                    </div>
                    <div className="card-body">
                      <div className="services-grid">
                        {clusterNodes.map((svc) => {
                          const isOnline = svc.status !== 'OFFLINE';
                          return (
                            <div className="service-card" key={svc.name}>
                              <div>
                                <div className="service-name">{svc.name}</div>
                                <div className="service-port">
                                  {svc.port} · {svc.tech}
                                  {svc.latencyMs ? ` · ${svc.latencyMs}ms` : ''}
                                </div>
                              </div>
                              <div className={`service-status ${isOnline ? '' : 'offline'}`}>
                                <span className={`service-dot ${isOnline ? '' : 'offline'}`} aria-hidden="true" />{' '}
                                {isOnline ? 'ONLINE' : 'OFFLINE'}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <div>
                        <h3>
                          <Users size={15} aria-hidden="true" /> Campus User Directory (RBAC Control)
                        </h3>
                        <p>Live institutional accounts across Administration, Faculty, and Student cohorts</p>
                      </div>
                    </div>
                    <div className="table-responsive">
                      <table className="contest-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Full Name</th>
                            <th>Email Address</th>
                            <th>Assigned Role</th>
                            <th>Department / Batch</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {directoryUsers.map((u) => (
                            <tr key={u.id}>
                              <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>#{u.id}</td>
                              <td style={{ fontWeight: 600 }}>{u.name}</td>
                              <td style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>{u.email}</td>
                              <td>
                                <select
                                  className="role-select-inline"
                                  value={u.role}
                                  aria-label={`Change role for ${u.name}`}
                                  onChange={(e) => handleRoleUpdate(u.id, e.target.value)}
                                >
                                  <option value="ADMIN">ADMIN</option>
                                  <option value="FACULTY">FACULTY</option>
                                  <option value="STUDENT">STUDENT</option>
                                </select>
                              </td>
                              <td style={{ color: 'var(--text-secondary)' }}>{u.batch}</td>
                              <td><span className="status-tag accepted">ACTIVE</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              <div className="section-grid">
                <div className="card">
                  <div className="card-header">
                    <div>
                      <h3>
                        <Trophy size={15} aria-hidden="true" /> Active &amp; Upcoming Contests
                      </h3>
                      <p><span className="live-dot" aria-hidden="true" />Live contest environment ready</p>
                    </div>
                    <button type="button" className="view-all" onClick={() => setActive('contests')}>
                      View all <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="table-responsive">
                    <table className="contest-table">
                      <thead>
                        <tr>
                          <th>Contest</th>
                          <th>Subject</th>
                          <th>Difficulty</th>
                          <th>Participants</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {contestsList.slice(0, 4).map((c) => (
                          <tr key={c.id}>
                            <td style={{ fontWeight: 600 }}>{c.name}</td>
                            <td><span className="badge subject">{c.subject}</span></td>
                            <td><span className={`badge ${c.difficulty.toLowerCase()}`}>{c.difficulty}</span></td>
                            <td style={{ fontFamily: 'var(--font-mono)' }}>{c.participants.toLocaleString()}</td>
                            <td style={{ color: c.status === 'live' ? '#4ade80' : 'var(--text-secondary)', fontSize: 12.5, fontWeight: 600 }}>
                              {c.status === 'live' && <span className="live-dot" aria-hidden="true" />}{c.time}
                            </td>
                            <td>
                              {c.status === 'live' ? (
                                <button type="button" className="contest-btn" onClick={() => navigate(`/contest/${c.id}`)}>
                                  <Play size={11} aria-hidden="true" /> Enter Now
                                </button>
                              ) : (
                                <button type="button" className="contest-btn secondary" onClick={() => setActive('contests')}>
                                  Details
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <div>
                      <h3>
                        <BarChart3 size={15} aria-hidden="true" /> Top Performers
                      </h3>
                      <p>Redis Sorted Set Snapshot</p>
                    </div>
                    <button type="button" className="view-all" onClick={() => setActive('leaderboard')}>
                      Full board <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="card-body" style={{ paddingTop: 8, paddingBottom: 8 }}>
                    <div className="leaderboard-list">
                      {leaderboardList.slice(0, 5).map((entry) => (
                        <div className="lb-item" key={entry.rank}>
                          <div className={`lb-rank ${rankClass(entry.rank)}`}>
                            #{entry.rank}
                          </div>
                          <div className="lb-avatar" aria-hidden="true">
                            {entry.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)}
                          </div>
                          <div className="lb-info">
                            <h4>{entry.name}</h4>
                            <p>{entry.batch}</p>
                          </div>
                          <div className="lb-score">
                            {entry.score.toLocaleString()}
                            <span className={`lb-trend ${entry.trend}`} aria-label={entry.trend === 'up' ? 'Rising' : 'Falling'}>
                              {entry.trend === 'up' ? '▲' : '▼'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="card" style={{ marginBottom: 20 }}>
                <div className="card-header">
                  <div>
                    <h3>
                      <Target size={15} aria-hidden="true" /> Skill Benchmarking
                    </h3>
                    <p>Competency progress across core computer science tracks</p>
                  </div>
                  <button type="button" className="view-all" onClick={() => setActive('skills')}>
                    Radar View <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </div>
                <div className="card-body">
                  <div className="skills-grid">
                    {SKILLS.map((skill) => {
                      const SkillIcon = skill.Icon;
                      return (
                        <button
                          type="button"
                          className="skill-card"
                          key={skill.id}
                          onClick={() => setActive('skills')}
                        >
                          <div className="skill-header">
                            <div className="skill-header-left">
                              <span className="skill-icon" aria-hidden="true">
                                <SkillIcon size={15} />
                              </span>
                              <div className="skill-name">{skill.label}</div>
                            </div>
                            <div className="skill-count">{skill.solved}/{skill.total}</div>
                          </div>
                          <div className="skill-progress-bar">
                            <div className="skill-progress-fill" style={{ width: `${skill.pct}%`, backgroundColor: skill.color }} />
                          </div>
                          <div className="skill-stats">
                            <span>{skill.pct}%</span>
                            <span>{skill.level}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div>
                    <h3>
                      <Bell size={15} aria-hidden="true" /> Recent Activity
                    </h3>
                    <p>Latest platform and cohort events</p>
                  </div>
                  <button type="button" className="view-all" onClick={() => setActive('notifications')}>
                    All notifications <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </div>
                <div className="card-body" style={{ paddingTop: 6, paddingBottom: 6 }}>
                  <div className="activity-list">
                    {DEFAULT_ACTIVITY.map((a, i) => (
                      <div className="activity-item" key={i}>
                        <div className={`activity-dot ${a.type}`} aria-hidden="true" />
                        <div>
                          <div className="activity-text">{a.text}</div>
                          <div className="activity-time">{a.time}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {active === 'contests' && (
            <div className="card">
              <div className="card-header">
                <div>
                  <h3>
                    <Trophy size={15} aria-hidden="true" /> All Campus Contests
                  </h3>
                  <p>
                    {viewMode === 'FACULTY' || viewMode === 'ADMIN'
                      ? 'Author, schedule, and configure algorithmic problems for students'
                      : 'Register, participate, and inspect standings'}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {(viewMode === 'FACULTY' || viewMode === 'ADMIN') && (
                    <button type="button" className="btn-create-contest" onClick={() => setIsCreateModalOpen(true)}>
                      <Plus size={14} aria-hidden="true" /> Create New Contest
                    </button>
                  )}
                  <button type="button" className="btn-action-primary" onClick={() => navigate('/contest/1')}>
                    <Zap size={14} aria-hidden="true" /> Jump to Live Contest
                  </button>
                </div>
              </div>

              <div className="filter-pills">
                {['all', 'live', 'upcoming', 'ended'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`filter-btn ${contestFilter === status ? 'active' : ''}`}
                    onClick={() => setContestFilter(status)}
                  >
                    {status.toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="table-responsive">
                <table className="contest-table">
                  <thead>
                    <tr>
                      <th>Contest Name</th>
                      <th>Subject</th>
                      <th>Difficulty</th>
                      <th>Participants</th>
                      <th>Schedule / Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContests.map((c) => (
                      <tr key={c.id}>
                        <td style={{ fontWeight: 600 }}>{c.name}</td>
                        <td><span className="badge subject">{c.subject}</span></td>
                        <td><span className={`badge ${c.difficulty.toLowerCase()}`}>{c.difficulty}</span></td>
                        <td style={{ fontFamily: 'var(--font-mono)' }}>{c.participants.toLocaleString()} students</td>
                        <td>
                          {c.status === 'live' ? (
                            <span style={{ color: '#4ade80', fontWeight: 600 }}>
                              <span className="live-dot" aria-hidden="true" /> Live Now
                            </span>
                          ) : (
                            <span style={{ color: 'var(--text-secondary)' }}>{c.time}</span>
                          )}
                        </td>
                        <td>
                          {c.status === 'live' ? (
                            <button type="button" className="contest-btn" onClick={() => navigate(`/contest/${c.id}`)}>
                              <Play size={11} aria-hidden="true" /> {viewMode === 'STUDENT' ? 'Enter Workspace' : 'Inspect Workspace'}
                            </button>
                          ) : c.status === 'upcoming' ? (
                            <button type="button" className="contest-btn secondary" onClick={() => navigate(`/contest/${c.id}`)}>
                              {viewMode === 'STUDENT' ? 'Preview Problem' : 'Manage & Edit'}
                            </button>
                          ) : (
                            <button type="button" className="contest-btn secondary" onClick={() => setActive('leaderboard')}>
                              View Results
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {active === 'problems' && (
            <div className="card">
              <div className="card-header">
                <div>
                  <h3>
                    <Code2 size={15} aria-hidden="true" /> Problem Bank &amp; Practice
                  </h3>
                  <p>Curated challenges wired directly to the Monaco multi-language IDE</p>
                </div>
                <select
                  className="filter-btn"
                  value={problemDiff}
                  onChange={(e) => setProblemDiff(e.target.value)}
                  aria-label="Filter problems by difficulty"
                >
                  <option value="all">All Difficulties</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              <div className="table-responsive">
                <table className="contest-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Difficulty</th>
                      <th>Points</th>
                      <th>Acceptance</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProblems.map((prob) => (
                      <tr key={prob.id}>
                        <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{prob.id}</td>
                        <td style={{ fontWeight: 600 }}>{prob.title}</td>
                        <td><span className="badge lang">{prob.category}</span></td>
                        <td><span className={`badge ${prob.difficulty.toLowerCase()}`}>{prob.difficulty}</span></td>
                        <td style={{ color: 'var(--text-primary)', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{prob.points} pts</td>
                        <td style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{prob.acceptance}</td>
                        <td>
                          <button type="button" className="contest-btn" onClick={() => navigate(`/problem/${prob.id}`)}>
                            <Play size={11} aria-hidden="true" /> Solve
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {active === 'leaderboard' && (
            <div>
              <div className="podium-grid">
                <div className="podium-card second">
                  <div className="podium-badge">RANK #2</div>
                  <div className="podium-name">{leaderboardList[1]?.name || 'Priya Sharma'}</div>
                  <div className="podium-batch">{leaderboardList[1]?.batch || 'CSE-B 2025'}</div>
                  <div className="podium-score">{(leaderboardList[1]?.score || 2480).toLocaleString()} pts</div>
                </div>
                <div className="podium-card first">
                  <div className="podium-badge">
                    <Trophy size={13} aria-hidden="true" /> RANK #1
                  </div>
                  <div className="podium-name">{leaderboardList[0]?.name || 'Fullstack Tester'}</div>
                  <div className="podium-batch">{leaderboardList[0]?.batch || 'Faculty'}</div>
                  <div className="podium-score">{(leaderboardList[0]?.score || 2847).toLocaleString()} pts</div>
                </div>
                <div className="podium-card third">
                  <div className="podium-badge">RANK #3</div>
                  <div className="podium-name">{leaderboardList[2]?.name || 'Arpit Verma'}</div>
                  <div className="podium-batch">{leaderboardList[2]?.batch || 'CSE-A 2025'}</div>
                  <div className="podium-score">{(leaderboardList[2]?.score || 2310).toLocaleString()} pts</div>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div>
                    <h3>
                      <BarChart3 size={15} aria-hidden="true" /> Full Campus Standings
                    </h3>
                    <p><span className="live-dot" aria-hidden="true" />Synchronized via Redis ZSet &amp; WebSocket broker</p>
                  </div>
                  <button type="button" className="btn-action-primary" onClick={() => navigate('/contest/1')}>
                    <Zap size={14} aria-hidden="true" /> Join Contest to Compete
                  </button>
                </div>
                <div className="table-responsive">
                  <table className="contest-table">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Participant</th>
                        <th>Batch</th>
                        <th>Points</th>
                        <th>Trend</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaderboardList.map((entry) => (
                        <tr key={entry.rank} style={entry.name === userName ? { backgroundColor: 'var(--accent-primary-muted)' } : {}}>
                          <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>#{entry.rank}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div className="lb-avatar" aria-hidden="true">
                                {entry.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)}
                              </div>
                              <span style={{ fontWeight: 600 }}>{entry.name}</span>
                              {entry.name === userName && <span className="status-tag accepted">YOU</span>}
                            </div>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>{entry.batch}</td>
                          <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: '#4ade80' }}>
                            {entry.score.toLocaleString()}
                          </td>
                          <td>
                            <span style={{ color: entry.trend === 'up' ? '#4ade80' : '#f87171', fontWeight: 600, fontSize: 12 }}>
                              {entry.trend === 'up' ? '▲ Rising' : '▼ Falling'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {active === 'skills' && (
            <div>
              <div className="skills-radar-layout">
                <div className="card radar-panel">
                  <div style={{ width: '100%', marginBottom: 10 }}>
                    <h3 style={{ fontSize: 14, fontWeight: 600 }}>Competency Radar</h3>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>6-axis mastery distribution</p>
                  </div>
                  <SkillRadar skills={SKILLS} />
                </div>

                <div className="skills-grid">
                  {SKILLS.map((skill) => {
                    const SkillIcon = skill.Icon;
                    return (
                      <div className="skill-card" key={skill.id}>
                        <div className="skill-header">
                          <div className="skill-header-left">
                            <span className="skill-icon" aria-hidden="true">
                              <SkillIcon size={15} />
                            </span>
                            <div className="skill-name">{skill.label}</div>
                          </div>
                          <div className="skill-count">{skill.solved}/{skill.total}</div>
                        </div>
                        <div className="skill-progress-bar">
                          <div className="skill-progress-fill" style={{ width: `${skill.pct}%`, backgroundColor: skill.color }} />
                        </div>
                        <div className="skill-stats">
                          <span>{skill.level}</span>
                          <span>{skill.pct}% Mastery</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div>
                    <h3>
                      <Target size={15} aria-hidden="true" /> Benchmark Recommendations
                    </h3>
                    <p>Targeted drills based on your recent contest accuracy</p>
                  </div>
                </div>
                <div className="card-body">
                  <div className="recommendations-grid">
                    <div className="recommendation-card">
                      <div>
                        <h4>Algorithms &amp; Arrays</h4>
                        <p>Sharpen hash-map lookups and sliding-window patterns for placement rounds.</p>
                      </div>
                      <button type="button" className="contest-btn" onClick={() => navigate('/problem/1')}>
                        <Play size={11} aria-hidden="true" /> Practice Two Sum
                      </button>
                    </div>
                    <div className="recommendation-card">
                      <div>
                        <h4>DBMS Normalization</h4>
                        <p>Solve BCNF and functional dependency decomposition problems.</p>
                      </div>
                      <button type="button" className="contest-btn secondary" onClick={() => navigate('/problem/4')}>
                        <Play size={11} aria-hidden="true" /> Practice DBMS
                      </button>
                    </div>
                    <div className="recommendation-card">
                      <div>
                        <h4>IP Routing &amp; Subnets</h4>
                        <p>Master CIDR longest-prefix matching and network subnet calculations.</p>
                      </div>
                      <button type="button" className="contest-btn secondary" onClick={() => navigate('/problem/5')}>
                        <Play size={11} aria-hidden="true" /> Practice Networks
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {active === 'analytics' && (
            <div>
              <div className="stats-grid" style={{ marginBottom: 20 }}>
                <div className="stat-card">
                  <div className="stat-head">
                    <span className="stat-label">Total Contests</span>
                    <span className="stat-icon-muted" aria-hidden="true"><Trophy size={15} /></span>
                  </div>
                  <div className="stat-value">{analyticsData?.totalContests || contestsList.length}</div>
                  <div className="stat-meta up">Live in PostgreSQL</div>
                </div>
                <div className="stat-card">
                  <div className="stat-head">
                    <span className="stat-label">Active Contestants</span>
                    <span className="stat-icon-muted" aria-hidden="true"><Users size={15} /></span>
                  </div>
                  <div className="stat-value">{analyticsData?.totalStudents || 342}</div>
                  <div className="stat-meta up">Cohort enrolled</div>
                </div>
                <div className="stat-card">
                  <div className="stat-head">
                    <span className="stat-label">Platform Average</span>
                    <span className="stat-icon-muted" aria-hidden="true"><TrendingUp size={15} /></span>
                  </div>
                  <div className="stat-value">{analyticsData?.averagePlatformScore ? Math.round(analyticsData.averagePlatformScore) : 74} pts</div>
                  <div className="stat-meta up">Aggregated via Kafka</div>
                </div>
                <div className="stat-card">
                  <div className="stat-head">
                    <span className="stat-label">Top Cohort Rank</span>
                    <span className="stat-icon-muted" aria-hidden="true"><Award size={15} /></span>
                  </div>
                  <div className="stat-value">#1</div>
                  <div className="stat-meta">Verified benchmark</div>
                </div>
              </div>

              <div className="analytics-grid">
                <div className="card">
                  <div className="card-header">
                    <div>
                      <h3>
                        <BarChart3 size={15} aria-hidden="true" /> Domain Completion Breakdown
                      </h3>
                      <p>Average mastery across active CS modules</p>
                    </div>
                  </div>
                  <div className="card-body">
                    {SKILLS.map((s) => (
                      <div className="metric-bar-row" key={s.id}>
                        <div className="metric-bar-head">
                          <strong>{s.label}</strong>
                          <span>{s.pct}%</span>
                        </div>
                        <div className="metric-bar-track">
                          <div className="metric-bar-fill" style={{ width: `${s.pct}%`, backgroundColor: s.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <div>
                      <h3>
                        <Terminal size={15} aria-hidden="true" /> Live Analytics Service Payload
                      </h3>
                      <p>Direct stream output from /api/analytics/dashboard (:8086)</p>
                    </div>
                  </div>
                  <div className="card-body">
                    <pre
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border)',
                        padding: 14,
                        borderRadius: 'var(--radius-sm)',
                        fontSize: 12,
                        fontFamily: 'var(--font-mono)',
                        color: 'var(--text-secondary)',
                        overflowX: 'auto',
                        lineHeight: 1.6,
                      }}
                    >
                      {analyticsData
                        ? JSON.stringify(analyticsData, null, 2)
                        : 'Waiting for analytics stream from :8086 (start Docker stack to view live JSON)...'}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          )}

          {active === 'submissions' && (
            <div className="card">
              <div className="card-header">
                <div>
                  <h3>
                    <FileCode2 size={15} aria-hidden="true" />{' '}
                    {viewMode === 'FACULTY' || viewMode === 'ADMIN'
                      ? 'All Student Submissions (Class Cohort)'
                      : 'My Submissions History'}
                  </h3>
                  <p>
                    {viewMode === 'FACULTY' || viewMode === 'ADMIN'
                      ? 'Cohort audit feed · Solutions evaluated across Submission & Evaluation services'
                      : 'Evaluated solutions recorded in PostgreSQL'}
                  </p>
                </div>
                <button type="button" className="btn-action-primary" onClick={() => navigate('/contest/1')}>
                  <Plus size={14} aria-hidden="true" /> Submit New Code
                </button>
              </div>
              <div className="table-responsive">
                <table className="contest-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      {(viewMode === 'FACULTY' || viewMode === 'ADMIN') && <th>Student Candidate</th>}
                      <th>Problem</th>
                      <th>Language</th>
                      <th>Status / Verdict</th>
                      <th>Score</th>
                      <th>Submitted At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewMode === 'FACULTY' || viewMode === 'ADMIN' ? (
                      cohortSubmissions.map((sub) => (
                        <tr key={sub.id}>
                          <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>#{sub.id}</td>
                          <td style={{ fontWeight: 600 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div className="lb-avatar" style={{ width: 26, height: 26, fontSize: 10 }} aria-hidden="true">
                                {sub.studentName.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)}
                              </div>
                              {sub.studentName}
                            </div>
                          </td>
                          <td style={{ fontWeight: 600 }}>{sub.problem}</td>
                          <td><span className="badge lang">{sub.language}</span></td>
                          <td>
                            <span
                              className={`status-tag ${
                                sub.status === 'EVALUATED'
                                  ? 'evaluated'
                                  : sub.status === 'WRONG_ANSWER'
                                  ? 'failed'
                                  : 'pending'
                              }`}
                            >
                              {sub.status === 'EVALUATED' && <CheckCircle2 size={11} aria-hidden="true" />}
                              {sub.status === 'WRONG_ANSWER' && <XCircle size={11} aria-hidden="true" />}
                              {sub.status !== 'EVALUATED' && sub.status !== 'WRONG_ANSWER' && <Clock size={11} aria-hidden="true" />}
                              {sub.status === 'EVALUATED'
                                ? 'ACCEPTED'
                                : sub.status === 'WRONG_ANSWER'
                                ? 'WRONG ANSWER'
                                : sub.status}
                            </span>
                          </td>
                          <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: sub.score >= 80 ? '#4ade80' : '#facc15' }}>
                            {sub.score} pts
                          </td>
                          <td style={{ color: 'var(--text-secondary)', fontSize: 12, fontFamily: 'var(--font-mono)' }}>
                            {new Date(sub.submittedAt).toLocaleDateString()} {new Date(sub.submittedAt).toLocaleTimeString()}
                          </td>
                        </tr>
                      ))
                    ) : submissionsList.length > 0 ? (
                      submissionsList.map((sub) => (
                        <tr key={sub.id}>
                          <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>#{sub.id}</td>
                          <td style={{ fontWeight: 600 }}>Problem #{sub.problemId}</td>
                          <td><span className="badge lang">{sub.language}</span></td>
                          <td>
                            <span className={`status-tag ${sub.status === 'EVALUATED' ? 'evaluated' : 'pending'}`}>
                              {sub.status === 'EVALUATED' ? 'ACCEPTED' : sub.status}
                            </span>
                          </td>
                          <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: '#4ade80' }}>
                            {sub.score || 100} pts
                          </td>
                          <td style={{ color: 'var(--text-secondary)', fontSize: 12, fontFamily: 'var(--font-mono)' }}>
                            {new Date(sub.submittedAt).toLocaleDateString()} {new Date(sub.submittedAt).toLocaleTimeString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-secondary)' }}>
                          No submissions recorded yet. Click &quot;Submit New Code&quot; to test in the live workspace.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {active === 'notifications' && (
            <div className="card">
              <div className="card-header">
                <div>
                  <h3>
                    <Bell size={15} aria-hidden="true" /> Notification Center
                  </h3>
                  <p>Live campus broadcasts from Notification Service (:8087)</p>
                </div>
                <button type="button" className="view-all">
                  Mark all as read
                </button>
              </div>
              <div className="card-body">
                <div className="activity-list">
                  {notificationsList.length > 0 ? (
                    notificationsList.map((notif) => (
                      <div className="activity-item" key={notif.id}>
                        <div
                          className={`activity-dot ${
                            notif.type?.includes('STARTED')
                              ? 'green'
                              : notif.type?.includes('ENDED')
                              ? 'orange'
                              : 'purple'
                          }`}
                          aria-hidden="true"
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
                            {notif.title}
                          </div>
                          <div className="activity-text">{notif.message}</div>
                          <div className="activity-time">
                            {new Date(notif.createdAt).toLocaleDateString()} {new Date(notif.createdAt).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    DEFAULT_ACTIVITY.map((a, i) => (
                      <div className="activity-item" key={i}>
                        <div className={`activity-dot ${a.type}`} aria-hidden="true" />
                        <div>
                          <div className="activity-text">{a.text}</div>
                          <div className="activity-time">{a.time}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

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
