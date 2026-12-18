import React, { useEffect, useState } from 'react';

export default function AnimatedCounter({ target, suffixThreshold = 45 }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 40));
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      setVal(current);
    }, 30);
    return () => clearInterval(timer);
  }, [target]);

  return (
    <b>
      {val.toLocaleString()}
      {target >= suffixThreshold ? '+' : ''}
    </b>
  );
}
