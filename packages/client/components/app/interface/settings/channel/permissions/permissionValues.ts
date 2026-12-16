import { useLingui } from "@lingui/solid/macro";
import { DEFAULT_PERMISSION_DIRECT_MESSAGE, Server } from "@murphy/lib";
import { createSignal } from "solid-js";
import { type Context, type Props } from "./ChannelPermissionsEditor";

/**
 * Edited permissions and saving them
 */
export function usePermissionValues(props: Props) {
  const { t } = useLingui();

  const context: Context =
    // eslint-disable-next-line solid/reactivity
    props.context instanceof Server ? "Server" : props.context.type;

  /**
   * Current permission value, normalised to [allow, deny]
   * @returns [allow, deny] BigInts
   */
  function currentValue() {
    switch (props.type) {
      case "server_default":
        return [BigInt(props.context.defaultPermissions), BigInt(0)];
      case "server_role":
        return [
          BigInt(props.context.roles?.get(props.roleId)?.permissions.a || 0),
          BigInt(props.context.roles?.get(props.roleId)?.permissions.d || 0),
        ];
      case "channel_default":
        return [
          BigInt(props.context.defaultPermissions?.a || 0),
          BigInt(props.context.defaultPermissions?.d || 0),
        ];
      case "channel_role":
        return [
          BigInt(props.context.rolePermissions?.[props.roleId]?.a || 0),
          BigInt(props.context.rolePermissions?.[props.roleId]?.d || 0),
        ];
      case "group":
        return [
          BigInt(
            props.context.permissions ?? DEFAULT_PERMISSION_DIRECT_MESSAGE,
          ),
          BigInt(0),
        ];
    }
  }

  /**
   * Current edited values
   */
  const [value, setValue] = createSignal(currentValue());
  const [isPending, setPending] = createSignal(false);

  /**
   * Whether there is a pending save
   */
  function unsavedChanges() {
    const [a1, a2] = currentValue(),
      [b1, b2] = value();

    return a1 !== b1 || a2 !== b2;
  }

  function hasChanges() {
    return unsavedChanges() || !!props.additionalActions?.isDirty();
  }

  function savePending() {
    return isPending() || !!props.additionalActions?.isPending();
  }

  /**
   * Reset to the current value
   */
  function resetPermissions() {
    setValue(currentValue());
  }

  function reset() {
    resetPermissions();
    props.additionalActions?.reset();
  }

  /**
   * Commit changes
   * @todo mutator
   */
  function savePermissions() {
    switch (props.type) {
      case "server_default":
        return props.context.setPermissions(undefined, Number(value()[0]));
      case "server_role":
        return props.context.setPermissions(props.roleId, {
          allow: Number(value()[0]),
          deny: Number(value()[1]),
        });
      case "channel_default":
        return props.context.setPermissions(undefined, {
          allow: Number(value()[0]),
          deny: Number(value()[1]),
        });
      case "channel_role":
        return props.context.setPermissions(props.roleId, {
          allow: Number(value()[0]),
          deny: Number(value()[1]),
        });
      case "group":
        return props.context.setPermissions(undefined, Number(value()[0]));
    }
  }

  async function save() {
    if (savePending()) return;

    setPending(true);
    try {
      if (
        props.additionalActions?.isDirty() &&
        !(await props.additionalActions.save())
      ) {
        return;
      }

      if (unsavedChanges()) await savePermissions();
    } finally {
      setPending(false);
    }
  }

  return { t, context, value, setValue, hasChanges, savePending, reset, save };
}
