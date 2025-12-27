# Mock Data for MongoDB Compass

## Password Information
All test users use the password: **password123**

The passwords are hashed using BCrypt. The hash represents the password "password123".

## Import Instructions

1. Open MongoDB Compass
2. Connect to your database: `mongodb+srv://doncef:doncef@projectbinomecluster.smcufk9.mongodb.net/binomedb`
3. For each collection, click "Add Data" → "Import File"
4. Import in this order:
   - users.json (into collection: `user`)
   - classes.json (into collection: `classe`)
   - binomes.json (into collection: `binome`)
   - chats.json (into collection: `chat`)
   - messages.json (into collection: `message`)

## Test Users

### Admin
- Email: admin@example.com
- Password: password123
- Role: ADMIN

### Professors
- Email: jean.dupont@example.com
- Password: password123
- Role: PROF
- Assigned to: Classe 1 (Informatique)

- Email: marie.martin@example.com
- Password: password123
- Role: PROF
- Assigned to: Classe 2 (Mathématiques)

### Students

**Classe 1 (Informatique):**
- alice.bernard@example.com - Has binome (with Bob)
- bob.moreau@example.com - Has binome (with Alice)
- claire.petit@example.com - No binome
- david.durand@example.com - No binome

**Classe 2 (Mathématiques):**
- emma.leroy@example.com - Has binome (with Frank)
- frank.simon@example.com - Has binome (with Emma)
- grace.laurent@example.com - No binome
- henry.roux@example.com - No binome

