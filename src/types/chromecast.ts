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

// Base event interface for all cast events
export interface CastEvent {
  type: string;
}

// Event for session state changes
export interface CastSessionEvent extends CastEvent {
  sessionState: string;
  session: CastSession;
}

// Event for cast state changes
export interface CastStateEvent extends CastEvent {
  castState: string;
}

export interface CastContext {
  setOptions: (options: CastOptions) => void;
  // Overloaded definitions for different event types
  addEventListener(
    eventType: "sessionstatechanged",
    listener: (event: CastSessionEvent) => void,
  ): void;
  addEventListener(
    eventType: "caststatechanged",
    listener: (event: CastStateEvent) => void,
  ): void;
  addEventListener(
    eventType: string,
    listener: (event: CastEvent) => void,
  ): void;
  requestSession: () => void;
  endCurrentSession: (stopCasting?: boolean) => void;
  getCurrentSession: () => CastSession | null;
}

export interface CastReceiverMessage {
  data: unknown;
  senderId: string;
  namespace: string;
}

export interface CastReceiverOptions {
  disableIdleTimeout?: boolean;
  skipSubscribeID?: boolean;
  customNamespaces?: Record<string, string>;
}

export interface CastReceiverContext {
  start: (options?: CastReceiverOptions) => void;
  addCustomMessageListener: (
    namespace: string,
    listener: (event: CastReceiverMessage) => void,
  ) => void;
  removeCustomMessageListener: (
    namespace: string,
    listener: (event: CastReceiverMessage) => void,
  ) => void;
  addEventListener: (
    type: string,
    handler: (event: Record<string, unknown>) => void,
  ) => void;
  removeEventListener: (
    type: string,
    handler: (event: Record<string, unknown>) => void,
  ) => void;
  sendCustomMessage: (
    namespace: string,
    senderId: string | undefined,
    data: unknown,
  ) => void;
  stop: () => void;
}

export interface CastOptions {
  receiverApplicationId: string;
  autoJoinPolicy: string;
  resumeSavedSession?: boolean;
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
        ReceiverAvailability: {
          AVAILABLE: string;
        };
        AutoJoinPolicy: {
          ORIGIN_SCOPED: string;
        };
        VERSION: string[];
      };
    };
    cast?: {
      framework: {
        SessionState: {
          SESSION_RESUMED: "SESSION_RESUMED";
          SESSION_STARTED: "SESSION_STARTED";
        };
        CastContext: {
          getInstance: () => CastContext;
        };
        CastReceiverContext: {
          getInstance: () => CastReceiverContext;
        };
      };
    };
  }
}
