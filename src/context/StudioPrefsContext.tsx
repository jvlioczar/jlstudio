import React, { createContext, useContext } from 'react';

export interface StudioPrefsValue {
  leftHanded: boolean;
  sevenString: boolean;
  useRealSoundfonts: boolean;
}

const StudioPrefsContext = createContext<StudioPrefsValue>({
  leftHanded: false,
  sevenString: false,
  useRealSoundfonts: true,
});

export const StudioPrefsProvider: React.FC<{
  value: StudioPrefsValue;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <StudioPrefsContext.Provider value={value}>{children}</StudioPrefsContext.Provider>
);

export function useStudioPrefs(): StudioPrefsValue {
  return useContext(StudioPrefsContext);
}
