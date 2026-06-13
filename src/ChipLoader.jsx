import React from 'react';

const ChipLoader = () => {
  return (
    <div className="flex justify-center items-center w-full py-12">
      <style>
        {`
          .loader-wrapper {
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 160px;
            height: 160px;
            font-family: "Inter", sans-serif;
            font-size: 1.1em;
            font-weight: 500;
            color: white;
            border-radius: 50%;
            background-color: transparent;
            user-select: none;
          }
          
          .loader {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            aspect-ratio: 1 / 1;
            border-radius: 50%;
            background-color: transparent;
            animation: loader-rotate 2.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
            z-index: 0;
            box-shadow: 
              inset 20px 0px 40px rgba(168, 85, 247, 0.9), 
              inset -20px 0px 50px rgba(76, 29, 149, 0.8), 
              0px 0px 40px rgba(168, 85, 247, 0.4), 
              -10px 10px 60px rgba(109, 40, 217, 0.6);
            mix-blend-mode: screen;
          }
          
          .loader-text {
            z-index: 10;
            letter-spacing: 1px;
            text-transform: uppercase;
            font-size: 0.85em;
            font-weight: 600;
            background: linear-gradient(135deg, #f3e8ff, #d8b4fe);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            text-shadow: 0px 0px 10px rgba(255, 255, 255, 0.2);
          }
          
          @keyframes loader-rotate {
            0% { transform: rotate(0deg) scale(0.95); }
            50% { transform: rotate(180deg) scale(1.05); }
            100% { transform: rotate(360deg) scale(0.95); }
          }
        `}
      </style>
      <div className="loader-wrapper">
        <span className="loader-text">Generating</span>
        <div className="loader"></div>
      </div>
    </div>
  );
};

export default ChipLoader;
