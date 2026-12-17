import { t } from "@lingui/core/macro";
import { useError } from "@murphy/i18n";
import { API } from "@murphy/lib";
import { ModalControllerExtended } from "@murphy/modal";
import type { State as ApplicationState } from "@murphy/state";
import { useSnackbar } from "@murphy/ui";
import { Accessor, Setter, createMemo } from "solid-js";
import Instance from "../instance/Instance";
import { deviceName } from "./deviceName";
import { Lifecycle, State, TransitionType } from "./Lifecycle";
import { killServiceWorkerSubscription } from "./NotificationsController";
import { setSwitchingTo } from "./switching";
export { type Transition, State, TransitionType } from "./Lifecycle";

declare global {
  interface Window {
    /** Only there inside the Android app, see its SessionWebView */
    murphyApp?: { postMessage(message: string): void };
  }
}

/**
 * Controls lifecycle of clients
 */
export default class ClientController {
  /**
   * API Client
   */
  readonly api: API.API;

  /**
   * Lifecycle
   */
  readonly lifecycle: Lifecycle;

  /**
   * Reference to application state
   */
  readonly state: ApplicationState;

  isLoggedIn: Accessor<boolean>;
  #setReady: Setter<boolean>;
  #waitState?: Promise<void>;
  #swapping = false;

  /** Instance the client belongs to. Also accessible via `useInstance()` */
  readonly instance: Instance;

  /**
   * Construct new client controller
   */
  constructor(
    state: ApplicationState,
    instance: Instance,
    setReady: Setter<boolean>,
  ) {
    this.state = state;
    this.instance = instance;
    this.#setReady = setReady;
    this.api = new API.API({
      baseURL: instance.apiUrl,
    });

    this.lifecycle = new Lifecycle(this);

    //A memo to prevent isLoggedIn from bouncing when reconnecting
    this.isLoggedIn = createMemo(() =>
      [
        State.Connecting,
        State.Connected,
        State.Disconnected,
        State.Offline,
        State.Reconnecting,
      ].includes(this.lifecycle.state()),
    );

    if (this.state.auth.globalError) {
      this.lifecycle.showError(this.state.auth.globalError);
      this.#setReady(true);
    }

    if (location.hash.startsWith("#uid=")) {
      //User switch request
      const error = useError();
      try {
        this.state.auth.swapSession(location.hash.slice(5));
      } catch (e) {
        useSnackbar().show({
          message: error(e),
          placement: "bottom",
          closeable: true,
          autoCloseDelay: 30000,
        });
        this.state.auth.holdSession();
      }
      location.hash = "";
    }

    this._login(true);
  }

  isError = () => this.lifecycle.state() === State.Error;

  /** Session login */
  _login(cached = false) {
    const session = this.state.auth.getSession();
    if (!session) return this.initUserState();
    this.lifecycle.transition({
      type: cached ? TransitionType.LoginCached : TransitionType.LoginUncached,
      session,
      noOnboard: true,
    });
  }

  /** Hydrate user state */
  initUserState() {
    this.#waitState = (async () => {
      try {
        await this.state.hydrate();
      } catch (e) {
        this.lifecycle.showError(e);
        throw e;
      } finally {
        this.#swapping = false;
        this.#setReady(true);
      }
    })();
  }

  /** Ensure state is done hydrating */
  async afterState() {
    return this.#waitState;
  }

  /**
   * Login given a set of credentials
   * @param credentials Credentials
   */
  login = async (
    credentials: API.DataLogin,
    modals: ModalControllerExtended,
  ) => {
    const friendly_name = deviceName();

    // Try to login with given credentials
    const session = await this.api.post("/auth/session/login", {
      ...credentials,
      friendly_name,
    });
    return this.loginWith(session, modals);
  };

  /**
   * Finish logging in, whichever way it started
   * @param session What the server answered
   */
  loginWith = async (
    session: API.ResponseLogin,
    modals: ModalControllerExtended,
  ) => {
    const friendly_name = deviceName();

    // Prompt for MFA verification if necessary
    if (session.result === "MFA") {
      const { allowed_methods } = session;
      while (session.result === "MFA") {
        const mfa_response: API.MFAResponse | undefined = await new Promise(
          (callback) =>
            modals.openModal({
              type: "mfa_flow",
              state: "unknown",
              available_methods: allowed_methods,
              callback,
            }),
        );

        if (typeof mfa_response === "undefined") {
          break;
        }

        try {
          session = await this.api.post("/auth/session/login", {
            mfa_response,
            mfa_ticket: session.ticket,
            friendly_name,
          });
        } catch (err) {
          console.error("Failed login:", err);
        }
      }

      if (session.result === "MFA") throw "Cancelled";
    }

    if (session.result === "Disabled") {
      throw t`This account is disabled.`;
    }

    // Signing up or in with Discord from the Android app happens on this page.
    // The app keeps the session, so nothing of it may stay here.
    if (window.murphyApp) {
      window.murphyApp.postMessage(
        JSON.stringify({ id: session._id, token: session.token }),
      );
      return true;
    }

    const createdSession = {
      _id: session._id,
      token: session.token,
      userId: session.user_id,
      valid: false,
    };

    this.state.auth.addSession(createdSession);
    this.lifecycle.transition({
      type: TransitionType.LoginUncached,
      session: createdSession,
    });
    return true;
  };

  selectUsername = async (username: string) => {
    await this.instance.client.api.post("/onboard/complete", {
      username,
    });
    this.lifecycle.transition({
      type: TransitionType.UserCreated,
    });
  };

  #cacheUserInfo() {
    const user = this.instance.client.user;
    if (user) this.state.auth.cacheUserInfo(user);
  }

  /** True if the user session is about to be swapped */
  isSwapping = () => this.#swapping;

  #swapSession(userId: string) {
    this.#cacheUserInfo();
    this.state.auth.swapSession(userId);
  }

  /** Swap to a saved account */
  swapAccount = (userId: string) => {
    this.#swapping = true;
    const next = this.state.auth
      .getSaved()
      .find((session) => session.userId === userId);
    if (next) setSwitchingTo({ ...next });
    try {
      this.#swapSession(userId);
      this.lifecycle.transition({
        type: TransitionType.Dispose,
      });
    } catch (e) {
      this.#swapping = false;
      setSwitchingTo();
      throw e;
    }
  };

  /** Stow current session and display the login screen */
  stow = (dispose = true) => {
    this.#swapping = true;
    try {
      this.#cacheUserInfo();
      this.state.auth.holdSession();
      if (dispose)
        this.lifecycle.transition({
          type: TransitionType.Dispose,
        });
    } catch (e) {
      this.#swapping = false;
      throw e;
    }
  };

  /**
   * Log a saved account out
   * @returns Whether the server has ended the session as well
   */
  forgetAccount = async (userId: string) => {
    const session = this.state.auth.forgetSession(userId);
    if (!session) return true;
    try {
      const response = await fetch(
        `${this.instance.apiUrl}/auth/session/logout`,
        {
          method: "POST",
          headers: { "X-Session-Token": session.token },
        },
      );
      // the session may already have been ended somewhere else
      return response.ok || response.status === 401;
    } catch {
      return false;
    }
  };

  logout = () => {
    this.state.settings.resetNotificationsState();
    killServiceWorkerSubscription(this.instance.client, true);
    this.state.auth.removeSession();
    this.lifecycle.transition({
      type: TransitionType.Logout,
    });
  };

  dispose() {
    this.#cacheUserInfo();
    this.lifecycle.transition({
      type: TransitionType.DisposeOnly,
    });
  }
}
