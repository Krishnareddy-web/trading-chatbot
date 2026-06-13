import React, { useMemo } from 'react';
import './stars.css';

const generateStars = (n) => {
  let value = `${Math.floor(Math.random() * 2000)}px ${Math.floor(Math.random() * 2000)}px #fff`;
  for (let i = 2; i <= n; i++) {
    value += `, ${Math.floor(Math.random() * 2000)}px ${Math.floor(Math.random() * 2000)}px #fff`;
  }
  return value;
};

const Stars = () => {
  const stars = useMemo(() => generateStars(700), []);
  const stars2 = useMemo(() => generateStars(200), []);
  const stars3 = useMemo(() => generateStars(100), []);

  return (
    <div className="stars-container pointer-events-none">
      <div id="stars" style={{ boxShadow: stars }}></div>
      <div id="stars2" style={{ boxShadow: stars2 }}></div>
      <div id="stars3" style={{ boxShadow: stars3 }}></div>
    </div>
  );
};

export default Stars;
