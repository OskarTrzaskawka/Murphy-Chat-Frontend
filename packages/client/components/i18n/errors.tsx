import { createMemo, Match, Switch } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { API } from "@murphy/lib";

import { AuthError } from "@murphy/state/stores/Auth";

const RE_BREAK = /\s*\n\s*/g;

function cleanError(error: unknown) {
  // Attempt to parse the incoming error as JSON if it is a string,
  // as some errors (e.g on login) are sent to this function as a string,
  // which then causes the error message to be unlocalised and unhelpful.
  if (typeof error === "string") {
    try {
      return JSON.parse(error);
    } catch {
      // Ignore JSON parse errors
    }
  }
  return error;
}

/**
 * Name of an error sent by the server
 */
export function errorType(error: unknown) {
  return (cleanError(error) as { type?: string } | undefined)?.type;
}

/** Any error we can translate */
type KnownError =
  API.Error | AuthError | { type: "SocketError" } | { type: "ViewingAsRole" };

/**
 * Translate any error
 */
export function useError() {
  const { t } = useLingui();

  // kept apart, as the API types do not list all of them
  function lessCommonError(type: string) {
    switch (type) {
      case "FileTooLarge":
        return t`This file is too large.`;
      case "FileTooSmall":
        return t`This file is empty.`;
      case "ImageResolutionNotAllowed":
        return t`This picture is too large. Use one with fewer pixels.`;
      case "TooManyAttachments":
        return t`Add fewer files to one message.`;
      case "TooManyEmbeds":
        return t`Add fewer embeds to one message.`;
      case "TooManyReplies":
        return t`You are replying to too many messages at once.`;
      case "TooManyRoles":
        return t`This server already has the maximum number of roles.`;
      case "CannotDeleteMessage":
        return t`You can't delete this message.`;
      case "InSlowmode":
        return t`Slow mode is on. Wait a moment before your next message.`;
      case "CantCreateServers":
        return t`You can't create servers here.`;
      case "IsElevated":
      case "NotPrivileged":
        return t`You can't do this to someone with the same or a higher role.`;
      case "CannotRemoveOwnChannelView":
        return t`You would lose access to this channel yourself.`;
      case "LiveKitUnavailable":
      case "UnknownNode":
      case "VosoUnavailable":
        return t`Voice is not available right now. Try again in a moment.`;
      case "NotAVoiceChannel":
        return t`This is not a voice channel.`;
      case "AlreadyConnected":
        return t`You're already connected to this channel.`;
      case "NotConnected":
        return t`This person isn't connected to a voice channel.`;
      case "CaptchaFailed":
      case "CaptchaNotLoaded":
        return t`Couldn't confirm that you're human. Try again.`;
      case "EmailFailed":
        return t`We couldn't send the email. Check the address and try again.`;
      case "InvalidToken":
        return t`This link or code is wrong or has expired.`;
      case "MissingInvite":
        return t`You need an invite to sign up.`;
      case "InvalidInvite":
        return t`This invite is wrong or was already used.`;
      case "Blacklisted":
        return t`This email can't be used. Try another one.`;
      case "DisallowedMFAMethod":
        return t`This way of confirming isn't turned on for your account.`;
      case "BlockedByShield":
        return t`Signing up is blocked on this network. Try another one.`;
      case "IncorrectData":
      case "InvalidProperty":
      case "InvalidFlagValue":
      case "HeaderTooLarge":
      case "MissingHeaders":
        return t`Something in the form is wrong. Check it and try again.`;
      case "InvalidOperation":
      case "OperationFailed":
      case "InvalidRole":
        return t`This can't be done here.`;
      case "PremiumRequired":
        return t`This needs Murphy Premium. Moving pictures and emoji from other servers are part of it.`;
      case "IsBot":
        return t`Bots can't do this.`;
      case "IsNotBot":
        return t`Only bots can do this.`;
      case "NoEmbedData":
      case "ProxyError":
      case "RenderFail":
        return t`This link can't be previewed.`;
      case "NotAuthenticated":
        return t`Log in to do this.`;
      case "NotFriends":
        return t`You're not friends with this person.`;
      case "NotInGroup":
        return t`This person isn't in the group.`;
      case "NotOwner":
        return t`Only the owner can do this.`;
      case "NotPinned":
        return t`This message isn't pinned.`;
      case "UnknownAttachment":
        return t`This file no longer exists.`;
      case "UnknownChannel":
        return t`This channel no longer exists.`;
      case "UnknownMessage":
        return t`This message no longer exists.`;
      case "UnknownServer":
        return t`This server no longer exists.`;
      case "UnknownUser":
        return t`This person doesn't exist.`;
    }
  }

  return (error: unknown) => {
    error = cleanError(error);
    console.error(error);

    // TODO: HTTP errors

    // handle API errors
    if (typeof (error as { type: never })?.type === "string") {
      const err = error as KnownError;

      switch (err.type) {
        case "AlreadyFriends":
          return t`Already friends with this user.`;
        case "AlreadyInGroup":
          return t`You're already part of this group.`;
        case "AlreadyInServer":
          return t`You're already part of this server.`;
        case "AlreadyOnboarded":
          return t`Your user has already been created? Try logging in again or refreshing the app.`;
        case "AlreadyPinned":
          return t`This message is already pinned.`;
        case "AlreadySentRequest":
          return t`You've already sent a request to this user.`;
        case "Banned":
          return t`You are banned from this server.`;
        case "Blocked":
          return t`You have this user blocked.`;
        case "BlockedByOther":
          return t`This user has blocked you.`;
        case "TagTaken" as never:
          return t`This tag is taken by another server.`;
        case "JoiningPaused" as never:
          return t`Too many people joined this server at once. Try again in a few minutes.`;
        case "BlockedByAutomod" as never:
          return t`The rules of this server don't allow this message.`;
        case "FriendRequestsClosed":
          return t`This person doesn't accept friend requests from you.`;
        case "BotNotVerified":
          return t`This bot has to be checked by our team before more servers can add it.`;
        case "BotIsPrivate":
          return t`This bot is private and can only be added by the creator.`;
        case "CannotEditMessage":
          return t`Cannot edit this message.`;
        case "CannotGiveMissingPermissions":
          return t`You cannot give yourself missing permissions.`;
        case "CannotJoinCall":
          return t`You cannot join this call.`;
        case "CannotRemoveYourself":
          return t`You cannot remove yourself.`;
        case "CannotReportYourself":
          return t`You cannot report yourself.`;
        case "CannotTimeoutYourself":
          return t`You cannot timeout yourself.`;
        case "DatabaseError":
          return t`Database error, please contact support. (${err.location})`;
        case "DiscriminatorChangeRatelimited":
          return t`Your discriminator change has been ratelimited, please try again later.`;
        case "DuplicateNonce":
          return t`This has already been sent.`;
        case "EmptyMessage":
          return t`This message is empty and has not been sent.`;
        case "FailedValidation":
          return t`Something is wrong with your request, ${err.error}.`;
        case "FeatureDisabled":
          return t`This feature is currently disabled.`;
        case "FileTypeNotAllowed":
          return t`This file type is not allowed.`;
        case "GroupTooLarge":
          return t`This group is too large, you can have up to ${err.max} users.`;
        case "ImageProcessingFailed":
          return t`Failed to process the image you provided.`;
        case "InternalError":
          return t`An internal error occurred. (${err.location})`;
        case "InvalidCredentials":
          return t`Provided email or password is wrong.`;
        case "InvalidSession":
          return t`Your session ended, possibly because you logged out on another device. Log in again to continue.`;
        case "InvalidUsername":
          return t`This username is not allowed.`;
        case "MissingUserPermission":
          return t`This person only takes messages from friends.`;
        case "MissingPermission":
          return t`You do not have permission to do this.`;
        case "NoEffect":
          return t`That action had no effect.`;
        case "NotElevated":
          return t`Your role ranking is too low to take this action.`;
        case "NotFound":
          return t`Could not find what you requested.`;
        case "ReachedMaximumBots":
          return t`You've reached your personal bot limit.`;
        case "UsernameTaken":
          return t`This username is already taken.`;
        case "TooManyEmoji":
          return t`You can't have more than ${err.max} emojis on this server.`;
        case "TooManyChannels":
          return t`You can't have more than ${err.max} channels on this server.`;
        case "TooManyServers":
          return t`You can't be in more than ${err.max} servers, please leave one and try again.`;
        case "TooManyPendingFriendRequests":
          return t`You've sent too many friend requests, the maximum is ${err.max}`;
        case "PayloadTooLarge":
          return t`Your message is too long, please remove some characters and try again.`;
        case "ShortPassword":
          return t`The password is too short.`;
        case "LockedOut":
          return t`You have been locked out for entering a wrong password multiple times. Please wait a couple minutes and try again.`;
        case "CompromisedPassword":
          return t`This password has previously appeared in security leaks, please use another password.`;
        case "UnverifiedAccount":
          return t`This account is not activated! Please check your account's inbox and try again.`;
        case "TotpAlreadyEnabled":
          return t`Multi-factor authentication is already enabled for this account.`;
        case "AuthError":
          switch (err.name) {
            case "save_fail":
              return t`Encountered a problem while saving previous session.`;
            case "dup_login":
              return t`Whoops, you're already logged in as this user!`;
            case "ses_not_found":
              return t`User session not found. Try switching users or logging in again.`;
            default:
              return `AuthError: ${err.name}`;
          }
        case "SocketError":
          return t`The web socket was unable to connect to the backend.`;
        case "ViewingAsRole":
          return t`You can't make changes while viewing as a role.`;
        case "ContactSupport":
          return t`Your request failed. Please contact support.`;

        default:
          return (
            lessCommonError(err.type) ??
            t`Something went wrong. Try again in a moment.`
          );
      }
    }

    // pass-through pre-localised errors with new Error({ message: <> })
    if (typeof (error as { message: never })?.message === "string") {
      const message = (error as { message: string }).message.trim();
      if (message) return message;
    } else if (typeof error === "string") {
      //Strip HTML from string
      const p = document.createElement("html");
      p.innerHTML = error;
      p.querySelector("head")?.remove();
      p.querySelector("[role=contentinfo]")?.remove();
      error = p.textContent!.trim().replace(RE_BREAK, ". ");
    }

    return t`Something went wrong! ${error}`;
    // revert to `Try again later.` later
    // need to capture envelopes properly
  };
}

type TranslatedErrorProps = {
  error: unknown;
};

export function TranslatedError(props: TranslatedErrorProps) {
  const err = useError();

  const errorString = createMemo(() => {
    const clean = cleanError(props.error);

    if (
      (clean as { type?: never } | undefined)?.type &&
      typeof (clean as { type: never }).type === "string"
    ) {
      const err = clean as API.Error;

      return err;
    }

    return err(props.error);
  });

  return (
    <Switch fallback={errorString() as string}>
      <Match when={typeof errorString() !== "string"}>
        <Switch fallback={err(props.error)}>
          <Match when={(errorString() as API.Error).type === "BlockedByShield"}>
            <Trans>
              This sign up was blocked as spam. Contact us if this is a mistake.
            </Trans>
          </Match>
        </Switch>
      </Match>
    </Switch>
  );
}
