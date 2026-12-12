// Decides which area an account opens after sign-in, the same way most apps do:
// one sign-in screen, and the account's role decides where it goes.
// Placeholder until the database holds real accounts with roles. Then the role comes from the server.
const ownerEmails = ['admin@example.com'];

export function roleFor(email: string): 'staff' | 'admin' {
  return ownerEmails.includes(email.trim().toLowerCase()) ? 'admin' : 'staff';
}
