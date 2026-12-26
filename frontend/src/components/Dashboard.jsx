import React, { useState, useEffect, useLayoutEffect, useContext, useRef, useCallback } from 'react';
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
  Eye,
  AlertTriangle,
} from 'lucide-react';
import { AuthContext } from '../context/authStore';
import { useTheme } from '../context/themeStore';
import { useWS } from '../context/wsStore';
import BrandMark from './BrandMark';
import CreateContestModal from './CreateContestModal';
import AddProblemModal from './AddProblemModal';
import SubmissionInspectorModal from './SubmissionInspectorModal';
import SkillRadar from './SkillRadar';
import ActivityHeatmap from './ActivityHeatmap';
import { PROBLEM_BANK } from './solver/problemBankData';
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

const FALLBACK_CONTESTS = [
  { id: 1, name: 'Java & Algorithms Championship', subject: 'DSA', difficulty: 'Medium', participants: 342, time: 'Live', status: 'live' },
];

const BASE_SKILLS = [
  { id: 'dsa', Icon: Layers, label: 'Data Structures & Algorithms', shortLabel: 'DSA', baselineSolved: 12, total: 30 },
  { id: 'dbms', Icon: Database, label: 'Database Systems', shortLabel: 'DBMS', baselineSolved: 6, total: 20 },
  { id: 'cn', Icon: Globe, label: 'Computer Networks', shortLabel: 'CN', baselineSolved: 5, total: 20 },
  { id: 'cc', Icon: Cloud, label: 'Cloud Computing', shortLabel: 'Cloud', baselineSolved: 3, total: 15 },
  { id: 'fsd', Icon: Code2, label: 'Full Stack Development', shortLabel: 'FSD', baselineSolved: 8, total: 25 },
  { id: 'os', Icon: Cpu, label: 'Operating Systems', shortLabel: 'OS', baselineSolved: 4, total: 20 },
];

const INFRA_NODES = [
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

const formatDuration = (ms) => {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
};

const deriveContestStatus = (c, nowMs) => {
  const startMs = c.startTime ? new Date(c.startTime).getTime() : null;
  const endMs = c.endTime ? new Date(c.endTime).getTime() : null;
  if (endMs && !Number.isNaN(endMs) && endMs <= nowMs) return 'ended';
  if (startMs && !Number.isNaN(startMs) && startMs > nowMs) return 'upcoming';
  if (c.status === 'ENDED') return 'ended';
  if (c.status === 'UPCOMING' && startMs && startMs > nowMs) return 'upcoming';
  return 'live';
};

const formatContestWindow = (c, nowMs) => {
  const st = deriveContestStatus(c, nowMs);
  if (st === 'live' && c.endTime) {
    const endMs = new Date(c.endTime).getTime();
    if (!Number.isNaN(endMs) && endMs > nowMs) {
      return `Live · ${formatDuration(endMs - nowMs)}`;
    }
    return 'Live now';
  }
  if (st === 'upcoming' && c.startTime) {
    const startMs = new Date(c.startTime).getTime();
    if (!Number.isNaN(startMs)) {
      return `Starts in ${formatDuration(startMs - nowMs)}`;
    }
  }
  return st === 'ended' ? 'Ended' : c.status || 'Active';
};

const Dashboard = () => {
  const { user, token, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useTheme();
  const { connected: wsConnected, subscribeToLeaderboard, subscribeToEvents } = useWS();
  const [active, setActive] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [contestFilter, setContestFilter] = useState('all');
  const [problemSearch, setProblemSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [problemDiff, setProblemDiff] = useState('all');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const navigate = useNavigate();
  const userMenuRef = useRef(null);
  const navBarRef = useRef(null);
  const navBtnRefs = useRef({});
  const [navPill, setNavPill] = useState({ left: 0, width: 0, visible: false });

  const initialRole = user?.role?.toUpperCase() || 'FACULTY';
  const [viewMode, setViewMode] = useState(initialRole);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [addProblemContest, setAddProblemContest] = useState(null);
  const [inspectedSubmission, setInspectedSubmission] = useState(null);

  const [analyticsData, setAnalyticsData] = useState(null);
  const [submissionsList, setSubmissionsList] = useState([]);
  const [cohortSubmissions, setCohortSubmissions] = useState([]);
  const [similarityMatches, setSimilarityMatches] = useState([]);
  const [notificationsList, setNotificationsList] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [realtimeEvents, setRealtimeEvents] = useState([]);
  const [contestsList, setContestsList] = useState(FALLBACK_CONTESTS);
  const [problemsList, setProblemsList] = useState(
    PROBLEM_BANK.map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      difficulty: p.difficulty,
      points: p.points,
      acceptance: p.acceptance || '72.0%',
    }))
  );
  const [rawLeaderboard, setRawLeaderboard] = useState([]);
  const [directoryUsers, setDirectoryUsers] = useState([]);
  const [clusterNodes, setClusterNodes] = useState(
    INFRA_NODES.map((m) => ({ ...m, status: 'ONLINE' }))
  );

  const userName = user?.name || 'Candidate';
  const initials = userName.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useLayoutEffect(() => {
    const updatePill = () => {
      const btn = navBtnRefs.current[active];
      const bar = navBarRef.current;
      if (!btn || !bar || btn.offsetWidth === 0) {
        setNavPill((p) => (p.visible ? { ...p, visible: false } : p));
        return;
      }
      setNavPill({
        left: btn.offsetLeft + 10,
        width: Math.max(0, btn.offsetWidth - 20),
        visible: true,
      });
    };
    updatePill();
    window.addEventListener('resize', updatePill);
    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && navBarRef.current) {
      ro = new ResizeObserver(updatePill);
      ro.observe(navBarRef.current);
    }
    document.fonts?.ready?.then(updatePill).catch(() => {});
    return () => {
      window.removeEventListener('resize', updatePill);
      ro?.disconnect();
    };
  }, [active]);

  const handleSpotlightMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const syncAllData = useCallback(async () => {
    if (!token) return;
    const authHeaders = { Authorization: `Bearer ${token}` };
    const apiBase = import.meta.env.VITE_API_URL;
    const userId = user?.id || 2;

    const reqs = await Promise.allSettled([
      axios.get(`${apiBase}/contests`, { headers: authHeaders }),
      axios.get(`${apiBase}/contests/problems`, { headers: authHeaders }),
      axios.get(`${apiBase}/analytics/dashboard`, { headers: authHeaders }),
      axios.get(`${apiBase}/submissions/user/${userId}`, { headers: authHeaders }),
      axios.get(`${apiBase}/submissions/contest/1`, { headers: authHeaders }),
      axios.get(`${apiBase}/notifications/user/${userId}`, { headers: authHeaders }),
      axios.get(`${apiBase}/notifications/user/${userId}/unread-count`, { headers: authHeaders }),
      axios.get(`${apiBase}/leaderboard/1`, { headers: authHeaders }),
      axios.get(`${apiBase}/gateway/health`, { headers: authHeaders }),
      user?.role === 'ADMIN' || user?.role === 'FACULTY'
        ? axios.get(`${apiBase}/auth/users`, { headers: authHeaders })
        : Promise.resolve({ data: [] }),
      user?.role === 'ADMIN' || user?.role === 'FACULTY'
        ? axios.get(`${apiBase}/submissions/contest/1/similarity`, { headers: authHeaders })
        : Promise.resolve({ data: [] }),
    ]);

    const [
      contestsRes,
      problemsRes,
      analyticsRes,
      userSubsRes,
      contestSubsRes,
      notifsRes,
      unreadRes,
      lbRes,
      healthRes,
      usersRes,
      similarityRes,
    ] = reqs;

    if (contestsRes.status === 'fulfilled' && Array.isArray(contestsRes.value.data) && contestsRes.value.data.length > 0) {
      const mapped = contestsRes.value.data.map((c) => ({
        id: c.id,
        name: c.title,
        subject: c.subject || 'CS',
        difficulty: c.difficulty ? c.difficulty.charAt(0).toUpperCase() + c.difficulty.slice(1).toLowerCase() : 'Medium',
        participants: c.maxParticipants || 100,
        startTime: c.startTime,
        endTime: c.endTime,
        status: c.status,
      }));
      setContestsList(mapped);
    }

    if (problemsRes.status === 'fulfilled' && Array.isArray(problemsRes.value.data) && problemsRes.value.data.length > 0) {
      const merged = problemsRes.value.data.map((p) => {
        const ref = PROBLEM_BANK.find(
          (b) => b.id === p.id || b.title.toLowerCase() === (p.title || '').toLowerCase()
        );
        return {
          id: p.id,
          contestId: p.contestId,
          title: p.title,
          category: ref?.category || p.type || 'CODING',
          difficulty: ref?.difficulty || 'Medium',
          points: p.points || ref?.points || 100,
          acceptance: ref?.acceptance || '76.4%',
        };
      });
      PROBLEM_BANK.forEach((b) => {
        if (!merged.some((m) => m.id === b.id || m.title.toLowerCase() === b.title.toLowerCase())) {
          merged.push({
            id: b.id,
            title: b.title,
            category: b.category,
            difficulty: b.difficulty,
            points: b.points,
            acceptance: b.acceptance || '72.0%',
          });
        }
      });
      setProblemsList(merged);
    }

    if (analyticsRes.status === 'fulfilled' && analyticsRes.value.data && typeof analyticsRes.value.data === 'object') {
      setAnalyticsData(analyticsRes.value.data);
    }

    if (userSubsRes.status === 'fulfilled' && Array.isArray(userSubsRes.value.data)) {
      setSubmissionsList(userSubsRes.value.data);
    }

    if (contestSubsRes.status === 'fulfilled' && Array.isArray(contestSubsRes.value.data)) {
      setCohortSubmissions(contestSubsRes.value.data);
    }

    if (notifsRes.status === 'fulfilled' && Array.isArray(notifsRes.value.data)) {
      setNotificationsList(notifsRes.value.data);
    }

    if (unreadRes.status === 'fulfilled' && typeof unreadRes.value.data?.unreadCount === 'number') {
      setUnreadCount(unreadRes.value.data.unreadCount);
    }

    if (lbRes.status === 'fulfilled' && Array.isArray(lbRes.value.data)) {
      setRawLeaderboard(lbRes.value.data);
    }

    if (healthRes.status === 'fulfilled' && Array.isArray(healthRes.value.data) && healthRes.value.data.length > 0) {
      setClusterNodes(healthRes.value.data);
    }

    if (usersRes.status === 'fulfilled' && Array.isArray(usersRes.value.data) && usersRes.value.data.length > 0) {
      setDirectoryUsers(
        usersRes.value.data.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          batch: u.role === 'ADMIN' ? 'Platform Staff' : u.role === 'FACULTY' ? 'CS Faculty' : 'Campus Cohort',
          status: 'ACTIVE',
        }))
      );
    }

    if (similarityRes.status === 'fulfilled' && Array.isArray(similarityRes.value.data)) {
      setSimilarityMatches(similarityRes.value.data);
    }

    setLastSyncedAt(new Date());
  }, [token, user?.id, user?.role]);

  useEffect(() => {
    const initTimer = setTimeout(() => {
      syncAllData();
    }, 0);
    const poll = setInterval(syncAllData, 10000);
    const onFocus = () => syncAllData();
    window.addEventListener('focus', onFocus);
    return () => {
      clearTimeout(initTimer);
      clearInterval(poll);
      window.removeEventListener('focus', onFocus);
    };
  }, [syncAllData]);

  useEffect(() => {
    const unsubLb = subscribeToLeaderboard(1, (data) => {
      if (data && Array.isArray(data.entries)) {
        setRawLeaderboard(data.entries);
        setLastSyncedAt(new Date());
      } else if (Array.isArray(data)) {
        setRawLeaderboard(data);
        setLastSyncedAt(new Date());
      }
    });

    const unsubEvents = subscribeToEvents((evt) => {
      if (!evt || typeof evt !== 'object') return;
      setRealtimeEvents((prev) => [evt, ...prev].slice(0, 12));
      syncAllData();
    });

    return () => {
      unsubLb();
      unsubEvents();
    };
  }, [subscribeToLeaderboard, subscribeToEvents, syncAllData]);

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
      startTime: newContest.startTime,
      endTime: newContest.endTime,
      status: newContest.status || 'LIVE',
    };
    setContestsList((prev) => [mapped, ...prev]);
    setActive('contests');
    syncAllData();
  };

  const handleProblemAdded = () => {
    syncAllData();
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
      syncAllData();
    } catch {
      syncAllData();
    }
  };

  const handleMarkAllRead = async () => {
    if (!token || !user?.id) return;
    setUnreadCount(0);
    setNotificationsList((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await axios.put(
        `${import.meta.env.VITE_API_URL}/notifications/user/${user.id}/mark-all-read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch {
      // ignore
    }
  };

  const resolveUserName = (uid, fallbackName) => {
    if (user?.id && Number(uid) === Number(user.id)) return user.name;
    const found = directoryUsers.find((u) => Number(u.id) === Number(uid));
    if (found?.name) return found.name;
    if (fallbackName && !fallbackName.startsWith('user-')) return fallbackName;
    return `Candidate #${uid}`;
  };

  const resolveUserBatch = (uid) => {
    const found = directoryUsers.find((u) => Number(u.id) === Number(uid));
    return found?.batch || 'Campus Cohort';
  };

  const leaderboardList = rawLeaderboard.map((e, idx) => ({
    rank: e.rank || idx + 1,
    userId: e.userId,
    name: resolveUserName(e.userId, e.username),
    batch: resolveUserBatch(e.userId),
    score: Math.round(e.score || 0),
    trend: 'up',
  }));

  const normalizedContests = contestsList.map((c) => {
    const derived = deriveContestStatus(c, nowMs);
    return {
      ...c,
      liveStatus: derived,
      windowLabel: formatContestWindow(c, nowMs),
    };
  });

  const filteredContests = normalizedContests.filter((c) => {
    if (contestFilter === 'all') return true;
    return c.liveStatus === contestFilter;
  });

  const filteredProblems = problemsList.filter((p) => {
    const matchSearch =
      p.title.toLowerCase().includes(problemSearch.toLowerCase()) ||
      (p.category || '').toLowerCase().includes(problemSearch.toLowerCase());
    const matchDiff = problemDiff === 'all' || (p.difficulty || '').toLowerCase() === problemDiff.toLowerCase();
    return matchSearch && matchDiff;
  });

  const quickSearchContests = problemSearch.trim()
    ? normalizedContests.filter((c) => c.name.toLowerCase().includes(problemSearch.toLowerCase())).slice(0, 3)
    : [];
  const quickSearchProblems = problemSearch.trim() ? filteredProblems.slice(0, 4) : [];

  const onlineServiceCount = clusterNodes.filter((n) => n.status === 'ONLINE' && n.port?.startsWith(':808')).length;
  const liveContest = normalizedContests.find((c) => c.liveStatus === 'live') || normalizedContests[0];

  const allLiveSubmissions = [
    ...submissionsList,
    ...cohortSubmissions.filter((cs) => !submissionsList.some((us) => us.id === cs.id)),
  ];

  const liveSkills = BASE_SKILLS.map((skill) => {
    const acceptedInTrack = allLiveSubmissions.filter((s) => {
      const verdict = (s.verdict || s.status || '').toUpperCase();
      if (verdict !== 'ACCEPTED' && verdict !== 'EVALUATED') return false;
      const prob = problemsList.find((p) => p.id === s.problemId);
      const cat = (prob?.category || 'DSA').toUpperCase();
      return cat === skill.id.toUpperCase() || (skill.id === 'dsa' && cat === 'CODING');
    }).length;
    const solved = Math.min(skill.total, skill.baselineSolved + acceptedInTrack);
    const pct = Math.round((solved / skill.total) * 100);
    const level = pct >= 65 ? 'Advanced' : pct >= 45 ? 'Intermediate' : 'Developing';
    return { ...skill, solved, pct, level };
  });

  const liveActivity = [
    ...realtimeEvents.map((evt) => {
      if (evt.type === 'EVALUATION_COMPLETED') {
        const actor = resolveUserName(evt.userId);
        const passed = Number(evt.score || 0) > 0;
        const prob = problemsList.find((p) => Number(p.id) === Number(evt.problemId));
        return {
          type: passed ? 'green' : 'orange',
          text: (
            <>
              <strong>{actor}</strong> {passed ? 'passed' : 'attempted'}{' '}
              <strong>{prob?.title || `Problem #${evt.problemId}`}</strong> ({Math.round(evt.score || 0)} pts)
            </>
          ),
          time: evt.timestamp ? new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'Just now',
        };
      }
      return {
        type: 'blue',
        text: <><strong>{evt.title || 'Contest Update'}</strong> — {evt.eventType || 'LIVE'}</>,
        time: evt.timestamp ? new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now',
      };
    }),
    ...notificationsList.map((n) => ({
      type: n.type?.includes('ENDED') ? 'orange' : 'blue',
      text: <><strong>{n.title || 'Notification'}</strong>{n.message ? ` — ${n.message}` : ''}</>,
      time: n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent',
    })),
    ...allLiveSubmissions
      .slice()
      .sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0))
      .slice(0, 5)
      .map((s) => {
        const v = (s.verdict || s.status || '').toUpperCase();
        const actor = resolveUserName(s.userId);
        const prob = problemsList.find((p) => Number(p.id) === Number(s.problemId));
        return {
          type: v === 'ACCEPTED' || v === 'EVALUATED' ? 'green' : 'orange',
          text: (
            <>
              <strong>{actor}</strong> submitted <strong>{prob?.title || `Problem #${s.problemId}`}</strong> ({s.language || 'Code'}) — {v}
            </>
          ),
          time: s.submittedAt ? new Date(s.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent',
        };
      }),
  ].slice(0, 6);

  const myLbEntry = leaderboardList.find((e) => user?.id && Number(e.userId) === Number(user.id));
  const acceptedUserCount = new Set(
    submissionsList
      .filter((s) => ['ACCEPTED', 'EVALUATED'].includes((s.verdict || s.status || '').toUpperCase()))
      .map((s) => s.problemId)
  ).size;

  const pageMeta = (() => {
    switch (active) {
      case 'dashboard':
        return {
          title: viewMode === 'ADMIN' ? 'Department Overview' : viewMode === 'FACULTY' ? 'Course & Contest Desk' : 'Workspace Overview',
          subtitle:
            viewMode === 'ADMIN'
              ? 'Manage enrolled accounts, live assessment windows, and platform health.'
              : viewMode === 'FACULTY'
              ? 'Author coding assessments, inspect live submission verdicts, and follow standings.'
              : 'Live coding rounds, submission activity, and benchmark progress.',
        };
      case 'contests':
        return { title: 'Contests & Assessments', subtitle: 'Timed programming rounds synced with PostgreSQL and Kafka.' };
      case 'problems':
        return { title: 'Problemset', subtitle: 'Active assessment problems executable in Java 21, Python 3.12, C++ 20, and Node.js.' };
      case 'leaderboard':
        return { title: 'Standings', subtitle: 'Live cohort ranking streamed over WebSocket from Redis Sorted Sets.' };
      case 'skills':
        return { title: 'Skill Matrix', subtitle: 'Topic proficiency updated automatically from evaluated submissions.' };
      case 'analytics':
        return { title: 'Analytics & Telemetry', subtitle: 'Live cohort metrics and gateway health probes.' };
      case 'submissions':
        return {
          title: viewMode === 'STUDENT' ? 'My Submissions' : 'Cohort Submissions',
          subtitle: 'Real-time evaluation feed with judge verdicts and execution timings.',
        };
      case 'notifications':
        return { title: 'Inbox & Alerts', subtitle: 'Real-time contest events and leaderboard notifications.' };
      default:
        return { title: 'CampusIQ', subtitle: '' };
    }
  })();

  const metricStrip =
    viewMode === 'ADMIN'
      ? [
          { label: 'Services Online', value: `${onlineServiceCount}/8`, note: 'Live probe (10s)', target: 'analytics' },
          { label: 'Registered Users', value: String(directoryUsers.length), note: 'PostgreSQL directory', target: 'dashboard' },
          { label: 'Contests', value: String(normalizedContests.length), note: `${normalizedContests.filter((c) => c.liveStatus === 'live').length} active`, target: 'contests' },
          { label: 'Cohort Submissions', value: String(cohortSubmissions.length), note: 'Live submission stream', target: 'submissions' },
        ]
      : viewMode === 'FACULTY'
      ? [
          { label: 'Total Contests', value: String(normalizedContests.length), note: `${normalizedContests.filter((c) => c.liveStatus === 'live').length} live now`, target: 'contests' },
          { label: 'Cohort Runs', value: String(cohortSubmissions.length), note: 'Recorded in judge', target: 'submissions' },
          { label: 'Cohort Average', value: `${analyticsData?.averagePlatformScore ? Math.round(analyticsData.averagePlatformScore) : 0} pts`, note: 'Live analytics feed', target: 'analytics' },
          { label: 'Ranked Candidates', value: String(leaderboardList.length), note: 'On active standings', target: 'leaderboard' },
        ]
      : [
          { label: 'Contest Score', value: myLbEntry ? `${myLbEntry.score} pts` : `${submissionsList.reduce((acc, s) => acc + (s.score || 0), 0)} pts`, note: myLbEntry ? `Rank #${myLbEntry.rank}` : 'Unranked yet', target: 'leaderboard' },
          { label: 'Problems Passed', value: String(acceptedUserCount), note: `of ${problemsList.length} cataloged`, target: 'problems' },
          { label: 'My Submissions', value: String(submissionsList.length), note: 'Live run history', target: 'submissions' },
          { label: 'Live Contests', value: String(normalizedContests.filter((c) => c.liveStatus === 'live').length), note: liveContest?.windowLabel || 'Ready', target: 'contests' },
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

            <nav ref={navBarRef} className="top-nav-links" aria-label="Primary navigation">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  ref={(el) => {
                    navBtnRefs.current[item.id] = el;
                  }}
                  type="button"
                  className={`top-nav-link ${active === item.id ? 'active' : ''}`}
                  onClick={() => handleSelectNav(item.id)}
                  aria-current={active === item.id ? 'page' : undefined}
                >
                  {item.label}
                </button>
              ))}
              {navPill.visible && (
                <span
                  className="nav-active-indicator"
                  style={{
                    width: `${navPill.width}px`,
                    transform: `translateX(${navPill.left}px)`,
                  }}
                  aria-hidden="true"
                />
              )}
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
                          <span className={`pill-diff ${(p.difficulty || 'medium').toLowerCase()}`}>{p.difficulty}</span>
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
              aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
              title="Notifications"
            >
              <Bell size={16} aria-hidden="true" />
              {unreadCount > 0 && <span className="notif-dot" aria-hidden="true" />}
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
              Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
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
            <span className="sync-status-pill" title="Real-time WebSocket and periodic data synchronization">
              <span className={`live-dot ${wsConnected ? '' : 'offline'}`} aria-hidden="true" />
              <span>
                {wsConnected ? 'Live Stream' : 'Syncing'}
                {lastSyncedAt ? ` · ${lastSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}` : ''}
              </span>
            </span>
            {(viewMode === 'ADMIN' || viewMode === 'FACULTY') && active !== 'contests' && (
              <button type="button" className="btn-secondary-action" onClick={() => navigate('/contest/1')}>
                <Code2 size={14} aria-hidden="true" />
                <span>Open judge workspace</span>
              </button>
            )}
          </div>
        </div>

        <div key={active} className="dashboard-view-enter">
        {active === 'dashboard' && (
          <>
            <section className="metric-strip" aria-label="Key metrics">
              {metricStrip.map((m) => (
                <button
                  key={m.label}
                  type="button"
                  className="metric-cell spotlight-card"
                  onPointerMove={handleSpotlightMove}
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
                    {liveContest.liveStatus === 'live' ? 'LIVE ROUND' : 'FEATURED'}
                  </span>
                  <strong>{liveContest.name}</strong>
                  <span className="active-round-meta">
                    {liveContest.subject} · {liveContest.difficulty} · {liveContest.windowLabel}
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
                      <p>Active and scheduled coding assessments</p>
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
                          <th>Capacity</th>
                          <th>Window</th>
                          <th aria-label="Action" />
                        </tr>
                      </thead>
                      <tbody>
                        {normalizedContests.slice(0, 6).map((c) => (
                          <tr key={c.id}>
                            <td className="cell-strong">{c.name}</td>
                            <td><span className="pill-neutral">{c.subject}</span></td>
                            <td><span className={`pill-diff ${c.difficulty.toLowerCase()}`}>{c.difficulty}</span></td>
                            <td className="cell-mono">{c.participants.toLocaleString()}</td>
                            <td>
                              {c.liveStatus === 'live' ? (
                                <span className="status-live">
                                  <span className="live-dot" aria-hidden="true" /> {c.windowLabel}
                                </span>
                              ) : (
                                <span className="cell-muted cell-mono">{c.windowLabel}</span>
                              )}
                            </td>
                            <td className="cell-right">
                              {c.liveStatus === 'live' ? (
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
                                  onClick={() => navigate(`/contest/${c.id}`)}
                                >
                                  Open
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
                      <p>Live submission timestamps over the last 12 weeks</p>
                    </div>
                    <button type="button" className="panel-link" onClick={() => setActive('submissions')}>
                      Submission log <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="panel-body">
                    <ActivityHeatmap submissions={allLiveSubmissions} isDark={theme === 'dark'} referenceMs={nowMs} />
                  </div>
                </section>

                {viewMode === 'ADMIN' && (
                  <section className="panel">
                    <div className="panel-header">
                      <div>
                        <h2>Account Directory</h2>
                        <p>Role permissions synced with Auth Service</p>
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
                          {directoryUsers.length > 0 ? (
                            directoryUsers.map((u) => (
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
                            ))
                          ) : (
                            <tr>
                              <td colSpan={5} className="empty-table-cell">Loading registered accounts…</td>
                            </tr>
                          )}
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
                      <p>Live WebSocket leaderboard</p>
                    </div>
                    <button type="button" className="panel-link" onClick={() => setActive('leaderboard')}>
                      Full board <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="compact-list">
                    {leaderboardList.length > 0 ? (
                      leaderboardList.slice(0, 5).map((entry) => (
                        <div className="compact-rank-row" key={entry.userId || entry.rank}>
                          <span className="compact-rank-num">#{entry.rank}</span>
                          <div className="compact-rank-user">
                            <strong>{entry.name}</strong>
                            <span>{entry.batch}</span>
                          </div>
                          <span className="compact-rank-score">{entry.score.toLocaleString()}</span>
                        </div>
                      ))
                    ) : (
                      <div className="panel-body cell-muted" style={{ fontSize: 12.5 }}>
                        No scored submissions yet in Contest #1.
                      </div>
                    )}
                  </div>
                </section>

                <section className="panel">
                  <div className="panel-header">
                    <div>
                      <h2>Topic Mastery</h2>
                      <p>Live solved problem progression</p>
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
                      <h2>Live Activity Feed</h2>
                      <p>Real-time submissions &amp; contest events</p>
                    </div>
                    <button type="button" className="panel-link" onClick={() => setActive('notifications')}>
                      Inbox <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="panel-body timeline-list">
                    {liveActivity.length > 0 ? (
                      liveActivity.slice(0, 5).map((a, idx) => (
                        <div className="timeline-row" key={idx}>
                          <span className={`timeline-dot ${a.type}`} aria-hidden="true" />
                          <div>
                            <div className="timeline-text">{a.text}</div>
                            <div className="timeline-time">{a.time}</div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="cell-muted" style={{ fontSize: 12.5 }}>
                        Waiting for live submission or contest events…
                      </div>
                    )}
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
                <p>Live contests and countdowns synced with Contest Service</p>
              </div>
              <div className="panel-actions-row">
                {(viewMode === 'FACULTY' || viewMode === 'ADMIN') && (
                  <button type="button" className="btn-secondary-action" onClick={() => setIsCreateModalOpen(true)}>
                    <Plus size={14} aria-hidden="true" /> Create contest
                  </button>
                )}
                <button type="button" className="btn-emerald-action" onClick={() => navigate(`/contest/${liveContest?.id || 1}`)}>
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
                    <th>Capacity</th>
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
                        {c.liveStatus === 'live' ? (
                          <span className="status-live">
                            <span className="live-dot" aria-hidden="true" /> {c.windowLabel}
                          </span>
                        ) : (
                          <span className="cell-muted cell-mono">{c.windowLabel}</span>
                        )}
                      </td>
                      <td className="cell-right">
                        <div className="table-actions-inline">
                          {(viewMode === 'FACULTY' || viewMode === 'ADMIN') && (
                            <button
                              type="button"
                              className="table-btn-ghost"
                              onClick={() => setAddProblemContest(c)}
                              title={`Add problem to ${c.name}`}
                            >
                              + Problem
                            </button>
                          )}
                          {c.liveStatus === 'live' ? (
                            <button type="button" className="table-btn-primary" onClick={() => navigate(`/contest/${c.id}`)}>
                              {viewMode === 'STUDENT' ? 'Enter' : 'Inspect'}
                            </button>
                          ) : c.liveStatus === 'upcoming' ? (
                            <button type="button" className="table-btn-ghost" onClick={() => navigate(`/contest/${c.id}`)}>
                              {viewMode === 'STUDENT' ? 'Preview' : 'Manage'}
                            </button>
                          ) : (
                            <button type="button" className="table-btn-ghost" onClick={() => setActive('leaderboard')}>
                              Results
                            </button>
                          )}
                        </div>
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
                <p>Live problem catalog backed by PostgreSQL and executed in the multi-language sandbox</p>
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
                      <td><span className={`pill-diff ${(prob.difficulty || 'medium').toLowerCase()}`}>{prob.difficulty}</span></td>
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
            {leaderboardList.length > 0 && (
              <section className="metric-strip" aria-label="Top three standings">
                {[0, 1, 2].map((idx) => {
                  const p = leaderboardList[idx];
                  if (!p) return null;
                  return (
                    <div className="metric-cell" key={p.userId || p.rank}>
                      <span className="metric-label">Rank #{p.rank} · {p.batch}</span>
                      <span className="metric-value" style={{ fontSize: 20 }}>{p.name}</span>
                      <span className="metric-note">{p.score.toLocaleString()} pts</span>
                    </div>
                  );
                })}
              </section>
            )}

            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2>Cohort Standings</h2>
                  <p>{wsConnected ? 'Live STOMP WebSocket connected' : 'Syncing standings from Redis…'}</p>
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
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboardList.length > 0 ? (
                      leaderboardList.map((entry) => {
                        const isMe = user?.id && Number(entry.userId) === Number(user.id);
                        return (
                          <tr key={entry.userId || entry.rank} className={isMe ? 'row-highlight' : ''}>
                            <td className="cell-mono cell-strong">#{entry.rank}</td>
                            <td>
                              <div className="user-cell">
                                <span className="user-avatar small" aria-hidden="true">
                                  {entry.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)}
                                </span>
                                <span className="cell-strong">{entry.name}</span>
                                {isMe && <span className="pill-accepted">YOU</span>}
                              </div>
                            </td>
                            <td className="cell-muted">{entry.batch}</td>
                            <td className="cell-mono status-ac">{entry.score.toLocaleString()} pts</td>
                            <td><span className="status-ac">▲ Live</span></td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={5} className="empty-table-cell">
                          No scored submissions yet. Submit an accepted solution to claim Rank #1.
                        </td>
                      </tr>
                    )}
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
                    <p>Solved questions incremented live on accepted submissions</p>
                  </div>
                </div>
                <div className="panel-body track-cards-grid">
                  {liveSkills.map((skill) => {
                    const SkillIcon = skill.Icon;
                    return (
                      <div className="track-tile spotlight-card" onPointerMove={handleSpotlightMove} key={skill.id}>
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
                <div className="drill-item spotlight-card" onPointerMove={handleSpotlightMove}>
                  <div>
                    <h3>Algorithms &amp; Arrays</h3>
                    <p>Hash-map lookups and O(N) single-pass index pairing.</p>
                  </div>
                  <button type="button" className="table-btn-primary" onClick={() => navigate('/problem/1')}>
                    Solve Two Sum
                  </button>
                </div>
                <div className="drill-item spotlight-card" onPointerMove={handleSpotlightMove}>
                  <div>
                    <h3>DBMS Normalization</h3>
                    <p>Functional dependencies and Boyce-Codd normal form decomposition.</p>
                  </div>
                  <button type="button" className="table-btn-ghost" onClick={() => navigate('/problem/4')}>
                    Open DBMS
                  </button>
                </div>
                <div className="drill-item spotlight-card" onPointerMove={handleSpotlightMove}>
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
                <span className="metric-value">{analyticsData?.totalContests ?? normalizedContests.length}</span>
                <span className="metric-note">PostgreSQL count</span>
              </div>
              <div className="metric-cell">
                <span className="metric-label">Tracked Submissions</span>
                <span className="metric-value">{analyticsData?.totalSubmissions ?? cohortSubmissions.length}</span>
                <span className="metric-note">Live evaluated runs</span>
              </div>
              <div className="metric-cell">
                <span className="metric-label">Average Score</span>
                <span className="metric-value">{analyticsData?.averagePlatformScore ? Math.round(analyticsData.averagePlatformScore) : 0} pts</span>
                <span className="metric-note">Live platform mean</span>
              </div>
              <div className="metric-cell">
                <span className="metric-label">Healthy Services</span>
                <span className="metric-value">{onlineServiceCount}/8</span>
                <span className="metric-note">10s live probes</span>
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
                    <p>Live JSON from /api/analytics/dashboard</p>
                  </div>
                </div>
                <div className="panel-body">
                  <pre className="telemetry-pre">
                    {analyticsData
                      ? JSON.stringify(analyticsData, null, 2)
                      : 'Fetching live telemetry from /api/analytics/dashboard…'}
                  </pre>
                </div>
              </section>
            </div>
          </div>
        )}

        {active === 'submissions' && (
          <div className="standings-stack">
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2>{viewMode === 'STUDENT' ? 'My Submissions' : 'Cohort Submission Audit'}</h2>
                  <p>Live stream of evaluated submissions from PostgreSQL — click any row to inspect code &amp; diagnostics</p>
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
                      <th aria-label="Inspect" />
                    </tr>
                  </thead>
                  <tbody>
                    {(viewMode === 'FACULTY' || viewMode === 'ADMIN' ? cohortSubmissions : submissionsList).length > 0 ? (
                      (viewMode === 'FACULTY' || viewMode === 'ADMIN' ? cohortSubmissions : submissionsList)
                        .slice()
                        .sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0))
                        .map((sub) => {
                          const verdict = (sub.verdict || sub.status || 'PENDING').toUpperCase();
                          const isAc = verdict === 'ACCEPTED' || verdict === 'EVALUATED';
                          const isFail = verdict.includes('WRONG') || verdict.includes('ERROR') || verdict.includes('EXCEEDED');
                          const probTitle =
                            problemsList.find((p) => Number(p.id) === Number(sub.problemId))?.title ||
                            `Problem #${sub.problemId}`;
                          return (
                            <tr
                              key={sub.id}
                              className="clickable-row"
                              onClick={() => setInspectedSubmission(sub)}
                            >
                              <td className="cell-mono cell-muted">#{sub.id}</td>
                              {(viewMode === 'FACULTY' || viewMode === 'ADMIN') && (
                                <td className="cell-strong">{resolveUserName(sub.userId)}</td>
                              )}
                              <td className="cell-strong">{probTitle}</td>
                              <td><span className="pill-neutral">{sub.language || 'JAVA'}</span></td>
                              <td>
                                <span className={`verdict-chip ${isAc ? 'ac' : isFail ? 'wa' : 'pending'}`}>
                                  {isAc && <CheckCircle2 size={12} aria-hidden="true" />}
                                  {isFail && <XCircle size={12} aria-hidden="true" />}
                                  {!isAc && !isFail && <Clock size={12} aria-hidden="true" />}
                                  {verdict === 'EVALUATED' ? 'ACCEPTED' : verdict.replace(/_/g, ' ')}
                                </span>
                              </td>
                              <td className={`cell-mono ${(sub.score ?? 0) >= 80 ? 'status-ac' : 'status-wa'}`}>
                                {sub.score ?? 0}
                              </td>
                              <td className="cell-mono cell-muted">
                                {sub.submittedAt
                                  ? `${new Date(sub.submittedAt).toLocaleDateString()} ${new Date(sub.submittedAt).toLocaleTimeString()}`
                                  : '—'}
                              </td>
                              <td className="cell-right">
                                <button
                                  type="button"
                                  className="table-btn-ghost"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setInspectedSubmission(sub);
                                  }}
                                >
                                  <Eye size={13} aria-hidden="true" /> Inspect
                                </button>
                              </td>
                            </tr>
                          );
                        })
                    ) : (
                      <tr>
                        <td colSpan={viewMode === 'STUDENT' ? 7 : 8} className="empty-table-cell">
                          No submissions recorded yet. Open a problem to run and submit code.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {(viewMode === 'FACULTY' || viewMode === 'ADMIN') && (
              <section className="panel">
                <div className="panel-header">
                  <div>
                    <h2>Code Similarity Audit</h2>
                    <p>Token-normalized 3-shingle Jaccard overlap across distinct candidates (&ge; 40% shown, &ge; 75% flagged)</p>
                  </div>
                  <span className="pill-neutral">{similarityMatches.length} pairs</span>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Problem</th>
                        <th>Candidate A</th>
                        <th>Candidate B</th>
                        <th>Language</th>
                        <th>Overlap</th>
                        <th aria-label="Compare" />
                      </tr>
                    </thead>
                    <tbody>
                      {similarityMatches.length > 0 ? (
                        similarityMatches.map((m) => {
                          const probTitle =
                            problemsList.find((p) => Number(p.id) === Number(m.problemId))?.title ||
                            `Problem #${m.problemId}`;
                          const subA = cohortSubmissions.find((s) => Number(s.id) === Number(m.submissionAId));
                          const subB = cohortSubmissions.find((s) => Number(s.id) === Number(m.submissionBId));
                          return (
                            <tr key={`${m.submissionAId}-${m.submissionBId}`}>
                              <td className="cell-strong">{probTitle}</td>
                              <td>{resolveUserName(m.userAId)}</td>
                              <td>{resolveUserName(m.userBId)}</td>
                              <td><span className="pill-neutral">{m.language || 'JAVA'}</span></td>
                              <td>
                                <span className={`verdict-chip ${m.flagged ? 'wa' : 'pending'}`}>
                                  {m.flagged && <AlertTriangle size={12} aria-hidden="true" />}
                                  {m.similarityPercent}%
                                </span>
                              </td>
                              <td className="cell-right">
                                <div className="table-actions-inline">
                                  {subA && (
                                    <button
                                      type="button"
                                      className="table-btn-ghost"
                                      onClick={() => setInspectedSubmission(subA)}
                                    >
                                      View #{m.submissionAId}
                                    </button>
                                  )}
                                  {subB && (
                                    <button
                                      type="button"
                                      className="table-btn-ghost"
                                      onClick={() => setInspectedSubmission(subB)}
                                    >
                                      View #{m.submissionBId}
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={6} className="empty-table-cell">
                            No cross-candidate code pairs above the 40% similarity threshold.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}

        {active === 'notifications' && (
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2>Inbox &amp; Alerts</h2>
                <p>Real-time contest events and notification broadcasts</p>
              </div>
              {unreadCount > 0 && (
                <button type="button" className="btn-secondary-action" onClick={handleMarkAllRead}>
                  Mark all read ({unreadCount})
                </button>
              )}
            </div>
            <div className="panel-body timeline-list">
              {liveActivity.length > 0 ? (
                liveActivity.map((a, i) => (
                  <div className="timeline-row" key={i}>
                    <span className={`timeline-dot ${a.type}`} aria-hidden="true" />
                    <div>
                      <div className="timeline-text">{a.text}</div>
                      <div className="timeline-time">{a.time}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="cell-muted" style={{ fontSize: 13 }}>
                  No notifications yet. Events appear automatically when contests start or submissions finish grading.
                </div>
              )}
            </div>
          </section>
        )}
        </div>
      </main>

      <CreateContestModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        token={token}
        onContestCreated={handleContestCreated}
      />

      <AddProblemModal
        isOpen={Boolean(addProblemContest)}
        contest={addProblemContest}
        onClose={() => setAddProblemContest(null)}
        token={token}
        onProblemAdded={handleProblemAdded}
      />

      <SubmissionInspectorModal
        submission={inspectedSubmission}
        candidateName={inspectedSubmission ? resolveUserName(inspectedSubmission.userId) : ''}
        problemTitle={
          inspectedSubmission
            ? problemsList.find((p) => Number(p.id) === Number(inspectedSubmission.problemId))?.title ||
              `Problem #${inspectedSubmission.problemId}`
            : ''
        }
        onClose={() => setInspectedSubmission(null)}
      />
    </div>
  );
};

export default Dashboard;
