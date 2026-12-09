import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { useSession } from './SessionContext';
import { COLORS } from '../theme/colors';

const CommunityContext = createContext(null);
const AVATAR_COLORS = ['#D8B6A1', '#A8BBA7', '#D5C393', '#AAB9C1', '#CBAEA0'];
const TEAM_TONES = [COLORS.greenPale, COLORS.rustPale, '#E9E6D9'];

function makeStudentCard(person, index) {
  return {
    ...person,
    initials: person.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase(),
    course: `${person.course || 'Student'} · Year ${person.year || 1}`,
    color: AVATAR_COLORS[index % AVATAR_COLORS.length],
    online: false,
  };
}

export function CommunityProvider({ children }) {
  const { token, user } = useSession();
  const [students, setStudents] = useState([]);
  const [teams, setTeams] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [requestedIds, setRequestedIds] = useState([]);
  const [joinedIds, setJoinedIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadCommunity() {
      if (!token || !user) return;
      try {
        const [studentData, savedData, teamData, requestData] = await Promise.all([
          apiRequest('/students', { token }),
          apiRequest('/students?saved=true', { token }),
          apiRequest('/teams', { token }),
          apiRequest('/connections/sent', { token }),
        ]);
        if (!active) return;
        setStudents(studentData.students.map(makeStudentCard));
        setSavedIds(savedData.students.map((person) => person.id));
        setTeams(teamData.teams.map((team, index) => ({
          ...team,
          tone: TEAM_TONES[index % TEAM_TONES.length],
          mark: String(index + 1).padStart(2, '0'),
        })));
        setJoinedIds(teamData.teams
          .filter((team) => team.members.some((member) => member.id === user.id))
          .map((team) => team.id));
        setRequestedIds(requestData.requests.map((request) => request.id));
        setError('');
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadCommunity();
    return () => { active = false; };
  }, [token, user]);

  async function toggleSaved(student) {
    const wasSaved = savedIds.includes(student.id);
    try {
      await apiRequest(`/students/${student.id}/saved`, { token, method: wasSaved ? 'DELETE' : 'PUT' });
      setSavedIds((ids) => wasSaved ? ids.filter((id) => id !== student.id) : [...ids, student.id]);
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function sendConnection(student) {
    if (requestedIds.includes(student.id)) return;
    try {
      await apiRequest(`/students/${student.id}/connect`, { token, method: 'POST' });
      setRequestedIds((ids) => [...ids, student.id]);
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function joinTeam(team) {
    if (joinedIds.includes(team.id)) return;
    try {
      await apiRequest(`/teams/${team.id}/join`, { token, method: 'POST' });
      setJoinedIds((ids) => [...ids, team.id]);
      setTeams((items) => items.map((item) => item.id === team.id
        ? { ...item, members: [...item.members, { id: user.id, name: user.name }] }
        : item));
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const value = {
    students,
    teams,
    savedIds,
    requestedIds,
    joinedIds,
    isLoading,
    error,
    clearError: () => setError(''),
    toggleSaved,
    sendConnection,
    joinTeam,
  };

  return <CommunityContext.Provider value={value}>{children}</CommunityContext.Provider>;
}

export function useCommunity() {
  const context = useContext(CommunityContext);
  if (!context) throw new Error('useCommunity must be used inside CommunityProvider.');
  return context;
}
