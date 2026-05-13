import { auth } from "@/auth";

export default async function Home() {
  const session = await auth();

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Interactive Comments Section</h1>
      {session ? (
        <div>
          <p>✅ Signed in as <strong>{session.user?.name}</strong> ({session.user?.email})</p>
          <img src={session.user?.image!} width="48" height="48" style={{ borderRadius: "50%" }} />
          <form action="/api/auth/signout" method="GET">
            <button type="submit">Sign out</button>
          </form>
          <hr />
          <h2>Start building your comments section</h2>
          <p>You'll now implement:</p>
          <ul>
            <li>API routes for comments (GET, POST, DELETE, PATCH)</li>
            <li>Nested replies using `parentId`</li>
            <li>Vote system</li>
            <li>Front-end UI from the Frontend Mentor challenge</li>
          </ul>
        </div>
      ) : (
        <div>
          <p>🔴 Not signed in</p>
          <a href="/api/auth/signin">Sign in with GitHub</a>
        </div>
      )}
    </div>
  );
}