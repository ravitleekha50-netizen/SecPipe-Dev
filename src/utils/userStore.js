const INITIAL_USERS = [
  {
    username: 'alex_devsecops',
    name: 'Alex Vance',
    email: 'alex.devsecops@enterprise.io',
    password: 'SecPipe2026!StrongKey',
    role: 'Lead DevSecOps Architect',
    organization: 'Acme Corp CyberDefense',
    apiKey: 'sp_live_99f2b801a24d7701e66c29'
  },
  {
    username: 'sarah_cloud',
    name: 'Sarah Connor',
    email: 'sarah.cloud@cyberdyne.io',
    password: 'CyberDynePass2026!',
    role: 'Senior Security Auditor',
    organization: 'Cyberdyne Systems',
    apiKey: 'sp_live_44a1c900b11f3322a11d88'
  }
];

let inMemoryUsers = [...INITIAL_USERS];
let inMemorySession = null;

export function getRegisteredUsers() {
  try {
    const saved = localStorage.getItem('secpipe_registered_users');
    if (!saved) {
      try {
        localStorage.setItem('secpipe_registered_users', JSON.stringify(INITIAL_USERS));
      } catch (e) {}
      return INITIAL_USERS;
    }
    return JSON.parse(saved);
  } catch (e) {
    return inMemoryUsers;
  }
}

export function isUsernameUnique(username) {
  if (!username) return true;
  const users = getRegisteredUsers();
  const clean = username.trim().toLowerCase();
  return !users.some(u => u && u.username && u.username.toLowerCase() === clean);
}

export function registerNewUser({ username, name, email, password, role }) {
  try {
    const users = getRegisteredUsers();
    const cleanUsername = (username || '').trim();
    
    if (!isUsernameUnique(cleanUsername)) {
      return { success: false, error: 'Username is already taken! Every user must have a unique username.' };
    }

    const newUser = {
      username: cleanUsername,
      name: name || cleanUsername,
      email: email || '',
      password: password || '',
      role: role || 'Lead DevSecOps Architect',
      organization: 'SecPipe Enterprise User',
      apiKey: `sp_live_${Math.random().toString(36).substring(2, 12)}${Date.now().toString(36)}`
    };

    users.push(newUser);
    inMemoryUsers = users;
    inMemorySession = newUser;

    try {
      localStorage.setItem('secpipe_registered_users', JSON.stringify(users));
      localStorage.setItem('secpipe_active_session', JSON.stringify(newUser));
    } catch (e) {}

    return { success: true, user: newUser };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

export function authenticateUser(loginIdentifier, password) {
  try {
    const users = getRegisteredUsers();
    const cleanId = (loginIdentifier || '').trim().toLowerCase();
    
    const found = users.find(
      u => u && ((u.username && u.username.toLowerCase() === cleanId) || (u.email && u.email.toLowerCase() === cleanId)) && u.password === password
    );

    if (!found) {
      return { success: false, error: 'Invalid username/email or password credentials.' };
    }

    inMemorySession = found;
    try {
      localStorage.setItem('secpipe_active_session', JSON.stringify(found));
    } catch (e) {}

    return { success: true, user: found };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

export function getActiveSession() {
  try {
    const saved = localStorage.getItem('secpipe_active_session');
    if (!saved) return inMemorySession;
    return JSON.parse(saved);
  } catch (e) {
    return inMemorySession;
  }
}

export function clearActiveSession() {
  inMemorySession = null;
  try {
    localStorage.removeItem('secpipe_active_session');
  } catch (e) {}
}
