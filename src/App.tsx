import { useCallback, useEffect, useState } from 'react';
import {
  INITIAL_FAN_CONFIG,
  type CameraPreset,
  type FanConfig,
} from './types/fan';
import { FanScene } from './components/FanScene';
import { ControlDock, type DockTab } from './components/ControlDock';
import { WallController } from './components/WallController';
import { fanAudio } from './audio/fanAudio';

export function App() {
  const [config, setConfig] = useState<FanConfig>(INITIAL_FAN_CONFIG);
  const [activeTab, setActiveTab] = useState<DockTab>(null);
  const [wallPanelOpen, setWallPanelOpen] = useState(false);
  const [cameraTrigger, setCameraTrigger] = useState(0);

  useEffect(() => {
    fanAudio.setEnabled(config.soundEnabled);
  }, [config.soundEnabled]);

  const handleUpdate = useCallback(
    <K extends keyof FanConfig>(key: K, value: FanConfig[K]) => {
      fanAudio.unlock();
      if (key === 'soundEnabled') {
        fanAudio.setEnabled(Boolean(value));
      } else if (key === 'speed') {
        fanAudio.playSoftPop(380 + Number(value) * 65);
      } else if (key !== 'downrodLength' && key !== 'lightBrightness') {
        fanAudio.playSoftPop(520);
      }
      setConfig((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleTogglePower = useCallback(() => {
    fanAudio.playChainClick();
    setConfig((prev) => ({ ...prev, power: !prev.power }));
  }, []);

  const handleToggleLight = useCallback(() => {
    fanAudio.playChainClick();
    setConfig((prev) => {
      if (!prev.lightOn && prev.lightShape === 'none') {
        return { ...prev, lightOn: true, lightShape: 'dome' };
      }
      return { ...prev, lightOn: !prev.lightOn };
    });
  }, []);

  // Tapping the 3D fan pull-chain cycles Off -> 1 -> 2 -> 3 -> 4 -> 5 -> Off!
  const handlePullFanChain = useCallback(() => {
    fanAudio.playChainClick();
    setConfig((prev) => {
      if (!prev.power) {
        return { ...prev, power: true, speed: 1 };
      }
      if (prev.speed < 5) {
        return { ...prev, speed: (prev.speed + 1) as 1 | 2 | 3 | 4 | 5 };
      }
      return { ...prev, power: false, speed: 1 };
    });
  }, []);

  // Tapping the 3D light pull-chain toggles the LED light
  const handlePullLightChain = useCallback(() => {
    fanAudio.playChainClick();
    setConfig((prev) => {
      if (!prev.lightOn && prev.lightShape === 'none') {
        return { ...prev, lightOn: true, lightShape: 'dome' };
      }
      return { ...prev, lightOn: !prev.lightOn };
    });
  }, []);

  const handleSelectCamera = useCallback((preset: CameraPreset) => {
    fanAudio.playSoftPop(620);
    setConfig((prev) => ({ ...prev, cameraPreset: preset }));
    setCameraTrigger((n) => n + 1);
  }, []);

  const handleCanvasTap = useCallback(() => {
    setActiveTab(null);
  }, []);

  return (
    <main className="app-shell">
      <FanScene
        config={config}
        cameraTrigger={cameraTrigger}
        onPullFanChain={handlePullFanChain}
        onPullLightChain={handlePullLightChain}
        onCanvasTap={handleCanvasTap}
      />

      <ControlDock
        config={config}
        activeTab={activeTab}
        wallPanelOpen={wallPanelOpen}
        onSelectTab={(tab) => {
          fanAudio.playSoftPop(tab ? 560 : 440);
          setActiveTab(tab);
        }}
        onToggleWallPanel={() => {
          fanAudio.playChainClick();
          setWallPanelOpen((open) => !open);
        }}
        onUpdate={handleUpdate}
        onTogglePower={handleTogglePower}
        onToggleLight={handleToggleLight}
        onSelectCamera={handleSelectCamera}
      />

      {wallPanelOpen && (
        <WallController
          config={config}
          onUpdate={handleUpdate}
          onTogglePower={handleTogglePower}
          onToggleLight={handleToggleLight}
          onClose={() => {
            fanAudio.playSoftPop(440);
            setWallPanelOpen(false);
          }}
        />
      )}
    </main>
  );
}

export default App;
