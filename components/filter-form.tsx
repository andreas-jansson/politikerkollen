"use client";

import Form from "next/form";
import { useEffect, useState } from "react";

/** Vanligt GET-formulär. Med JavaScript filtrerar listor och kryssrutor direkt; utan finns knappen. */
export function FilterForm({ action, children, className }: { action: string; children: React.ReactNode; className?: string }) {
  const [ready, setReady] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- knappen ska finnas tills JavaScript har laddats
  useEffect(() => setReady(true), []);
  return (
    <Form
      action={action}
      role="search"
      className={className}
      onChange={(event) => {
        const target = event.target as unknown as HTMLInputElement;
        if (target.type !== "search") event.currentTarget.requestSubmit();
      }}
    >
      {children}
      {!ready && <button className="button">Filtrera</button>}
    </Form>
  );
}
