import React from 'react';

/**
 * CampusApp — loads legacy CampusIQ HTML app inside an isolated iframe.
 */
const CampusApp = () => {
  return (
    <iframe
      src="/legacy.html"
      title="CampusIQ"
      style={{
        width: '100vw',
        height: '100vh',
        border: 'none',
        display: 'block',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 1,
      }}
    />
  );
};

export default CampusApp;
