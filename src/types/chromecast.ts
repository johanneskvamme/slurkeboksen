// Type definitions for the Chromecast Cast SDK

export interface CastSession {
  sendMessage: (
    namespace: string,
    message: Record<string, unknown>,
    successCallback?: () => void,
    errorCallback?: (error: Error) => void,
  ) => void;
  addUpdateListener: (listener: (isAlive: boolean) => void) => void;
  removeUpdateListener: (listener: (isAlive: boolean) => void) => void;
}

export interface CastContext {
  setOptions: (options: CastOptions) => void;
  addEventListener: (
    eventType: string,
    listener: (event: CastSessionEvent) => void,
  ) => void;
  requestSession: () => void;
  endCurrentSession: (stopCasting?: boolean) => void;
}

export interface CastSessionEvent {
  sessionState: string;
  session: CastSession;
}

export interface CastOptions {
  receiverApplicationId: string;
  autoJoinPolicy: string;
}

export interface CastApiConfig {
  sessionRequest: CastSessionRequest;
  sessionListener: (session: CastSession) => void;
  receiverListener: (availability: string) => void;
  autoJoinPolicy?: string;
  defaultActionPolicy?: string;
}

export interface CastSessionRequest {
  appId: string;
}

// Global declarations for the Cast SDK
declare global {
  interface Window {
    __gcastAvailable?: () => void;
    chrome?: {
      cast: {
        isAvailable: boolean;
        ApiConfig: new (
          sessionRequest: CastSessionRequest,
          sessionListener: (session: CastSession) => void,
          receiverListener: (availability: string) => void,
          autoJoinPolicy?: string,
          defaultActionPolicy?: string,
        ) => CastApiConfig;
        initialize: (
          apiConfig: CastApiConfig,
          onInitSuccess: () => void,
          onError: (error: Error) => void,
        ) => void;
        SessionRequest: new (appId: string) => CastSessionRequest;
        CastContext: {
          getInstance: () => CastContext;
        };
        ReceiverAvailability: {
          AVAILABLE: string;
        };
        AutoJoinPolicy: {
          ORIGIN_SCOPED: string;
        };
        VERSION: string[];
      };
    };
  }
}
