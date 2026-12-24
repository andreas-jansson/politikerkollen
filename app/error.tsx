"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="max-w-xl space-y-4">
      <h1 className="title">Uppgifterna kunde inte hämtas</h1>
      <p className="text-lg text-muted">Vår databas svarar inte just nu. Försök igen om en stund.</p>
      <button onClick={() => { reset(); window.location.reload(); }} className="button">Försök igen</button>
    </div>
  );
}
