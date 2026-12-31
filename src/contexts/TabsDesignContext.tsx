"use client";

import { createContext, ReactNode, useContext } from "react";
import type { TabsDesign } from "../utils/tabs-design";

const TabsDesignContext = createContext<TabsDesign | undefined>(undefined);

interface TabsDesignProviderProps {
  children: ReactNode;
  design: TabsDesign;
}

export function TabsDesignProvider({ children, design }: TabsDesignProviderProps) {
  return <TabsDesignContext.Provider value={design}>{children}</TabsDesignContext.Provider>;
}

/** The app's design; undefined without a provider. Never throws. */
export function useTabsDesign(): TabsDesign | undefined {
  return useContext(TabsDesignContext);
}
