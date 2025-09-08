import { useCallback } from "react";
import Particles from "react-tsparticles";

const RainBackground = () => {
  const particlesInit = useCallback(async (engine) => {
    await engine.loading;
  }, []);

  return (
    <Particles
      id="tsparticles"
      init={particlesInit}
      options={{
        fullScreen: false,
        background: {
          color: {
            value: "transparent",
          },
        },
        fpsLimit: 120,
        particles: {
          color: {
            value: "#aaddff",
          },
          move: {
            direction: "bottom",
            enable: true,
            outModes: {
              default: "out",
            },
            speed: {
              min: 3,
              max: 8,
            },
            straight: true,
          },
          number: {
            value: 200,
            density: {
              enable: true,
              area: 800,
            },
          },
          opacity: {
            value: 0.7,
            random: {
              enable: true,
              minimumValue: 0.3,
            },
          },
          shape: {
            type: "circle",
          },
          size: {
            value: {
              min: 1,
              max: 5,
            },
          },
        },
        detectRetina: true,
      }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
      }}
    />
  );
};

export default RainBackground;
