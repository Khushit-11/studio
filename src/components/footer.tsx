'use client';

import { useState, useEffect } from 'react';

export function AppFooter() {
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="py-6 text-center text-sm text-muted-foreground">
      © {year} grama贷. All rights reserved.
    </footer>
  );
}
