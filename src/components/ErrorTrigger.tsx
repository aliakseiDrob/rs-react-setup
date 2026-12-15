import { useState } from 'react';

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test render error triggered by user');
  }

  return (
    <div className="error-trigger">
      <button type="button" onClick={() => setShouldThrow(true)}>
        Test error boundary
      </button>
    </div>
  );
}
