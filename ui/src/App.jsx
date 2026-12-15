import { useEffect, useState } from "react";

export default function App() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/api/health")
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) {
          throw new Error(
            typeof body.detail === "string" ? body.detail : response.statusText,
          );
        }
        setHealth(body);
      })
      .catch((err) => setError(err.message));
  }, []);

  return (
    <main>
      <h1>Supply Chain IQ</h1>
      {error && <p>API health check failed: {error}</p>}
      {health && <pre>{JSON.stringify(health, null, 2)}</pre>}
      {!error && !health && <p>Checking API health…</p>}
    </main>
  );
}
