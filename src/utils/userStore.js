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

export function getRegisteredUsers() {
  const saved = localStorage.getItem('secpipe_registered_users');
  if (!saved) {
    localStorage.setItem('secpipe_registered_users', JSON.stringify(INITIAL_USERS));
    return INITIAL_USERS;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return INITIAL_USERS;
  }
}

export function isUsernameUnique(username) {
  if (!username) return true;
  const users = getRegisteredUsers();
  const clean = username.trim().toLowerCase();
  return !users.some(u => u.username.toLowerCase() === clean);
}

export function registerNewUser({ username, name, email, password, role }) {
  const users = getRegisteredUsers();
  const cleanUsername = username.trim();
  
  if (!isUsernameUnique(cleanUsername)) {
    return { success: false, error: 'Username is already taken! Every user must have a unique username.' };
  }

  const newUser = {
    username: cleanUsername,
    name,
    email,
    password,
    role: role || 'Lead DevSecOps Architect',
    organization: 'SecPipe Enterprise User',
    apiKey: `sp_live_${Math.random().toString(36).substring(2, 12)}${Date.now().toString(36)}`
  };

  users.push(newUser);
  localStorage.setItem('secpipe_registered_users', JSON.stringify(users));
  localStorage.setItem('secpipe_active_session', JSON.stringify(newUser));

  return { success: true, user: newUser };
}

export function authenticateUser(loginIdentifier, password) {
  const users = getRegisteredUsers();
  const cleanId = loginIdentifier.trim().toLowerCase();
  
  const found = users.find(
    u => (u.username.toLowerCase() === cleanId || u.email.toLowerCase() === cleanId) && u.password === password
  );

  if (!found) {
    return { success: false, error: 'Invalid username/email or password credentials.' };
  }

  localStorage.setItem('secpipe_active_session', JSON.stringify(found));
  return { success: true, user: found };
}

export function getActiveSession() {
  const saved = localStorage.getItem('secpipe_active_session');
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch (e) {
    return null;
  }
}

export function clearActiveSession() {
  localStorage.removeItem('secpipe_active_session');
}
