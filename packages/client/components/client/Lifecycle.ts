import { Client, ConnectionState, ProtocolV1 } from "@murphy/lib";
import type { Session } from "@murphy/state/stores/Auth";
import { useNavigate } from "@solidjs/router";
import { Accessor, Setter, createSignal } from "solid-js";
import type ClientController from "./Controller";

export enum State {
  Ready = "Ready",
  LoggingIn = "Logging In",
  Onboarding = "Onboarding",
  Error = "Error",
  Dispose = "Dispose",
  Connecting = "Connecting",
  Connected = "Connected",
  Disconnected = "Disconnected",
  Reconnecting = "Reconnecting",
  Offline = "Offline",
}

export enum TransitionType {
  LoginUncached = "uncached login",
  LoginCached = "cached login",
  SocketConnected = "socket connected",
  DeviceOffline = "device offline",
  DeviceOnline = "device online",
  PermanentFailure = "permanent failure",
  TemporaryFailure = "temporary failure",
  UserCreated = "user created",
  NoUser = "no user",
  Cancel = "cancel",
  Dispose = "dispose",
  DisposeOnly = "dispose only",
  Dismiss = "dismiss",
  Ready = "ready",
  Retry = "retry",
  Logout = "logout",
}

export type Transition =
  | {
      type: TransitionType.LoginUncached | TransitionType.LoginCached;
      session: Session;
      noOnboard?: boolean;
    }
  | {
      type: TransitionType.PermanentFailure;
      error: unknown;
    }
  | {
      type:
        | TransitionType.NoUser
        | TransitionType.UserCreated
        | TransitionType.TemporaryFailure
        | TransitionType.SocketConnected
        | TransitionType.DeviceOffline
        | TransitionType.DeviceOnline
        | TransitionType.Cancel
        | TransitionType.Dismiss
        | TransitionType.Ready
        | TransitionType.Retry
        | TransitionType.Dispose
        | TransitionType.DisposeOnly
        | TransitionType.Logout;
    };

/**
 * Drop browser-held references into the old UI.
 */
function clearDocumentSelection() {
  try {
    document.getSelection()?.removeAllRanges();
    (document.activeElement as HTMLElement | null)?.blur?.();
  } catch {
    // no-op
  }
}

type PolicyAttentionRequired = [
  ProtocolV1["types"]["policyChange"][],
  () => Promise<void>,
];

export class Lifecycle {
  #controller: ClientController;

  readonly state: Accessor<State>;
  #setStateSetter: Setter<State>;

  readonly loadedOnce: Accessor<boolean>;
  #setLoadedOnce: Setter<boolean>;

  readonly policyAttentionRequired: Accessor<
    undefined | PolicyAttentionRequired
  >;
  #policyAttentionRequired: Setter<undefined | PolicyAttentionRequired>;

  private client: Client;

  #connectionFailures = 0;
  #permanentError: unknown | undefined;
  #retryTimeout: number | undefined;
  #nav;

  constructor(controller: ClientController) {
    this.#controller = controller;
    this.#nav = useNavigate();

    const [state, setState] = createSignal(State.Ready);
    this.state = state;
    this.#setStateSetter = setState;

    const [loadedOnce, setLoadedOnce] = createSignal(false);
    this.loadedOnce = loadedOnce;
    this.#setLoadedOnce = setLoadedOnce;

    const [policyAttentionRequired, setPolicyAttentionRequired] = createSignal<
      undefined | PolicyAttentionRequired
    >(undefined);

    this.policyAttentionRequired = policyAttentionRequired;
    this.#policyAttentionRequired = setPolicyAttentionRequired;

    this.client = null!;
    this.reset();
  }

  private reset() {
    this.client = this.#controller.instance.newClient();

    this.client.options.channelIsMuted = (ch) =>
      this.#controller.state.notifications.isMuted(ch);

    this.client.options.channelExclusiveMuted = (ch) =>
      this.#controller.state.notifications.isChannelMuted(ch);

    this.client.events.on("state", this.onState);
    this.client.on("ready", this.onReady);
    this.client.on("policyChanges", this.onPolicyChanges);
    this.#setLoadedOnce(false);
  }

  #enter(nextState: State, noOnboard = false) {
    if (import.meta.env.DEV) {
      console.info("[lifecycle] entering state", nextState);
    }

    this.#setStateSetter(nextState);

    // Clean up retry timer
    if (this.#retryTimeout) {
      clearTimeout(this.#retryTimeout);
      this.#retryTimeout = undefined;
    }

    switch (nextState) {
      case State.LoggingIn:
        this.#controller.initUserState();
        return (async () => {
          try {
            //Wait for client to configure, then connect
            await this.client.initConfig();
            if (noOnboard) return this.client.connect();
            const { onboarding } = await this.client.api.get("/onboard/hello");
            if (onboarding) this.transition({ type: TransitionType.NoUser });
            else this.client.connect();
          } catch (e) {
            //TODO Once we fix HTTP errors not being JSON, make sure this catches JSON 401 errors
            if (typeof e === "string" && e.includes("401")) {
              //Try to connect anyways (will likely fail; but show more accurate error)
              return this.client.connect();
            }
            this.showError(e);
          }
        })();
      case State.Connecting:
        this.#controller.initUserState();
      // eslint-disable-next-line no-fallthrough
      case State.Reconnecting:
        this.client.connect();
        break;
      case State.Connected:
        this.#controller.state.auth.markValid();
        this.#setLoadedOnce(true);
        this.#connectionFailures = 0;
        break;
      case State.Dispose:
        clearDocumentSelection();
        setTimeout(clearDocumentSelection);
        this.reset();
        if (this.#controller.state.auth.getSession()) {
          this.#controller._login();
        } else {
          this.transition({ type: TransitionType.Ready });
        }
        break;
      case State.Disconnected:
        this.#connectionFailures++;

        if (!navigator.onLine) {
          this.transition({
            type: TransitionType.DeviceOffline,
          });
        } else {
          const retryIn =
            (Math.pow(2, this.#connectionFailures) - 1) *
            (0.8 + Math.random() * 0.4);

          console.info(
            "Will try to reconnect in",
            retryIn.toFixed(2),
            "seconds!",
          );

          this.#retryTimeout = setTimeout(() => {
            this.#retryTimeout = undefined;
            this.transition({
              type: TransitionType.Retry,
            });
          }, retryIn * 1e3) as never;
        }
        break;
      case State.Error:
        this.#nav("/login");
    }
  }

  private dispose(logout = false) {
    if (logout) this.client.logout();

    this.client.dispose();
    this.#enter(State.Dispose);
  }

  transition(transition: Transition) {
    console.debug("Received transition", transition.type);

    switch (transition.type) {
      case TransitionType.DisposeOnly:
        if (this.#retryTimeout) {
          clearTimeout(this.#retryTimeout);
          this.#retryTimeout = undefined;
        }
        this.client.dispose();
        return;
      case TransitionType.Dispose:
        this.#enter(State.Dispose);
        return;
      case TransitionType.Logout:
        this.dispose(true);
        return;
      case TransitionType.PermanentFailure:
        this.#permanentError = transition.error;
        this.#enter(State.Error);
        return;
    }

    const currentState = this.state();
    switch (currentState) {
      case State.Dispose:
        if (transition.type === TransitionType.Ready) {
          this.#enter(State.Ready);
        }
      // eslint-disable-next-line no-fallthrough
      case State.Ready:
        switch (transition.type) {
          case TransitionType.LoginUncached:
            this.client.useExistingSession({
              ...transition.session,
              user_id: transition.session.userId,
            });
            this.#enter(State.LoggingIn, transition.noOnboard);
            break;
          case TransitionType.LoginCached:
            this.client.useExistingSession({
              ...transition.session,
              user_id: transition.session.userId,
            });
            this.#enter(State.Connecting);
        }
        break;
      case State.LoggingIn:
        switch (transition.type) {
          case TransitionType.SocketConnected:
            return this.#controller
              .afterState()
              .then(() => this.#enter(State.Connected))
              .catch(() => {});
          case TransitionType.NoUser:
            this.#enter(State.Onboarding);
            break;
        }
        break;
      case State.Onboarding:
        if (transition.type === TransitionType.UserCreated) {
          this.#enter(State.Connecting);
        } else if (transition.type === TransitionType.Cancel) {
          this.dispose();
        }
        break;
      case State.Error:
        if (transition.type === TransitionType.Dismiss) this.dispose();
        break;
      case State.Connecting:
        switch (transition.type) {
          case TransitionType.SocketConnected:
            return this.#controller
              .afterState()
              .then(() => this.#enter(State.Connected))
              .catch(() => {});
          case TransitionType.TemporaryFailure:
            this.#enter(State.Disconnected);
            break;
        }
        break;
      case State.Connected:
        switch (transition.type) {
          case TransitionType.TemporaryFailure:
            this.#enter(State.Disconnected);
            break;
        }
        break;
      case State.Disconnected:
        switch (transition.type) {
          case TransitionType.DeviceOffline:
            this.#enter(State.Offline);
            break;
          case TransitionType.Retry:
            this.#enter(State.Reconnecting);
            break;
        }
        break;
      case State.Reconnecting:
        switch (transition.type) {
          case TransitionType.SocketConnected:
            this.#enter(State.Connected);
            break;
          case TransitionType.TemporaryFailure:
            this.#enter(State.Disconnected);
            break;
        }
        break;
      case State.Offline:
        switch (transition.type) {
          case TransitionType.DeviceOnline:
            this.#enter(State.Reconnecting);
            break;
          case TransitionType.Retry:
            this.#enter(State.Reconnecting);
            break;
        }
        break;
    }

    if (currentState === this.state()) {
      console.error(
        "An unhandled transition occurred!",
        transition,
        "was received on",
        currentState,
      );
    }
  }

  private onReady = () =>
    this.transition({
      type: TransitionType.SocketConnected,
    });

  private onPolicyChanges = (
    changes: ProtocolV1["types"]["policyChange"][],
    ack: () => Promise<void>,
  ) =>
    this.#policyAttentionRequired([
      changes,
      () => ack().then(() => this.#policyAttentionRequired(undefined)),
    ]);

  private onState = (state: ConnectionState) => {
    if (state === ConnectionState.Disconnected) {
      //API error
      if (this.client.events.lastError?.type === "server")
        return this.showError(this.client.events.lastError.data);

      //Disconnect during early init
      if (!this.loadedOnce()) return this.showError({ type: "SocketError" });

      //Temporary disconnect
      this.transition({ type: TransitionType.TemporaryFailure });
    }
  };

  /**
   * Get the permanent error
   */
  get permanentError() {
    return this.#permanentError;
  }

  /** Redirect to client error page */
  showError(e: unknown) {
    this.transition({
      type: TransitionType.PermanentFailure,
      error: e,
    });
  }
}
