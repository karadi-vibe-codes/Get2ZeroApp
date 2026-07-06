# App Get to Zero — Server (MongoDB + Express)

This is the backend. It's the ONLY part of this project allowed to talk to
MongoDB. The React app (in `../react-app`) will call this server over HTTP
once we wire that up — it will never hold a database connection string or
touch MongoDB directly. That boundary is the most important security
decision in this whole setup.

## 1. Sign up for MongoDB Atlas

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) and sign up
   (email, or Google/GitHub). You'll need to verify your email.
2. Click **Build a Database** → choose **Free (M0 Shared)**. Pick any
   cloud provider/region (closest to you is fine). Leave the cluster name
   as `Cluster0` or rename it. Click **Create Deployment**. This takes a
   minute or two to provision.
3. **Create a database user**: choose username/password auth, enter a
   username, click **Autogenerate Secure Password**, and — important —
   copy that password somewhere safe right now. You won't see it again in
   the UI.
4. **Network access**: click **Add My Current IP Address** so your
   computer can connect. (There's an option to allow access from
   anywhere, `0.0.0.0/0` — fine for poking around today, but don't leave
   that on once this holds real data.)
5. Click **Connect** on your cluster → **Drivers** → copy the connection
   string. It looks like:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/`

The M0 free tier is permanently free (512MB storage) — no time limit, no
credit card required for the free tier itself.

## 2. Install and configure

```bash
cd server
npm install
cp .env.example .env
```

Open `.env` and fill in:
- `MONGODB_URI` — your real connection string from step 1 (add a database
  name after the `/`, e.g. `.../appgettozero?retryWrites=true&w=majority`)
- `ENCRYPTION_KEY` — generate one with:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
  Paste the output in. This key encrypts sensitive fields like passport
  number — treat it like a password. If it leaks, encrypted data becomes
  readable; if you lose it, encrypted data becomes permanently unreadable.

`.env` is git-ignored — never commit it. `.env.example` (no real values)
is what gets committed instead.

## 3. Try it

```bash
npm run test:encryption
```
No database needed for this one — it just proves encrypt → decrypt works
using Node's built-in crypto, with a fake passport number.

```bash
npm run test:database
```
This one connects to your REAL Atlas cluster, creates a fake test user +
profile + identity document (encrypted passport number included), reads
it back, decrypts it, prints the result, and deletes everything it
created. If this runs clean, your database, schema, and encryption are
all working together.

```bash
npm run dev
```
Starts the actual server. Visit `http://localhost:4000/api/health` in
your browser — you should see `{"status":"ok","db":"connected"}`.

## How the data is organized, and why

Three separate collections instead of one big "users" blob:

**`users`** — email + bcrypt password hash only. Nothing else. If this
collection alone leaked, an attacker gets email addresses and hashes that
are impractical to reverse — no name, no address, no passport data.

**`profiles`** — name, date of birth, nationality, phone, address. Linked
to a user by `userId`. A service that just needs "who is this person" never
needs passport access.

**`identity_documents`** — passport number (encrypted, never plaintext)
and a *placeholder* for where the passport photo file will eventually live
(not built yet — see "What's still missing" below). This is the
highest-sensitivity collection and should eventually have its own
database credential, separate from whatever your everyday API uses for
`users`/`profiles`, so a leaked or buggy credential elsewhere can't reach
it. Atlas supports custom database roles scoped to specific collections —
worth setting up before this ever holds real people's data.

This separation is called **data segregation** / **least privilege**:
each piece of your app should only be able to reach the data it actually
needs, not everything.

## Encryption, explained

`src/utils/encryption.js` uses **AES-256-GCM** (via Node's built-in
`crypto` module, no extra dependency):

- One secret key (`ENCRYPTION_KEY`) encrypts and decrypts. It lives only
  in `.env` on the server — never in the database, never in the React app.
- Every encryption produces a random `iv` and an `authTag`, stored
  alongside the ciphertext. All three are needed to decrypt.
- The `authTag` also means decryption will loudly fail if the stored data
  was tampered with, instead of silently returning garbage.

This is different from **password hashing** (`src/utils/passwords.js`,
bcrypt): hashing is one-way (you can never get the password back — login
works by comparing hashes), encryption is two-way (you deliberately need
to read the passport number back out later).

What this protects against: someone getting read access to your database
or a backup, without also having `ENCRYPTION_KEY`. What it does NOT
protect against: a fully compromised server that has both the database
and the key — that's what network rules, access controls, and least
-privilege database credentials are for. Encryption is one layer, not the
whole defense.

**Upgrade path for later:** MongoDB's own **Queryable Encryption** (built
into recent Atlas/MongoDB versions) does something similar but lets the
database itself manage keys via a real Key Management Service (AWS KMS,
GCP KMS, Azure Key Vault) and even run limited queries on encrypted
fields. It's more setup than this app-level approach, but is the more
"official" path once you're past the proof-of-concept stage.

## Retention / deletion policy, made concrete

`IdentityDocument` has a `retentionExpiresAt` date and a matching TTL
index — MongoDB automatically deletes the document once that date passes.
The test script sets it to 1 year out; that number is a policy decision
(how long do you actually need to keep this?), not a technical default —
worth getting real input on before this holds real data.

## What's still missing (on purpose — one step at a time)

- **The actual REST API routes** (`POST /api/register`, etc.) that the
  React form will call. Right now this server only has a health-check
  route — the models and scripts prove the pieces work, but nothing is
  wired to the frontend yet.
- **Real file storage for the passport photo.** `photoIdStorage` in
  `IdentityDocument` is a placeholder. MongoDB documents cap at 16MB and
  aren't meant for large binary files anyway — the plan is an encrypted
  object store (e.g. S3 with server-side encryption) with only a pointer
  saved here, not the file itself.
- **Per-collection database credentials** in Atlas (separate role for
  `identity_documents` vs. everything else).
- **Input validation, rate limiting, and auth middleware** on the future
  API routes — none of that exists yet since there are no routes yet.

Each of those is a real, separate step — happy to tackle them one at a
time, same as everything else in this project so far.
